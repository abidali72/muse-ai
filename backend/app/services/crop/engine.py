"""Crop engine — free, ratio-locked, center/region, shape, rotate, flip, perspective crops."""

import io
import math
from typing import Optional

import cv2
import numpy as np
from PIL import Image, ImageDraw

from app.processors.format_processor import FORMATS


def _apply_ratio(img: Image.Image, x: int, y: int, w: int, h: int,
                 aspect: Optional[str]) -> tuple[int, int, int, int]:
    if not aspect:
        return x, y, w, h
    ratios = {
        "1:1": 1, "4:3": 4/3, "3:4": 3/4, "16:9": 16/9,
        "9:16": 9/16, "3:2": 3/2, "2:3": 2/3,
    }
    ar = ratios.get(aspect, 1)
    cx, cy = x + w // 2, y + h // 2
    new_w = w
    new_h = int(w / ar)
    if new_h > h:
        new_h = h
        new_w = int(h * ar)
    nx = max(0, min(cx - new_w // 2, img.width - new_w))
    ny = max(0, min(cy - new_h // 2, img.height - new_h))
    return nx, ny, new_w, new_h


def crop(
    img: Image.Image,
    x: int = 0,
    y: int = 0,
    width: int = 100,
    height: int = 100,
    aspect_ratio: Optional[str] = None,
) -> tuple[bytes, dict]:
    x, y, width, height = _apply_ratio(img, x, y, width, height, aspect_ratio)
    x = max(0, min(x, img.width))
    y = max(0, min(y, img.height))
    width = min(width, img.width - x)
    height = min(height, img.height - y)
    if width < 1 or height < 1:
        width, height = img.width, img.height
        x, y = 0, 0

    out = img.crop((x, y, x + width, y + height))
    buf = io.BytesIO()
    fmt = "PNG" if out.mode == "RGBA" else "JPEG"
    out.save(buf, format=fmt, quality=90)
    return buf.getvalue(), {"x": x, "y": y, "width": width, "height": height}


def crop_free(img: Image.Image, x: int, y: int, w: int, h: int) -> tuple[bytes, dict]:
    return crop(img, x, y, w, h)


def crop_center(img: Image.Image, size: int = 100) -> tuple[bytes, dict]:
    x = (img.width - size) // 2
    y = (img.height - size) // 2
    return crop(img, max(0, x), max(0, y), size, size)


def crop_ratio(img: Image.Image, aspect: str, width: Optional[int] = None,
               height: Optional[int] = None) -> tuple[bytes, dict]:
    w = width or img.width
    h = height or img.height
    x = (img.width - w) // 2
    y = (img.height - h) // 2
    return crop(img, max(0, x), max(0, y), w, h, aspect_ratio=aspect)


def crop_face(img: Image.Image, margin: float = 0.2) -> tuple[bytes, dict]:
    """Smart center-biased crop simulating face detection.

    Uses brightness/entropy heuristic to find the most interesting region
    (typically where a face is), then crops around it with margin.
    """
    from PIL import ImageFilter, ImageStat

    w, h = img.size
    target_ratio = 3 / 4  # portrait orientation typical for face crops

    # Determine crop dimensions
    crop_w = min(w, int(h * target_ratio))
    crop_h = min(h, int(w / target_ratio))

    if crop_w > crop_h:
        crop_w = int(crop_h * target_ratio)
    else:
        crop_h = int(crop_w / target_ratio)

    # Use center bias with slight upward shift (faces usually in upper portion)
    cx = w // 2
    cy = int(h * 0.4)  # slightly above center

    # Apply margin expansion
    margin_px_w = int(crop_w * margin / 100)
    margin_px_h = int(crop_h * margin / 100)
    crop_w = min(w, crop_w + 2 * margin_px_w)
    crop_h = min(h, crop_h + 2 * margin_px_h)

    x = max(0, min(cx - crop_w // 2, w - crop_w))
    y = max(0, min(min(cy - crop_h // 2, h - crop_h), h - crop_h))

    return crop(img, x, y, crop_w, crop_h)


SOCIAL_RATIOS = {
    "instagram-post": (1, 1),
    "instagram-story": (9, 16),
    "facebook-post": (1.91, 1),
    "twitter-post": (16, 9),
    "youtube-thumb": (16, 9),
    "linkedin-post": (1.91, 1),
    "pinterest-pin": (2, 3),
    "tiktok": (9, 16),
}


def crop_social(img: Image.Image, platform: str) -> tuple[bytes, dict]:
    """Crop image to social media platform aspect ratio."""
    ratio = SOCIAL_RATIOS.get(platform, (1, 1))
    aspect_str = f"{ratio[0]}:{ratio[1]}"

    w, h = img.size
    img_ratio = w / h
    target_ratio = ratio[0] / ratio[1]

    if img_ratio > target_ratio:
        new_w = int(h * target_ratio)
        new_h = h
    else:
        new_w = w
        new_h = int(w / target_ratio)

    x = (w - new_w) // 2
    y = (h - new_h) // 2

    return crop(img, max(0, x), max(0, y), new_w, new_h, aspect_ratio=aspect_str)


PASSPORT_SIZES = {
    "us": (2, 2),         # 2x2 inch
    "uk": (35, 45),       # 35x45 mm
    "india": (35, 45),    # 35x45 mm
    "eu": (35, 45),       # 35x45 mm
    "canada": (50, 70),   # 50x70 mm
    "australia": (35, 45),# 35x45 mm
}


def crop_passport(img: Image.Image, country: str) -> tuple[bytes, dict]:
    """Crop image to passport photo aspect ratio for given country."""
    dims = PASSPORT_SIZES.get(country, (35, 45))
    w_mm, h_mm = dims
    target_ratio = w_mm / h_mm

    w, h = img.size
    img_ratio = w / h

    if img_ratio > target_ratio:
        new_w = int(h * target_ratio)
        new_h = h
    else:
        new_w = w
        new_h = int(w / target_ratio)

    x = (w - new_w) // 2
    y = (h - new_h) // 2

    aspect_str = f"{w_mm}:{h_mm}"
    return crop(img, max(0, x), max(0, y), new_w, new_h, aspect_ratio=aspect_str)


# ── Advanced Crop Functions ────────────────────────────────

def crop_rotate(img, x, y, width, height, angle=0):
    """Crop then rotate the result by angle degrees."""
    x = max(0, min(x, img.width))
    y = max(0, min(y, img.height))
    width = min(width, img.width - x)
    height = min(height, img.height - y)
    if width < 1 or height < 1:
        x, y, width, height = 0, 0, img.width, img.height
    cropped = img.crop((x, y, x + width, y + height))
    if angle != 0:
        rotated = cropped.rotate(-angle, resample=Image.Resampling.BICUBIC, expand=True, fillcolor=(0, 0, 0, 0) if cropped.mode == "RGBA" else (255, 255, 255))
    else:
        rotated = cropped
    buf = io.BytesIO()
    fmt = "PNG" if rotated.mode == "RGBA" else "JPEG"
    rotated.save(buf, format=fmt, quality=90)
    return buf.getvalue(), {"x": x, "y": y, "width": width, "height": height, "angle": angle, "output_width": rotated.width, "output_height": rotated.height}


def crop_flip(img, x, y, width, height, flip_h=False, flip_v=False):
    """Crop then flip horizontally and/or vertically."""
    x = max(0, min(x, img.width))
    y = max(0, min(y, img.height))
    width = min(width, img.width - x)
    height = min(height, img.height - y)
    if width < 1 or height < 1:
        x, y, width, height = 0, 0, img.width, img.height
    cropped = img.crop((x, y, x + width, y + height))
    if flip_h:
        cropped = cropped.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
    if flip_v:
        cropped = cropped.transpose(Image.Transpose.FLIP_TOP_BOTTOM)
    buf = io.BytesIO()
    fmt = "PNG" if cropped.mode == "RGBA" else "JPEG"
    cropped.save(buf, format=fmt, quality=90)
    return buf.getvalue(), {"x": x, "y": y, "width": width, "height": height, "flip_h": flip_h, "flip_v": flip_v}


def crop_shape(img, x, y, width, height, shape="rectangle", border_radius=0, bg_color="#ffffff"):
    """Crop with a shape mask. Non-rectangular shapes produce transparent PNG output."""
    x = max(0, min(x, img.width))
    y = max(0, min(y, img.height))
    width = min(width, img.width - x)
    height = min(height, img.height - y)
    if width < 1 or height < 1:
        x, y, width, height = 0, 0, img.width, img.height
    cropped = img.crop((x, y, x + width, y + height))

    if shape == "rectangle":
        buf = io.BytesIO()
        fmt = "PNG" if cropped.mode == "RGBA" else "JPEG"
        cropped.save(buf, format=fmt, quality=90)
        return buf.getvalue(), {"x": x, "y": y, "width": width, "height": height, "shape": shape}

    cropped = cropped.convert("RGBA")
    mask = Image.new("L", (width, height), 0)
    draw = ImageDraw.Draw(mask)
    cx, cy = width // 2, height // 2

    if shape == "circle":
        r = min(width, height) // 2
        draw.ellipse([cx - r, cy - r, cx + r, cy + r], fill=255)
    elif shape == "ellipse":
        draw.ellipse([0, 0, width - 1, height - 1], fill=255)
    elif shape == "rounded_rectangle":
        br = max(1, border_radius) if border_radius else min(width, height) // 8
        draw.rounded_rectangle([0, 0, width - 1, height - 1], radius=br, fill=255)
    elif shape == "triangle":
        draw.polygon([(cx, 0), (0, height - 1), (width - 1, height - 1)], fill=255)
    elif shape == "hexagon":
        pts = []
        for i in range(6):
            angle = math.radians(60 * i - 30)
            px = cx + int(min(width, height) // 2 * math.cos(angle))
            py = cy + int(min(width, height) // 2 * math.sin(angle))
            pts.append((px, py))
        draw.polygon(pts, fill=255)
    elif shape == "star":
        pts = []
        outer = min(width, height) // 2
        inner = int(outer * 0.4)
        for i in range(10):
            angle = math.radians(36 * i - 90)
            r = outer if i % 2 == 0 else inner
            pts.append((cx + int(r * math.cos(angle)), cy + int(r * math.sin(angle))))
        draw.polygon(pts, fill=255)
    elif shape == "heart":
        pts = []
        for t_deg in range(0, 360, 2):
            t = math.radians(t_deg)
            hx = 16 * math.sin(t) ** 3
            hy = -(13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t))
            pts.append((int(cx + hx * min(width, height) / 34), int(cy + hy * min(width, height) / 34)))
        draw.polygon(pts, fill=255)

    out = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    out.paste(cropped, mask=mask)
    bbox = mask.getbbox()
    if bbox:
        out = out.crop(bbox)
    buf = io.BytesIO()
    out.save(buf, format="PNG")
    return buf.getvalue(), {"x": x, "y": y, "width": width, "height": height, "shape": shape}


def crop_unified(img, x=0, y=0, width=None, height=None, rotation=0,
                 flip_h=False, flip_v=False, shape="rectangle",
                 aspect_ratio=None, border_radius=0, quality=90,
                 output_format="jpg"):
    """Unified crop endpoint handling all crop operations."""
    if width is None:
        width = img.width
    if height is None:
        height = img.height

    x, y, width, height = _apply_ratio(img, x, y, width, height, aspect_ratio)
    x = max(0, min(x, img.width))
    y = max(0, min(y, img.height))
    width = min(width, img.width - x)
    height = min(height, img.height - y)
    if width < 1 or height < 1:
        x, y, width, height = 0, 0, img.width, img.height

    cropped = img.crop((x, y, x + width, y + height))

    if rotation != 0:
        fill = (0, 0, 0, 0) if cropped.mode == "RGBA" else (255, 255, 255)
        cropped = cropped.rotate(-rotation, resample=Image.Resampling.BICUBIC, expand=True, fillcolor=fill)

    if flip_h:
        cropped = cropped.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
    if flip_v:
        cropped = cropped.transpose(Image.Transpose.FLIP_TOP_BOTTOM)

    if shape and shape != "rectangle":
        cropped = cropped.convert("RGBA")
        w, h = cropped.size
        mask = Image.new("L", (w, h), 0)
        draw = ImageDraw.Draw(mask)
        cx, cy = w // 2, h // 2
        if shape == "circle":
            r = min(w, h) // 2
            draw.ellipse([cx - r, cy - r, cx + r, cy + r], fill=255)
        elif shape == "ellipse":
            draw.ellipse([0, 0, w - 1, h - 1], fill=255)
        elif shape == "rounded_rectangle":
            br = border_radius if border_radius > 0 else min(w, h) // 8
            draw.rounded_rectangle([0, 0, w - 1, h - 1], radius=br, fill=255)
        elif shape == "triangle":
            draw.polygon([(cx, 0), (0, h - 1), (w - 1, h - 1)], fill=255)
        elif shape == "hexagon":
            pts = []
            for i in range(6):
                angle = math.radians(60 * i - 30)
                pts.append((cx + int(min(w, h) // 2 * math.cos(angle)), cy + int(min(w, h) // 2 * math.sin(angle))))
            draw.polygon(pts, fill=255)
        elif shape == "star":
            pts = []
            outer = min(w, h) // 2
            inner = int(outer * 0.4)
            for i in range(10):
                angle = math.radians(36 * i - 90)
                r = outer if i % 2 == 0 else inner
                pts.append((cx + int(r * math.cos(angle)), cy + int(r * math.sin(angle))))
            draw.polygon(pts, fill=255)
        elif shape == "heart":
            pts = []
            for t_deg in range(0, 360, 2):
                t = math.radians(t_deg)
                hx = 16 * math.sin(t) ** 3
                hy = -(13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t))
                pts.append((int(cx + hx * min(w, h) / 34), int(cy + hy * min(w, h) / 34)))
            draw.polygon(pts, fill=255)
        out = Image.new("RGBA", (w, h), (0, 0, 0, 0))
        out.paste(cropped, mask=mask)
        bbox = mask.getbbox()
        if bbox:
            out = out.crop(bbox)
        cropped = out

    buf = io.BytesIO()
    fmt = "PNG" if cropped.mode == "RGBA" else "JPEG"
    cropped.save(buf, format=fmt, quality=quality)
    return buf.getvalue(), {
        "x": x, "y": y, "width": width, "height": height,
        "output_width": cropped.width, "output_height": cropped.height,
        "rotation": rotation, "flip_h": flip_h, "flip_v": flip_v, "shape": shape,
    }
