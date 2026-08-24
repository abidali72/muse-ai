"""Format engine — centralized conversion between formats.

One convert() implementation serves every conversion tool pair.
"""

import io
from pathlib import Path
from typing import Optional

from PIL import Image, ImageDraw

from app.utils.responses import ApiError

# Canonical format registry: extension -> (Pillow format, defaults)
FORMATS: dict[str, dict] = {
    "jpg":  {"pillow": "JPEG",  "modes": ("RGB", "L"),       "lossy": True},
    "jpeg": {"pillow": "JPEG",  "modes": ("RGB", "L"),       "lossy": True},
    "png":  {"pillow": "PNG",   "modes": None,               "lossy": False},
    "webp": {"pillow": "WEBP",  "modes": None,               "lossy": True},
    "gif":  {"pillow": "GIF",   "modes": ("P", "L"),         "lossy": False},
    "bmp":  {"pillow": "BMP",   "modes": ("RGB", "L"),       "lossy": False},
    "tiff": {"pillow": "TIFF",  "modes": None,               "lossy": False},
    "ico":  {"pillow": "ICO",   "modes": ("RGBA", "RGB"),    "lossy": False},
}

OPTIONAL_FORMATS: dict[str, str] = {
    "avif": "pillow-avif-plugin (or compiled Pillow with AVIF support)",
    "heic": "pillow-heif",
}


def normalize_format(fmt: str) -> str:
    fmt = fmt.lower().strip().lstrip(".")
    if fmt == "jpeg":
        fmt = "jpg"
    return fmt


def is_supported(fmt: str) -> bool:
    return normalize_format(fmt) in FORMATS or normalize_format(fmt) in OPTIONAL_FORMATS


def pillow_format(fmt: str) -> str:
    fmt = normalize_format(fmt)
    if fmt in FORMATS:
        return FORMATS[fmt]["pillow"]
    raise ApiError("UNSUPPORTED_FORMAT", f"Output format '{fmt}' is not supported.")


def register_optional_formats() -> dict[str, bool]:
    """Try to enable AVIF/HEIC via optional plugins. Returns availability map."""
    available: dict[str, bool] = {}
    try:
        import pillow_avif  # noqa: F401
        Image.init()
        available["avif"] = "AVIF" in Image.SAVE
    except Exception:  # noqa: BLE001
        available["avif"] = "AVIF" in getattr(Image, "SAVE", {})
    try:
        import pillow_heif  # type: ignore
        pillow_heif.register_heif_opener()
        available["heic"] = True
    except Exception:  # noqa: BLE001
        available["heic"] = False
    return available


def _mode_for(img: Image.Image, fmt: str) -> Image.Image:
    """Convert image to a mode the target format can store."""
    fmt = normalize_format(fmt)
    spec = FORMATS.get(fmt)
    if spec is None:  # optional formats accept broad modes
        return img

    allowed = spec["modes"]
    if allowed is None:
        return img

    target = allowed[0]
    if fmt in ("jpg", "bmp"):
        # Flatten transparency onto white for lossy/opaque targets.
        if img.mode in ("RGBA", "LA", "P"):
            base = img.convert("RGBA")
            background = Image.new("RGB", base.size, (255, 255, 255))
            background.paste(base, mask=base.getchannel("A"))
            return background
        if img.mode not in allowed:
            return img.convert(target)
        return img

    if img.mode not in allowed:
        if "P" in allowed and fmt == "gif":
            return img.convert("RGB").convert("P", palette=Image.Palette.ADAPTIVE)
        return img.convert(allowed[0])
    return img


def _save_kwargs(fmt: str, quality: Optional[int], optimize: bool) -> dict:
    fmt = normalize_format(fmt)
    kwargs: dict = {}
    if fmt in ("jpg", "webp") and quality is not None:
        kwargs["quality"] = max(1, min(100, int(quality)))
    if fmt == "jpg":
        kwargs["optimize"] = optimize
        kwargs["progressive"] = optimize
    if fmt == "png":
        kwargs["optimize"] = optimize
    if fmt == "tiff":
        kwargs["compression"] = "tiff_lzw"
    return kwargs


def load_svg_as_image(path: Path, scale: float = 2.0) -> Image.Image:
    """Rasterize SVG locally. Prefers cairosvg; falls back to a clear error."""
    svg_bytes = path.read_bytes()
    try:
        import cairosvg  # type: ignore
        png_bytes = cairosvg.svg2png(bytestring=svg_bytes, scale=scale)
        return Image.open(io.BytesIO(png_bytes))
    except ImportError:
        raise ApiError(
            "SVG_ENGINE_MISSING",
            "SVG rasterization requires 'cairosvg'. Install it with: "
            "pip install cairosvg (system dependency: cairo).",
        )


def convert(
    img: Image.Image,
    output_format: str,
    *,
    quality: Optional[int] = None,
    optimize: bool = True,
    dest_path: Optional[Path] = None,
) -> tuple[bytes, str]:
    """Core conversion used by every conversion tool.

    Returns (raw_bytes, canonical_extension).
    """
    fmt = normalize_format(output_format)

    if fmt in OPTIONAL_FORMATS and fmt not in {k for k, v in _optional_ok.items() if v}:
        raise ApiError(
            "FORMAT_SUPPORT_MISSING",
            f"{fmt.upper()} support requires the optional library "
            f"'{OPTIONAL_FORMATS[fmt]}'. Install it to enable this format.",
        )

    out_img = _mode_for(img, fmt)
    buf = io.BytesIO()
    try:
        out_img.save(buf, format=pillow_format(fmt), **_save_kwargs(fmt, quality, optimize))
    except Exception as exc:  # noqa: BLE001
        raise ApiError("CONVERSION_FAILED",
                       f"Could not encode image as {fmt.upper()}: {exc}") from exc

    data = buf.getvalue()

    if dest_path is not None:
        ext = ".jpg" if fmt == "jpg" else f".{fmt}"
        dest_path = dest_path.with_suffix(ext)
        dest_path.write_bytes(data)
        return data, ext.lstrip(".")
    return data, "jpg" if fmt == "jpg" else fmt


_optional_ok: dict[str, bool] = {}


def init_optional_support() -> None:
    global _optional_ok
    _optional_ok = register_optional_formats()


def make_favicon(img: Image.Image, sizes: Optional[list[int]] = None) -> bytes:
    """Multi-resolution ICO generation."""
    sizes = sizes or [16, 32, 48, 64]
    base = img.convert("RGBA")
    buf = io.BytesIO()
    base.save(buf, format="ICO", sizes=[(s, s) for s in sizes])
    return buf.getvalue()


def gif_first_frame(img: Image.Image) -> Image.Image:
    if getattr(img, "is_animated", False):
        img.seek(0)
    return _mode_for(img.copy(), "png")


def draw_placeholder(w: int, h: int, color=(124, 92, 255)) -> Image.Image:
    im = Image.new("RGB", (w, h), color)
    d = ImageDraw.Draw(im)
    d.ellipse([w * 0.25, h * 0.25, w * 0.75, h * 0.75],
              fill=tuple(min(255, c + 60) for c in color))
    return im
