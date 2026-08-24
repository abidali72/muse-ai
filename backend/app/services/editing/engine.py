"""Editing engine — adjustments, filters, borders, shadows, rounded corners, meme, text, collage, focus, tilt-shift."""

import io
import math
from typing import Optional

from PIL import Image, ImageDraw, ImageFilter, ImageEnhance, ImageFont

from app.utils.responses import ApiError


# ── Adjustments ──────────────────────────────────────

def _clamp(v: float, lo: float = 0, hi: float = 255) -> int:
    return max(lo, min(hi, int(v)))


def adjust(img: Image.Image, params: dict) -> tuple[bytes, dict]:
    out = img.convert("RGB")
    draw = ImageDraw.Draw(out)

    # Brightness / contrast / saturation
    b = params.get("brightness", 0) / 100
    c = params.get("contrast", 0) / 100
    s = params.get("saturation", 0) / 100
    if b != 0:
        enhancer = ImageEnhance.Brightness(out)
        out = enhancer.enhance(1.0 + b)
    if c != 0:
        enhancer = ImageEnhance.Contrast(out)
        out = enhancer.enhance(1.0 + c)
    if s != 0:
        enhancer = ImageEnhance.Color(out)
        out = enhancer.enhance(1.0 + s)

    # Sharpen
    sh = params.get("sharpen", 0) / 100
    if sh > 0:
        enhancer = ImageEnhance.Sharpness(out)
        out = enhancer.enhance(1.0 + sh * 2)

    # Blur
    bl = params.get("blur", 0) / 100
    if bl > 0:
        out = out.filter(ImageFilter.GaussianBlur(radius=bl * 20))

    # Gamma
    gamma = params.get("gamma", 1.0)
    if abs(gamma - 1.0) > 0.01:
        import numpy as np
        arr = np.array(out, dtype=np.float32)
        arr = 255.0 * (arr / 255.0) ** (1.0 / gamma)
        out = Image.fromarray(arr.clip(0, 255).astype("uint8"))

    # Vignette
    vig = params.get("vignette", 0) / 100
    if vig > 0:
        w, h = out.size
        vignette = Image.new("L", (w, h), 0)
        d = ImageDraw.Draw(vignette)
        for i in range(int(max(w, h) * 0.7), 0, -1):
            alpha = int(255 * (1 - (i / (max(w, h) * 0.7))) ** 2 * vig)
            d.ellipse([w//2 - i, h//2 - i, w//2 + i, h//2 + i], fill=alpha)
        mask = Image.fromarray(255 - vignette)
        bg = Image.new("RGB", (w, h), (0, 0, 0))
        bg.paste(out, mask=mask)
        out = bg

    # Temperature / tint
    temp = params.get("temperature", 0) / 100
    tint_val = params.get("tint", 0) / 100
    if abs(temp) > 0.01 or abs(tint_val) > 0.01:
        import numpy as np
        arr = np.array(out, dtype=np.float32)
        arr[:,:,0] = _clamp(arr[:,:,0] + temp * 30, 0, 255)  # red
        arr[:,:,2] = _clamp(arr[:,:,2] - temp * 30, 0, 255)  # blue
        arr[:,:,1] = _clamp(arr[:,:,1] + tint_val * 20, 0, 255)  # green
        out = Image.fromarray(arr.astype("uint8"))

    buf = io.BytesIO()
    out.save(buf, format="JPEG", quality=92)
    return buf.getvalue(), {"adjustments_applied": True}


# ── Filters ──────────────────────────────────────────

def apply_filter(img: Image.Image, filter_name: str, params: dict = None) -> tuple[bytes, dict]:
    params = params or {}
    intensity = params.get("intensity", 100) / 100

    if filter_name == "grayscale":
        out = img.convert("L").convert("RGB")
    elif filter_name == "sepia":
        out = img.convert("L")
        sepia_r = Image.merge("RGB", (out.point(lambda p: min(255, int(p * 1.2 + 40))),
                                       out.point(lambda p: min(255, int(p * 1.0 + 20))),
                                       out.point(lambda p: min(255, int(p * 0.8)))))
        out = sepia_r
    elif filter_name == "negative":
        from PIL import ImageOps
        out = ImageOps.invert(img.convert("RGB"))
    elif filter_name == "vintage":
        out = img.convert("RGB")
        import numpy as np
        arr = np.array(out, dtype=np.float32)
        arr[:,:,0] = np.clip(arr[:,:,0] * 1.1 + 20, 0, 255)
        arr[:,:,1] = np.clip(arr[:,:,1] * 0.9 + 10, 0, 255)
        arr[:,:,2] = np.clip(arr[:,:,2] * 0.7, 0, 255)
        out = Image.fromarray(arr.astype("uint8"))
        out = ImageEnhance.Color(out).enhance(0.6)
    elif filter_name == "dramatic":
        out = img.convert("RGB")
        out = ImageEnhance.Contrast(out).enhance(1.5)
        out = ImageEnhance.Color(out).enhance(0.7)
    elif filter_name == "warm":
        out = img.convert("RGB")
        import numpy as np
        arr = np.array(out, dtype=np.float32)
        arr[:,:,0] = np.clip(arr[:,:,0] + 15, 0, 255)
        arr[:,:,2] = np.clip(arr[:,:,2] - 10, 0, 255)
        out = Image.fromarray(arr.astype("uint8"))
    elif filter_name == "cool":
        out = img.convert("RGB")
        import numpy as np
        arr = np.array(out, dtype=np.float32)
        arr[:,:,2] = np.clip(arr[:,:,2] + 20, 0, 255)
        arr[:,:,0] = np.clip(arr[:,:,0] - 10, 0, 255)
        out = Image.fromarray(arr.astype("uint8"))
    elif filter_name == "high-contrast":
        out = img.convert("RGB")
        out = ImageEnhance.Contrast(out).enhance(1.8)
        out = ImageEnhance.Brightness(out).enhance(1.1)
    elif filter_name == "emboss":
        out = img.convert("L").filter(ImageFilter.EMBOSS).convert("RGB")
    elif filter_name == "sketch":
        out = img.convert("L").filter(ImageFilter.FIND_EDGES)
        from PIL import ImageOps
        out = ImageOps.invert(out).convert("RGB")
    elif filter_name == "blur":
        out = img.convert("RGB").filter(ImageFilter.GaussianBlur(radius=5))
    elif filter_name == "sharpen":
        out = img.convert("RGB").filter(ImageFilter.SHARPEN)
    elif filter_name == "edge-detect":
        out = img.convert("L").filter(ImageFilter.FIND_EDGES).convert("RGB")
    elif filter_name == "posterize":
        from PIL import ImageOps
        out = ImageOps.posterize(img.convert("RGB"), 3)
    elif filter_name == "solarize":
        from PIL import ImageOps
        out = ImageOps.solarize(img.convert("RGB"), threshold=128)
    elif filter_name == "duotone":
        c1 = params.get("color1", "#7c5cff")
        c2 = params.get("color2", "#22d3ee")
        gray = img.convert("L")
        import numpy as np
        r1, g1, b1 = tuple(int(c1.lstrip("#")[i:i+2], 16) for i in (0, 2, 4))
        r2, g2, b2 = tuple(int(c2.lstrip("#")[i:i+2], 16) for i in (0, 2, 4))
        arr = np.array(gray, dtype=np.float32) / 255.0
        r = (r1 + (r2 - r1) * arr).clip(0, 255).astype("uint8")
        g = (g1 + (g2 - g1) * arr).clip(0, 255).astype("uint8")
        b = (b1 + (b2 - b1) * arr).clip(0, 255).astype("uint8")
        out = Image.fromarray(np.stack([r, g, b], axis=-1))
    elif filter_name == "fade":
        out = img.convert("RGB")
        out = ImageEnhance.Brightness(out).enhance(1.2)
        out = ImageEnhance.Contrast(out).enhance(0.8)
    elif filter_name == "cinema":
        out = img.convert("RGB")
        import numpy as np
        arr = np.array(out, dtype=np.float32)
        arr[:,:,0] = np.clip(arr[:,:,0] * 1.05 + 5, 0, 255)
        arr[:,:,1] = np.clip(arr[:,:,1] * 0.95, 0, 255)
        arr[:,:,2] = np.clip(arr[:,:,2] * 1.1 + 10, 0, 255)
        out = Image.fromarray(arr.astype("uint8"))
        out = ImageEnhance.Contrast(out).enhance(1.15)
    else:
        out = img.convert("RGB")

    if intensity < 1.0:
        orig = img.convert("RGB")
        out = Image.blend(orig, out, intensity)

    buf = io.BytesIO()
    out.save(buf, format="JPEG", quality=92)
    return buf.getvalue(), {"filter": filter_name, "intensity": int(intensity * 100)}


# ── Hue shift / temperature (for color tools route) ──

def hue_shift(img: Image.Image, shift: int) -> tuple[bytes, dict]:
    out = img.convert("HSV")
    import numpy as np
    arr = np.array(out, dtype=np.float32)
    arr[:,:,0] = (arr[:,:,0] + shift) % 360
    out = Image.fromarray(arr.astype("uint8")).convert("RGB")
    buf = io.BytesIO()
    out.save(buf, format="JPEG", quality=92)
    return buf.getvalue(), {"hue_shift": shift}


def temperature(img: Image.Image, temp: int) -> tuple[bytes, dict]:
    out = img.convert("RGB")
    import numpy as np
    arr = np.array(out, dtype=np.float32)
    arr[:,:,0] = np.clip(arr[:,:,0] + temp * 0.3, 0, 255)
    arr[:,:,2] = np.clip(arr[:,:,2] - temp * 0.3, 0, 255)
    out = Image.fromarray(arr.astype("uint8"))
    buf = io.BytesIO()
    out.save(buf, format="JPEG", quality=92)
    return buf.getvalue(), {"temperature": temp}


# ── Borders ──────────────────────────────────────────

def add_border(img: Image.Image, width: int, color: str, style: str = "solid",
               color2: Optional[str] = None) -> tuple[bytes, dict]:
    out = img.convert("RGBA")
    new_w = out.width + width * 2
    new_h = out.height + width * 2
    bg = Image.new("RGBA", (new_w, new_h), color + "ff" if len(color) == 7 else color)
    bg.paste(out, (width, width), out)
    bg = bg.convert("RGB")
    buf = io.BytesIO()
    bg.save(buf, format="JPEG", quality=92)
    return buf.getvalue(), {"border_width": width, "color": color}


# ── Shadow ───────────────────────────────────────────

def add_shadow(img: Image.Image, color: str = "#00000080",
               blur: int = 10, offset_x: int = 5, offset_y: int = 5,
               padding: int = 40) -> tuple[bytes, dict]:
    src = img.convert("RGBA")
    w, h = src.size
    total_w = w + padding * 2
    total_h = h + padding * 2
    canvas = Image.new("RGBA", (total_w, total_h), (0, 0, 0, 0))

    # Shadow layer
    shadow = Image.new("RGBA", (w, h), tuple(int(color.lstrip("#")[i:i+2], 16) for i in (0, 2, 4)) + (128,))
    shadow = shadow.filter(ImageFilter.GaussianBlur(blur))
    canvas.paste(shadow, (padding + offset_x, padding + offset_y), shadow)

    # Main image
    canvas.paste(src, (padding, padding), src)
    canvas = canvas.convert("RGB")
    buf = io.BytesIO()
    canvas.save(buf, format="JPEG", quality=92)
    return buf.getvalue(), {"shadow": True}


# ── Rounded corners ──────────────────────────────────

def round_corners(img: Image.Image, radius: int = 20,
                  background: str = "#ffffff") -> tuple[bytes, dict]:
    src = img.convert("RGBA")
    mask = Image.new("L", src.size, 0)
    draw = ImageDraw.Draw(mask)
    draw.rounded_rectangle([0, 0, src.width, src.height], radius=radius, fill=255)
    bg = Image.new("RGBA", src.size, background + "ff" if len(background) == 7 else background)
    bg.paste(src, mask=mask)
    bg = bg.convert("RGB")
    buf = io.BytesIO()
    bg.save(buf, format="JPEG", quality=92)
    return buf.getvalue(), {"radius": radius}


# ── Meme ─────────────────────────────────────────────

def make_meme(img: Image.Image, top_text: str = "", bottom_text: str = "",
              font_size: int = 36, color: str = "#ffffff", outline: bool = True,
              outline_color: str = "#000000") -> tuple[bytes, dict]:
    out = img.convert("RGB")
    draw = ImageDraw.Draw(out)
    try:
        font = ImageFont.truetype("arial.ttf", font_size)
    except OSError:
        try:
            font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", font_size)
        except OSError:
            font = ImageFont.load_default()

    def _draw_text(d: ImageDraw.ImageDraw, text: str, y: int):
        if not text:
            return
        bbox = d.textbbox((0, 0), text, font=font)
        tw = bbox[2] - bbox[0]
        x = (out.width - tw) // 2
        if outline:
            for dx in range(-2, 3):
                for dy in range(-2, 3):
                    d.text((x + dx, y + dy), text, font=font, fill=outline_color)
        d.text((x, y), text, font=font, fill=color)

    _draw_text(draw, top_text.upper(), 20)
    _draw_text(draw, bottom_text.upper(), out.height - font_size - 30)

    buf = io.BytesIO()
    out.save(buf, format="JPEG", quality=92)
    return buf.getvalue(), {"meme": True}


# ── Text overlay ─────────────────────────────────────

def add_text(img: Image.Image, text: str, font_size: int = 48,
             color: str = "#ffffff", x: int = 50, y: int = 50,
             rotation: int = 0, bold: bool = False, shadow: bool = False,
             background: Optional[str] = None, bg_padding: int = 10,
             font_family: str = "Arial") -> tuple[bytes, dict]:
    out = img.convert("RGBA")
    overlay = Image.new("RGBA", out.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    try:
        font = ImageFont.truetype(f"{font_family}.ttf", font_size)
    except OSError:
        try:
            font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", font_size)
        except OSError:
            font = ImageFont.load_default()

    bbox = draw.textbbox((0, 0), text, font=font)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    px = int(x * out.width / 100)
    py = int(y * out.height / 100)

    if background:
        draw.rounded_rectangle(
            [px - bg_padding, py - bg_padding, px + tw + bg_padding, py + th + bg_padding],
            radius=bg_padding // 2,
            fill=background + "cc" if len(background) == 7 else background,
        )

    if shadow:
        draw.text((px + 2, py + 2), text, font=font, fill="#00000080")
    draw.text((px, py), text, font=font, fill=color + "ff" if len(color) == 7 else color)

    if rotation:
        overlay = overlay.rotate(rotation, expand=False, center=(px + tw//2, py + th//2))

    out = Image.alpha_composite(out, overlay).convert("RGB")
    buf = io.BytesIO()
    out.save(buf, format="JPEG", quality=92)
    return buf.getvalue(), {"text": text}


# ── Focus (radial blur) ─────────────────────────────

def focus(img: Image.Image, x: int = 50, y: int = 50,
          radius: int = 30, blur_amount: int = 15) -> tuple[bytes, dict]:
    src = img.convert("RGB")
    blurred = src.filter(ImageFilter.GaussianBlur(blur_amount))
    mask = Image.new("L", src.size, 0)
    d = ImageDraw.Draw(mask)
    cx = int(x * src.width / 100)
    cy = int(y * src.height / 100)
    r = int(radius * max(src.width, src.height) / 100)
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(radius=r // 4))
    out = Image.composite(src, blurred, mask)
    buf = io.BytesIO()
    out.save(buf, format="JPEG", quality=92)
    return buf.getvalue(), {"focus": True}


# ── Tilt-shift ───────────────────────────────────────

def tilt_shift(img: Image.Image, orientation: str = "horizontal",
               center: int = 50, strength: int = 15,
               feather: int = 30) -> tuple[bytes, dict]:
    src = img.convert("RGB")
    blurred = src.filter(ImageFilter.GaussianBlur(strength * 2))
    mask = Image.new("L", src.size, 0)
    d = ImageDraw.Draw(mask)
    w, h = src.size
    band = feather * max(w, h) // 100
    cy = int(center * h / 100) if orientation == "horizontal" else h // 2
    cx = int(center * w / 100) if orientation == "vertical" else w // 2
    d.rectangle([0, cy - band, w, cy + band], fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(band // 2))
    out = Image.composite(blurred, src, mask)
    buf = io.BytesIO()
    out.save(buf, format="JPEG", quality=92)
    return buf.getvalue(), {"tilt_shift": True}


# ── Pixelate ───────────────────────────────────────────

def pixelate(img: Image.Image, pixel_size: int = 10) -> tuple[bytes, dict]:
    src = img.convert("RGB")
    w, h = src.size
    ps = max(2, int(pixel_size))
    small = src.resize((max(1, w // ps), max(1, h // ps)), Image.Resampling.NEAREST)
    out = small.resize((w, h), Image.Resampling.NEAREST)
    buf = io.BytesIO()
    out.save(buf, format="JPEG", quality=92)
    return buf.getvalue(), {"pixel_size": ps}


# ── Rotate ─────────────────────────────────────────────

def rotate(img: Image.Image, angle: float = 90) -> tuple[bytes, dict]:
    out = img.convert("RGB").rotate(angle, expand=True, resample=Image.Resampling.BICUBIC)
    buf = io.BytesIO()
    out.save(buf, format="JPEG", quality=92)
    return buf.getvalue(), {"angle": angle}


# ── Flip ───────────────────────────────────────────────

def flip(img: Image.Image, direction: str = "horizontal") -> tuple[bytes, dict]:
    src = img.convert("RGB")
    if direction == "vertical":
        out = src.transpose(Image.Transpose.FLIP_TOP_BOTTOM)
    else:
        out = src.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
    buf = io.BytesIO()
    out.save(buf, format="JPEG", quality=92)
    return buf.getvalue(), {"direction": direction}


# ── Perspective ────────────────────────────────────────

def perspective(img: Image.Image, strength: int = 30) -> tuple[bytes, dict]:
    src = img.convert("RGB")
    w, h = src.size
    s = max(1, int(strength))
    coeffs = (
        s, 0, 0,
        0, s, 0,
        0, 0, 1
    )
    out = src.transform((w, h), Image.Transform.AFFINE, coeffs, Image.Resampling.BICUBIC)
    buf = io.BytesIO()
    out.save(buf, format="JPEG", quality=92)
    return buf.getvalue(), {"perspective": strength}


# ── Overlay ────────────────────────────────────────────

def overlay(img: Image.Image, overlay_img: Image.Image,
            opacity: float = 50, position: str = "center") -> tuple[bytes, dict]:
    src = img.convert("RGBA")
    w, h = src.size
    ov = overlay_img.convert("RGBA")
    ov_w = max(1, int(w * 0.5))
    ov_h = max(1, int(ov_w * ov.height / max(1, ov.width)))
    ov = ov.resize((ov_w, ov_h), Image.Resampling.LANCZOS)
    alpha = ov.split()[3]
    alpha = ImageEnhance.Brightness(alpha).enhance(opacity / 100)
    ov.putalpha(alpha)
    positions = {
        "top-left": (0, 0),
        "top-right": (w - ov_w, 0),
        "bottom-left": (0, h - ov_h),
        "bottom-right": (w - ov_w, h - ov_h),
        "center": ((w - ov_w) // 2, (h - ov_h) // 2),
    }
    pos = positions.get(position, positions["center"])
    src.paste(ov, pos, ov)
    out = src.convert("RGB")
    buf = io.BytesIO()
    out.save(buf, format="JPEG", quality=92)
    return buf.getvalue(), {"overlay": True, "opacity": opacity}


# ── Annotate / Draw ────────────────────────────────────

def annotate(img: Image.Image, text: str = "", color: str = "#ff0000",
             size: int = 5, tool: str = "pen") -> tuple[bytes, dict]:
    out = img.convert("RGB")
    draw = ImageDraw.Draw(out)
    rgb = tuple(int(color.lstrip("#")[i:i+2], 16) for i in (0, 2, 4))
    if tool == "pen" and text:
        draw.text((20, 20), text, fill=rgb)
    elif tool == "line":
        draw.line([(20, 20), (out.width - 20, out.height - 20)], fill=rgb, width=size)
    elif tool == "rectangle":
        draw.rectangle([20, 20, out.width - 20, out.height - 20], outline=rgb, width=size)
    elif tool == "circle":
        r = min(out.width, out.height) // 3
        draw.ellipse([out.width//2 - r, out.height//2 - r,
                      out.width//2 + r, out.height//2 + r], outline=rgb, width=size)
    elif tool == "arrow":
        draw.line([(20, out.height - 20), (out.width - 20, 20)], fill=rgb, width=size)
    buf = io.BytesIO()
    out.save(buf, format="JPEG", quality=92)
    return buf.getvalue(), {"tool": tool, "color": color}
