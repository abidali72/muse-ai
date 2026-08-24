"""Color routes — palette extraction, hue, temperature, saturation, filters."""

from fastapi import APIRouter, File, Form, UploadFile
from app.utils.files import validate_and_store, make_output_id
from app.utils.responses import success
from app.storage.local_storage import storage
from app.processors.validation import open_validated
from app.services.color.engine import (
    extract_palette, hue_shift, temperature, tint as tint_fn,
    vibrance, adjust_saturation, apply_sepia, grayscale, invert,
)

router = APIRouter(prefix="/api/color", tags=["color"])


async def _color(file: UploadFile, fn, *args, **kwargs):
    file_id, path, size = await validate_and_store(file)
    img = open_validated(path)
    out_id = make_output_id()
    data, info = fn(img, *args, **kwargs)
    out_path = storage.output_path(out_id, ".jpg")
    storage.save_bytes(data, out_path)
    storage.delete_file(file_id)
    return success({"file_id": out_id, "output_url": f"/api/files/{out_id}",
                     "original_size": size, **info})


@router.post("/extract-palette")
async def palette_route(file: UploadFile = File(...), num_colors: int = Form(default=5)):
    file_id, path, size = await validate_and_store(file)
    img = open_validated(path)
    out_id = make_output_id()
    data, info = extract_palette(img, num_colors)
    out_path = storage.output_path(out_id, ".jpg")
    storage.save_bytes(data, out_path)
    storage.delete_file(file_id)
    return success({"file_id": out_id, "output_url": f"/api/files/{out_id}",
                     "original_size": size, **info})


@router.post("/hue")
async def hue_route(file: UploadFile = File(...), shift: int = Form(default=0)):
    return await _color(file, hue_shift, shift)


@router.post("/temperature")
async def temp_route(file: UploadFile = File(...), amount: int = Form(default=0)):
    return await _color(file, temperature, amount)


@router.post("/tint")
async def tint_route(file: UploadFile = File(...), amount: int = Form(default=0)):
    return await _color(file, tint_fn, amount)


@router.post("/vibrance")
async def vibrance_route(file: UploadFile = File(...), amount: int = Form(default=0)):
    return await _color(file, vibrance, amount)


@router.post("/saturation")
async def saturation_route(file: UploadFile = File(...), amount: int = Form(default=0)):
    return await _color(file, adjust_saturation, amount)


@router.post("/sepia")
async def sepia_route(file: UploadFile = File(...), amount: int = Form(default=100)):
    return await _color(file, apply_sepia, amount)


@router.post("/grayscale")
async def gray_route(file: UploadFile = File(...)):
    return await _color(file, grayscale)


@router.post("/black-and-white")
async def bw_route(file: UploadFile = File(...)):
    return await _color(file, grayscale)


@router.post("/invert")
async def invert_route(file: UploadFile = File(...)):
    return await _color(file, invert)


@router.post("/negative")
async def negative_route(file: UploadFile = File(...)):
    return await _color(file, invert)


@router.post("/auto-color")
async def auto_color(file: UploadFile = File(...)):
    from PIL import ImageEnhance
    def auto_adjust(img):
        out = img.convert("RGB")
        out = ImageEnhance.Contrast(out).enhance(1.2)
        out = ImageEnhance.Color(out).enhance(1.15)
        import io
        buf = io.BytesIO()
        out.save(buf, format="JPEG", quality=92)
        return buf.getvalue(), {"auto_color": True}
    return await _color(file, auto_adjust)


@router.post("/auto-contrast")
async def auto_contrast(file: UploadFile = File(...)):
    from PIL import ImageOps, Image
    def auto_c(img):
        out = ImageOps.autocontrast(img.convert("RGB"))
        import io
        buf = io.BytesIO()
        out.save(buf, format="JPEG", quality=92)
        return buf.getvalue(), {"auto_contrast": True}
    return await _color(file, auto_c)


@router.post("/color-temperature-warm")
async def temp_warm(file: UploadFile = File(...)):
    return await _color(file, temperature, 50)


@router.post("/color-temperature-cool")
async def temp_cool(file: UploadFile = File(...)):
    return await _color(file, temperature, -50)


@router.post("/boost-saturation")
async def boost_sat(file: UploadFile = File(...)):
    return await _color(file, adjust_saturation, 50)


@router.post("/desaturate")
async def desat(file: UploadFile = File(...)):
    return await _color(file, adjust_saturation, -50)
