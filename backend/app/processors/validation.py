"""Image validation — dimensions, pixel-count bombs, format support."""

from pathlib import Path

from PIL import Image

from app.config import get_settings
from app.utils.responses import ApiError

# Guard against decompression bombs at the Pillow level too.
Image.MAX_IMAGE_PIXELS = get_settings().MAX_PIXELS


def validate_dimensions(img: Image.Image) -> None:
    settings = get_settings()
    w, h = img.size
    if w > settings.MAX_IMAGE_WIDTH or h > settings.MAX_IMAGE_HEIGHT:
        raise ApiError(
            "IMAGE_TOO_LARGE",
            f"Image dimensions {w}x{h} exceed the maximum "
            f"{settings.MAX_IMAGE_WIDTH}x{settings.MAX_IMAGE_HEIGHT}.",
            status_code=413,
        )


def open_validated(path: Path) -> Image.Image:
    """Open an image safely and enforce all limits."""
    try:
        img = Image.open(path)
        img.load()  # force decode — catches truncated/corrupt files
    except ApiError:
        raise
    except Exception as exc:  # noqa: BLE001
        raise ApiError("INVALID_IMAGE",
                       f"The image could not be decoded ({exc.__class__.__name__}).") from exc

    if img.width < 1 or img.height < 1:
        raise ApiError("INVALID_IMAGE", "Image has invalid dimensions.")
    validate_dimensions(img)
    return img


def ensure_animated_supported(img: Image.Image) -> None:
    """Placeholder for animated-format policy (GIF frames handled per tool)."""
    return None
