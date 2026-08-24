"""Conversion engine — wraps the format processor for route-level convenience."""

import io
from typing import Optional

from PIL import Image

from app.processors.format_processor import (
    convert, gif_first_frame, make_favicon, load_svg_as_image,
    is_supported, normalize_format, FORMATS, OPTIONAL_FORMATS,
    init_optional_support, draw_placeholder, _mode_for,
)
from app.utils.responses import ApiError


def convert_format(
    img: Image.Image,
    output_format: str,
    quality: int = 85,
) -> tuple[bytes, str]:
    return convert(img, output_format, quality=quality)


def image_info(img: Image.Image) -> dict:
    return {
        "width": img.width,
        "height": img.height,
        "format": img.format or "unknown",
        "mode": img.mode,
        "has_alpha": img.mode in ("RGBA", "LA", "PA"),
    }
