"""Compression engine — JPEG/WebP/PNG/GIF quality optimization with size targeting."""

import io
import re
from typing import Optional

from PIL import Image

from app.processors.format_processor import _mode_for, normalize_format, pillow_format, _save_kwargs
from app.utils.responses import ApiError


def compress(
    img: Image.Image,
    quality: int = 80,
    output_format: str = "jpg",
    *,
    max_size_kb: Optional[int] = None,
) -> tuple[bytes, dict]:
    fmt = normalize_format(output_format)
    out_img = _mode_for(img, fmt)

    # Binary search for target size if max_size_kb is specified
    if max_size_kb and fmt in ("jpg", "webp"):
        lo, hi = 1, quality
        best_data = b""
        best_q = lo
        for _ in range(12):
            mid = (lo + hi) // 2
            buf = io.BytesIO()
            out_img.save(buf, format=pillow_format(fmt), **_save_kwargs(fmt, mid, True))
            data = buf.getvalue()
            size_kb = len(data) / 1024
            if size_kb <= max_size_kb:
                best_data = data
                best_q = mid
                lo = mid + 1
            else:
                hi = mid - 1
            if lo > hi:
                break
        if not best_data:
            buf = io.BytesIO()
            out_img.save(buf, format=pillow_format(fmt), **_save_kwargs(fmt, 1, True))
            best_data = buf.getvalue()
            best_q = 1
        return best_data, {
            "quality": best_q,
            "format": fmt,
            "size_bytes": len(best_data),
        }

    buf = io.BytesIO()
    out_img.save(buf, format=pillow_format(fmt), **_save_kwargs(fmt, quality, True))
    data = buf.getvalue()
    return data, {
        "quality": quality,
        "format": fmt,
        "size_bytes": len(data),
    }


# ── GIF (animated-aware) ──────────────────────────────


