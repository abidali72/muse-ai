"""Metadata engine — EXIF read/write, image info, DPI, profile."""

import io
from pathlib import Path
from typing import Optional

from PIL import Image
from PIL.ExifTags import TAGS


def read_exif(img: Image.Image) -> tuple[dict, Optional[bytes]]:
    """Extract EXIF data as a dict. Also returns raw EXIF bytes for passthrough."""
    exif_data = {}
    raw_exif = img.info.get("exif")

    if hasattr(img, "_getexif") and img._getexif():
        for tag_id, value in img._getexif().items():
            tag = TAGS.get(tag_id, str(tag_id))
            try:
                if isinstance(value, bytes):
                    value = value.decode("utf-8", errors="replace")[:200]
                elif isinstance(value, (list, tuple)) and len(value) > 10:
                    value = f"[{len(value)} items]"
                elif hasattr(value, "numerator"):
                    value = float(value)
                exif_data[tag] = str(value) if not isinstance(value, (int, float, str, bool)) else value
            except Exception:
                exif_data[tag] = str(value)

    exif_data["ImageSize"] = f"{img.width}x{img.height}"
    exif_data["Format"] = img.format or "unknown"
    exif_data["Mode"] = img.mode
    if hasattr(img, "dpi"):
        exif_data["DPI"] = str(img.dpi)

    return exif_data, raw_exif


def strip_exif(img: Image.Image) -> tuple[bytes, dict]:
    """Remove all EXIF metadata."""
    buf = io.BytesIO()
    fmt = "PNG" if img.mode == "RGBA" else "JPEG"
    img.save(buf, format=fmt, quality=95)
    return buf.getvalue(), {"exif_removed": True}


def get_info(img: Image.Image) -> dict:
    info, _ = read_exif(img)
    return {
        "width": img.width,
        "height": img.height,
        "format": img.format or "unknown",
        "mode": img.mode,
        "has_alpha": img.mode in ("RGBA", "LA", "PA"),
        "info": info,
    }


def set_dpi(img: Image.Image, dpi: int = 300) -> tuple[bytes, dict]:
    buf = io.BytesIO()
    fmt = "PNG" if img.mode == "RGBA" else "JPEG"
    img.save(buf, format=fmt, dpi=(dpi, dpi), quality=95)
    return buf.getvalue(), {"dpi": dpi}
