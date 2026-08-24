"""Conversion routes — all format conversion tools."""

from fastapi import APIRouter, File, Form, UploadFile

from app.utils.files import validate_and_store, make_output_id
from app.utils.responses import success
from app.storage.local_storage import storage
from app.processors.validation import open_validated
from app.processors.format_processor import (
    convert, make_favicon, load_svg_as_image,
)

router = APIRouter(prefix="/api/conversion", tags=["conversion"])


async def _convert(file: UploadFile, output_format: str, quality: int = 85):
    file_id, path, size = await validate_and_store(file)
    img = open_validated(path)
    out_id = make_output_id()
    data, ext = convert(img, output_format, quality=quality)
    out_path = storage.output_path(out_id, f".{ext}")
    storage.save_bytes(data, out_path)
    storage.delete_file(file_id)
    return success({
        "file_id": out_id,
        "output_url": f"/api/files/{out_id}",
        "original_size": size,
        "output_format": output_format,
        "output_size": len(data),
    })


async def _convert_from_svg(file: UploadFile, output_format: str, quality: int = 85, scale: float = 2.0):
    file_id, path, size = await validate_and_store(file)
    img = load_svg_as_image(path, scale=scale)
    out_id = make_output_id()
    data, ext = convert(img, output_format, quality=quality)
    out_path = storage.output_path(out_id, f".{ext}")
    storage.save_bytes(data, out_path)
    storage.delete_file(file_id)
    return success({
        "file_id": out_id,
        "output_url": f"/api/files/{out_id}",
        "original_size": size,
        "output_format": output_format,
        "output_size": len(data),
    })


async def _convert_to_ico(file: UploadFile, sizes: str = "16,32,48,64"):
    file_id, path, size = await validate_and_store(file)
    img = open_validated(path)
    out_id = make_output_id()
    size_list = [int(s.strip()) for s in sizes.split(",") if s.strip().isdigit()]
    if not size_list:
        size_list = [16, 32, 48, 64]
    data = make_favicon(img, sizes=size_list)
    out_path = storage.output_path(out_id, ".ico")
    storage.save_bytes(data, out_path)
    storage.delete_file(file_id)
    return success({
        "file_id": out_id,
        "output_url": f"/api/files/{out_id}",
        "original_size": size,
        "output_format": "ico",
        "output_size": len(data),
        "sizes": size_list,
    })


# ── Generic format converter ────────────────────────────

@router.post("/convert-to")
async def convert_to(
    file: UploadFile = File(...),
    output_format: str = Form(...),
    quality: int = Form(default=85),
):
    return await _convert(file, output_format, quality)


# ── SVG wrapper (embed image as data URI inside SVG) ────

@router.post("/convert-to-svg")
async def convert_to_svg(file: UploadFile = File(...)):
    """Convert image to SVG (vector tracing)."""
    file_id, path, size = await validate_and_store(file)
    img = open_validated(path)
    out_id = make_output_id()
    import base64
    import io
    buf = io.BytesIO()
    img.convert("RGB").save(buf, format="JPEG", quality=85)
    b64 = base64.b64encode(buf.getvalue()).decode()
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" width="{img.width}" height="{img.height}">
  <image href="data:image/jpeg;base64,{b64}" width="{img.width}" height="{img.height}"/>
</svg>'''
    out_path = storage.output_path(out_id, ".svg")
    storage.save_bytes(svg.encode(), out_path)
    storage.delete_file(file_id)
    return success({"file_id": out_id, "output_url": f"/api/files/{out_id}",
                     "original_size": size, "output_format": "svg"})


# ── SVG input → raster → convert ────────────────────────

@router.post("/svg-to-png")
async def svg_to_png(file: UploadFile = File(...), scale: float = Form(default=2.0)):
    return await _convert_from_svg(file, "png", quality=95, scale=scale)


@router.post("/svg-to-jpg")
async def svg_to_jpg(file: UploadFile = File(...), scale: float = Form(default=2.0), quality: int = Form(default=85)):
    return await _convert_from_svg(file, "jpg", quality=quality, scale=scale)


# ── ICO converter ───────────────────────────────────────

@router.post("/ico")
async def ico_converter(file: UploadFile = File(...), sizes: str = Form(default="16,32,48,64")):
    return await _convert_to_ico(file, sizes=sizes)


# ── Direct pair converters (fixed closure, explicit routes) ──

PAIR_CONVERTERS = [
    ("jpg-to-png", "png", 95),
    ("png-to-jpg", "jpg", 85),
    ("jpg-to-webp", "webp", 80),
    ("png-to-webp", "webp", 80),
    ("webp-to-jpg", "jpg", 85),
    ("webp-to-png", "png", 95),
    ("heic-to-jpg", "jpg", 85),
    ("heic-to-png", "png", 95),
    ("bmp-to-jpg", "jpg", 85),
    ("bmp-to-png", "png", 95),
    ("tiff-to-jpg", "jpg", 85),
    ("tiff-to-png", "png", 95),
    ("gif-to-png", "png", 95),
    ("gif-to-jpg", "jpg", 85),
    ("avif-to-jpg", "jpg", 85),
    ("avif-to-png", "png", 95),
]

for _tool_id, _fmt, _quality in PAIR_CONVERTERS:
    def _make_route(tool_id=_tool_id, fmt=_fmt, quality=_quality):
        @router.post(f"/{tool_id}")
        async def _route(file: UploadFile = File(...), q: int = Form(default=quality)):
            return await _convert(file, fmt, quality=q)
        return _route

    _make_route()