def compress_gif(img: Image.Image, quality: int = 70) -> tuple[bytes, dict]:
    """Compress a GIF. Animated GIFs keep every frame, duration and loop count;
    frames are re-quantized against one shared palette (fewer colors at lower
    quality) which is where the real byte savings come from."""
    animated = bool(getattr(img, "is_animated", False))
    max_colors = max(8, min(256, int(round(256 * quality / 100.0))))

    if not animated:
        out = img.convert("RGB").convert("P", palette=Image.Palette.ADAPTIVE, colors=max_colors)
        buf = io.BytesIO()
        out.save(buf, format="GIF", optimize=True)
        data = buf.getvalue()
        return data, {"quality": quality, "format": "gif",
                      "size_bytes": len(data), "animated": False}

    n_frames = getattr(img, "n_frames", 1)
    loop = img.info.get("loop", 0)
    durations: list[int] = []
    rgb_frames: list[Image.Image] = []
    for i in range(n_frames):
        img.seek(i)
        durations.append(int(img.info.get("duration", 100)))
        rgb_frames.append(img.convert("RGB"))

    # Build ONE palette from a strip of sampled frames → local palettes vanish,
    # which is what actually shrinks animated GIFs.
    sample_step = max(1, n_frames // 10)
    samples = [rgb_frames[i] for i in range(0, n_frames, sample_step)]
    strip_h = max(f.height for f in samples)
    strip = Image.new("RGB", (sum(f.width for f in samples), strip_h))
    x = 0
    for f in samples:
        strip.paste(f, (x, 0))
        x += f.width
    palette_img = strip.quantize(colors=max_colors, method=Image.MEDIANCUT)

    pal_frames = [
        f.quantize(palette=palette_img, dither=Image.Dither.FLOYDSTEINBERG)
        for f in rgb_frames
    ]

    buf = io.BytesIO()
    pal_frames[0].save(
        buf, format="GIF", save_all=True, append_images=pal_frames[1:],
        duration=durations, loop=loop, optimize=True, disposal=2,
    )
    data = buf.getvalue()
    return data, {"quality": quality, "format": "gif", "size_bytes": len(data),
                  "animated": True, "frames": n_frames}


# ── SVG optimizer ─────────────────────────────────────


def optimize_svg(svg_bytes: bytes, precision: int = 2, remove_metadata: bool = True) -> tuple[bytes, dict]:
    """Minify an SVG without rasterizing it: strips comments, editor metadata,
    empty groups, collapses whitespace and trims number precision."""
    original_size = len(svg_bytes)
    try:
        text = svg_bytes.decode("utf-8")
    except UnicodeDecodeError as exc:
        raise ApiError("INVALID_IMAGE", "The SVG file is not valid UTF-8 text.") from exc

    if "<svg" not in text.lower():
        raise ApiError("INVALID_IMAGE", "The uploaded file does not contain an <svg> element.")

    # Remove comments, doctype, XML/script/editor blocks
    text = re.sub(r"<!--.*?-->", "", text, flags=re.S)
    text = re.sub(r"<\?xml-stylesheet.*?\?>", "", text, flags=re.S)
    text = re.sub(r"<!DOCTYPE[^>\[]*(\[.*?\])?[^>]*>", "", text, flags=re.S)
    if remove_metadata:
        for tag in ("metadata", "sodipodi:namedview"):
            text = re.sub(rf"<{tag}\b.*?</{tag}>", "", text, flags=re.S)
            text = re.sub(rf"<{tag}\b[^>]*/>", "", text)
        text = re.sub(r'<desc\b.*?</desc>', "", text, flags=re.S)
        text = re.sub(r'<title\b.*?</title>', "", text, flags=re.S)
        # Editor junk attributes (inkscape:/sodipodi:/adobe namespaces etc.)
        text = re.sub(r'\s(?:inkscape|sodipodi|adobe|ai|xhtml|dc|cc|rdf|sketch):[\w-]+="[^"]*"', "", text)
    # Empty groups / defs / g elements
    text = re.sub(r"<g\s*>(\s*)</g>", "", text)
    # Collapse whitespace between tags, trim runs inside attributes conservatively
    text = re.sub(r">\s+<", "><", text)
    text = re.sub(r"\s{2,}", " ", text)

    # Trim float precision in path/point data and coordinates
    def _trim(m: re.Match) -> str:
        val = m.group(0)
        num = float(val)
        s = f"{num:.{precision}f}".rstrip("0").rstrip(".")
        return s if s not in ("", "-") else "0"

    text = re.sub(r"-?\d+\.\d{3,}", _trim, text)

    data = text.strip().encode("utf-8")
    saved_pct = round((1 - len(data) / original_size) * 100, 1) if original_size else 0
    return data, {
        "format": "svg",
        "size_bytes": len(data),
        "original_svg_bytes": original_size,
        "saved_percent": max(0.0, saved_pct),
    }


# ── Smart optimizer ───────────────────────────────────


def smart_optimize(
    img: Image.Image,
    *,
    max_size_kb: Optional[int] = None,
    quality: int = 80,
) -> tuple[bytes, dict]:
    """Pick the smallest sensible encoding automatically:
    transparency → WebP (falls back to PNG), photos → WebP vs JPEG duel,
    then binary-search quality to satisfy max_size_kb when given."""
    has_alpha = False
    if img.mode in ("RGBA", "LA", "PA") or (img.mode == "P" and "transparency" in img.info):
        rgba = img.convert("RGBA")
        has_alpha = rgba.getchannel("A").getextrema()[0] < 255

    candidates: list[tuple[str, bytes]] = []

    def _encode(fmt: str, q: int) -> bytes:
        out = _mode_for(img, fmt)
        buf = io.BytesIO()
        out.save(buf, format=pillow_format(fmt), **_save_kwargs(fmt, q, True))
        return buf.getvalue()

    if has_alpha:
        candidates.append(("png", _encode("png", quality)))
        try:
            candidates.append(("webp", _encode("webp", quality)))
        except Exception:  # noqa: BLE001
            pass
    else:
        try:
            candidates.append(("webp", _encode("webp", quality)))
        except Exception:  # noqa: BLE001
            pass
        candidates.append(("jpg", _encode("jpg", quality)))

    chosen_fmt, best = min(candidates, key=lambda c: len(c[1]))

    if max_size_kb and len(best) / 1024 > max_size_kb:
        lo, hi = 5, quality
        found = b""
        found_q = 5
        for _ in range(10):
            mid = (lo + hi) // 2
            data = _encode(chosen_fmt, mid)
            if len(data) / 1024 <= max_size_kb:
                found, found_q, lo = data, mid, mid + 1
            else:
                hi = mid - 1
            if lo > hi:
                break
        if found:
            best = found
            quality_used = found_q
        else:
            # Cannot hit target even at q=5 — keep the smallest attempt.
            best = min((_encode(chosen_fmt, q) for q in (5,)), key=len)
            quality_used = 5
    else:
        quality_used = quality

    return best, {
        "format": chosen_fmt,
        "quality": quality_used,
        "size_bytes": len(best),
        "has_alpha": has_alpha,
        "target_met": (max_size_kb is None or len(best) / 1024 <= max_size_kb),
    }
