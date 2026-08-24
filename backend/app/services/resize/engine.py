"""Resize engine — fit/cover/stretch/pad, target size, print, social presets."""

import io
from typing import Optional

from PIL import Image, ImageOps

from app.utils.responses import ApiError

ASPECT_RATIOS = {
    "1:1": (1, 1), "4:3": (4, 3), "3:4": (3, 4),
    "16:9": (16, 9), "9:16": (9, 16), "3:2": (3, 2), "2:3": (2, 3),
}

SOCIAL_PRESETS = {
    "instagram-post": (1080, 1080),
    "instagram-story": (1080, 1920),
    "facebook-post": (1200, 630),
    "facebook-cover": (820, 312),
    "twitter-post": (1200, 675),
    "youtube-thumb": (1280, 720),
    "youtube-banner": (2560, 1440),
    "linkedin-post": (1200, 627),
    "pinterest-pin": (1000, 1500),
    "tiktok-video": (1080, 1920),
}


def _compute_dimensions(
    src_w: int, src_h: int,
    target_w: Optional[int], target_h: Optional[int],
    aspect: Optional[str],
    fit: str,
) -> tuple[int, int]:
    if aspect and aspect in ASPECT_RATIOS:
        ar_w, ar_h = ASPECT_RATIOS[aspect]
        if target_h is not None and target_w is None:
            target_w = int(target_h * ar_w / ar_h)
        elif target_w is not None and target_h is None:
            target_h = int(target_w * ar_h / ar_w)
        else:
            target_w = target_w or src_w
            target_h = int(target_w * ar_h / ar_w)

    if target_w is None and target_h is None:
        return src_w, src_h
    if target_w is None:
        ratio = target_h / src_h
        target_w = max(1, int(src_w * ratio))
    if target_h is None:
        ratio = target_w / src_w
        target_h = max(1, int(src_h * ratio))

    return max(1, target_w), max(1, target_h)


