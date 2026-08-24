"""Watermark engine — text and image watermarks with positioning."""

import io
import math
from typing import Optional

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageEnhance


def add_text_watermark(
    img: Image.Image,
    text: str,
    position: str = "bottom-right",
    opacity: int = 50,
    scale: int = 20,
    color: str = "#ffffff",
    margin: int = 20,
    rotation: int = 0,
) -> tuple[bytes, dict]:
    src = img.convert("RGBA")
    w, h = src.size

    font_size = max(12, int(min(w, h) * scale / 100))
    try:
        font = ImageFont.truetype("arial.ttf", font_size)
    except OSError:
        try:
            font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", font_size)
        except OSError:
            font = ImageFont.load_default()

    # Create overlay same size as source
    overlay = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)

    # Measure text
    bbox = draw.textbbox((0, 0), text, font=font)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]

    alpha = int(255 * opacity / 100)
    rgb = tuple(int(color.lstrip("#")[i:i+2], 16) for i in (0, 2, 4))
    fill = rgb + (alpha,)

    if position == "tile":
        for yy in range(0, h, th + margin * 3):
            for xx in range(0, w, tw + margin * 3):
                draw.text((xx, yy), text, font=font, fill=fill)
    else:
        positions = {
            "top-left": (margin, margin),
            "top-right": (w - tw - margin, margin),
            "bottom-left": (margin, h - th - margin),
            "bottom-right": (w - tw - margin, h - th - margin),
            "center": ((w - tw) // 2, (h - th) // 2),
        }
        pos = positions.get(position, positions["bottom-right"])
        draw.text(pos, text, font=font, fill=fill)

    if rotation:
        overlay = overlay.rotate(rotation, expand=False, center=(w // 2, h // 2))

    out = Image.alpha_composite(src, overlay)
    out = out.convert("RGB")

    buf = io.BytesIO()
    out.save(buf, format="JPEG", quality=92)
    return buf.getvalue(), {"watermark": "text", "position": position, "opacity": opacity}


def add_image_watermark(
    img: Image.Image,
    watermark_img: Image.Image,
    position: str = "bottom-right",
    opacity: int = 50,
    scale: int = 20,
    margin: int = 20,
) -> tuple[bytes, dict]:
    src = img.convert("RGBA")
    w, h = src.size

    wm_w = max(1, int(w * scale / 100))
    wm_h = max(1, int(wm_w * watermark_img.height / max(1, watermark_img.width)))
    wm = watermark_img.convert("RGBA").resize((wm_w, wm_h), Image.Resampling.LANCZOS)

    # Apply opacity
    alpha = wm.split()[3]
    alpha = ImageEnhance.Brightness(alpha).enhance(opacity / 100)
    wm.putalpha(alpha)

    positions_map = {
        "top-left": (margin, margin),
        "top-right": (w - wm_w - margin, margin),
        "bottom-left": (margin, h - wm_h - margin),
        "bottom-right": (w - wm_w - margin, h - wm_h - margin),
        "center": ((w - wm_w) // 2, (h - wm_h) // 2),
    }
    pos = positions_map.get(position, positions_map["bottom-right"])

    overlay = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    overlay.paste(wm, pos, wm)

    out = Image.alpha_composite(src, overlay).convert("RGB")

    buf = io.BytesIO()
    out.save(buf, format="JPEG", quality=92)
    return buf.getvalue(), {"watermark": "image", "position": position, "opacity": opacity}


def remove_watermark(
    img: Image.Image,
    x: int = 0,
    y: int = 0,
    w: int = 0,
    h: int = 0,
) -> tuple[bytes, dict]:
    """Remove watermark using OpenCV inpainting."""
    src = img.convert("RGB")
    arr = np.array(src)

    if arr.ndim == 2:
        gray = arr
    else:
        gray = cv2.cvtColor(arr, cv2.COLOR_RGB2GRAY)

    h_img, w_img = gray.shape

    if w <= 0 or h <= 0:
        mask = cv2.adaptiveThreshold(
            gray, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C,
            cv2.THRESH_BINARY_INV, 21, 10
        )
    else:
        x = max(0, min(x, w_img - 1))
        y = max(0, min(y, h_img - 1))
        w = min(w, w_img - x)
        h = min(h, h_img - y)
        roi = gray[y:y + h, x:x + w]
        _, roi_mask = cv2.threshold(roi, 0, 255, cv2.THRESH_BINARY_INV + cv2.THRESH_OTSU)
        mask = np.zeros_like(gray)
        mask[y:y + h, x:x + w] = roi_mask

    kernel = np.ones((3, 3), np.uint8)
    mask = cv2.morphologyEx(mask, cv2.MORPH_CLOSE, kernel, iterations=2)
    mask = cv2.dilate(mask, kernel, iterations=1)

    arr_bgr = cv2.cvtColor(arr, cv2.COLOR_RGB2BGR)
    inpainted = cv2.inpaint(arr_bgr, mask, inpaintRadius=7, flags=cv2.INPAINT_TELEA)
    out_rgb = cv2.cvtColor(inpainted, cv2.COLOR_BGR2RGB)
    out = Image.fromarray(out_rgb)

    buf = io.BytesIO()
    out.save(buf, format="JPEG", quality=92)
    return buf.getvalue(), {"watermark": "removed", "method": "inpainting"}