def resize(
    img: Image.Image,
    width: Optional[int] = None,
    height: Optional[int] = None,
    fit: str = "contain",
    aspect_ratio: Optional[str] = None,
    pad_color: str = "#ffffff",
) -> tuple[bytes, dict]:
    tw, th = _compute_dimensions(img.width, img.height, width, height, aspect_ratio, fit)

    if fit == "contain":
        out = ImageOps.contain(img, (tw, th), Image.Resampling.LANCZOS)
        bg = Image.new(img.mode if img.mode not in ("RGBA", "LA") else "RGBA", (tw, th), pad_color)
        if out.mode == "RGBA":
            bg = Image.new("RGBA", (tw, th), pad_color)
        bg.paste(out, ((tw - out.width) // 2, (th - out.height) // 2),
                 mask=out.getchannel("A") if out.mode == "RGBA" else None)
        out = bg
    elif fit == "cover":
        out = ImageOps.fit(img, (tw, th), Image.Resampling.LANCZOS)
    elif fit == "stretch":
        out = img.resize((tw, th), Image.Resampling.LANCZOS)
    elif fit == "pad":
        out = ImageOps.pad(img, (tw, th), Image.Resampling.LANCZOS, color=pad_color)
    else:
        out = img.resize((tw, th), Image.Resampling.LANCZOS)

    buf = io.BytesIO()
    fmt = "PNG" if out.mode == "RGBA" else "JPEG"
    out.save(buf, format=fmt, quality=90)
    return buf.getvalue(), {"width": out.width, "height": out.height, "fit": fit}


# ── Advanced Resize Functions ──────────────────────────────

def resize_to_target_size(img, target_bytes, output_format="jpg",
                          max_iterations=10):
    """Iteratively resize to reach a target file size using binary search on quality."""
    original_w, original_h = img.size
    best_result = None
    best_diff = float("inf")

    lo_quality, hi_quality = 10, 95
    current_w, current_h = original_w, original_h

    for iteration in range(max_iterations):
        mid_quality = (lo_quality + hi_quality) // 2
        test_img = img.resize((current_w, current_h), Image.Resampling.LANCZOS)
        if test_img.mode == "RGBA" and output_format != "png":
            test_img = test_img.convert("RGB")
        buf = io.BytesIO()
        fmt = {"png": "PNG", "webp": "WEBP", "avif": "AVIF"}.get(output_format, "JPEG")
        save_kwargs = {"format": fmt}
        if fmt in ("JPEG", "WEBP"):
            save_kwargs["quality"] = mid_quality
        if fmt == "JPEG":
            save_kwargs["progressive"] = True
        test_img.save(buf, **save_kwargs)
        size = buf.tell()
        diff = abs(size - target_bytes)
        if diff < best_diff:
            best_diff = diff
            best_result = (buf.getvalue(), mid_quality, current_w, current_h)
        if size > target_bytes:
            hi_quality = mid_quality - 1
        else:
            lo_quality = mid_quality + 1
        if lo_quality > hi_quality:
            break

    if best_result is None:
        buf = io.BytesIO()
        out = img.resize((current_w, current_h), Image.Resampling.LANCZOS)
        out.save(buf, format="JPEG", quality=80)
        return buf.getvalue(), {"width": current_w, "height": current_h, "quality": 80,
                                "actual_size": buf.tell(), "target_size": target_bytes, "iterations": 0}

    data, quality, w, h = best_result
    if best_diff > target_bytes * 0.3 and current_w > 100:
        new_w = int(current_w * 0.9)
        new_h = int(current_h * 0.9)
        if new_w > 0 and new_h > 0:
            smaller = img.resize((new_w, new_h), Image.Resampling.LANCZOS)
            if smaller.mode == "RGBA" and output_format != "png":
                smaller = smaller.convert("RGB")
            buf2 = io.BytesIO()
            fmt2 = {"png": "PNG", "webp": "WEBP", "avif": "AVIF"}.get(output_format, "JPEG")
            sk = {"format": fmt2}
            if fmt2 in ("JPEG", "WEBP"):
                sk["quality"] = max(30, quality - 10)
            smaller.save(buf2, **sk)
            if abs(buf2.tell() - target_bytes) < best_diff:
                return buf2.getvalue(), {"width": new_w, "height": new_h,
                                          "quality": max(30, quality - 10),
                                          "actual_size": buf2.tell(),
                                          "target_size": target_bytes,
                                          "iterations": max_iterations}

    return data, {"width": w, "height": h, "quality": quality,
                  "actual_size": len(data), "target_size": target_bytes,
                  "iterations": max_iterations}


def resize_print(img, width=None, height=None, unit="px", dpi=300):
    """Resize for print with physical dimension calculations.

    Unit: px, in, cm, mm
    Returns output pixel dimensions and physical size info.
    """
    src_w, src_h = img.size

    # Convert physical units to pixels
    if unit == "in":
        if width and not height:
            target_px_w = int(width * dpi)
            ratio = target_px_w / src_w
            target_px_h = int(src_h * ratio)
        elif height and not width:
            target_px_h = int(height * dpi)
            ratio = target_px_h / src_h
            target_px_w = int(src_w * ratio)
        elif width and height:
            target_px_w = int(width * dpi)
            target_px_h = int(height * dpi)
        else:
            target_px_w, target_px_h = src_w, src_h
    elif unit == "cm":
        if width and not height:
            target_px_w = int(width / 2.54 * dpi)
            ratio = target_px_w / src_w
            target_px_h = int(src_h * ratio)
        elif height and not width:
            target_px_h = int(height / 2.54 * dpi)
            ratio = target_px_h / src_h
            target_px_w = int(src_w * ratio)
        elif width and height:
            target_px_w = int(width / 2.54 * dpi)
            target_px_h = int(height / 2.54 * dpi)
        else:
            target_px_w, target_px_h = src_w, src_h
    elif unit == "mm":
        if width and not height:
            target_px_w = int(width / 25.4 * dpi)
            ratio = target_px_w / src_w
            target_px_h = int(src_h * ratio)
        elif height and not width:
            target_px_h = int(height / 25.4 * dpi)
            ratio = target_px_h / src_h
            target_px_w = int(src_w * ratio)
        elif width and height:
            target_px_w = int(width / 25.4 * dpi)
            target_px_h = int(height / 25.4 * dpi)
        else:
            target_px_w, target_px_h = src_w, src_h
    else:
        target_px_w = width or src_w
        target_px_h = height or src_h

    target_px_w = max(1, target_px_w)
    target_px_h = max(1, target_px_h)

    out = img.resize((target_px_w, target_px_h), Image.Resampling.LANCZOS)
    buf = io.BytesIO()
    fmt = "PNG" if out.mode == "RGBA" else "JPEG"
    out.save(buf, format=fmt, quality=90)

    physical_w_in = target_px_w / dpi
    physical_h_in = target_px_h / dpi

    return buf.getvalue(), {
        "width": target_px_w, "height": target_px_h, "dpi": dpi,
        "physical_width_in": round(physical_w_in, 2),
        "physical_height_in": round(physical_h_in, 2),
        "physical_width_cm": round(physical_w_in * 2.54, 2),
        "physical_height_cm": round(physical_h_in * 2.54, 2),
    }


def resize_smart(img, target_w, target_h):
    """Auto-select best resize mode based on aspect ratio comparison."""
    src_w, src_h = img.size
    src_ratio = src_w / src_h
    target_ratio = target_w / target_h

    ratio_diff = abs(src_ratio - target_ratio)
    if ratio_diff < 0.05:
        mode = "stretch"
    elif ratio_diff < 0.3:
        mode = "contain"
    else:
        mode = "cover"

    return resize(img, width=target_w, height=target_h, fit=mode)


def get_file_size_estimate(img, quality=85, fmt="jpeg"):
    """Estimate output file size without full processing pipeline."""
    buf = io.BytesIO()
    save_kwargs = {"format": fmt.upper()}
    if fmt.lower() in ("jpeg", "webp"):
        save_kwargs["quality"] = quality
    img.save(buf, **save_kwargs)
    return buf.tell()
