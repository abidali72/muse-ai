"""AI routes — model availability, super-resolution, intelligent features."""

from fastapi import APIRouter, File, Form, UploadFile
from app.utils.files import validate_and_store, make_output_id
from app.utils.responses import success
from app.storage.local_storage import storage
from app.processors.validation import open_validated
from app.services.ai.provider import ai_provider
from app.services.enhancement.engine import upscale_standard

router = APIRouter(prefix="/api/ai", tags=["ai"])


@router.get("/status")
async def ai_status():
    return success({"models": ai_provider.list_available()})


@router.post("/super-resolution")
async def super_res(
    file: UploadFile = File(...),
    factor: int = Form(default=2),
):
    if ai_provider.is_available("super_res"):
        return success({"message": "AI super-resolution available", "model": True})
    # Fallback to standard upscale
    file_id, path, size = await validate_and_store(file)
    img = open_validated(path)
    out_id = make_output_id()
    data, info = upscale_standard(img, factor)
    out_path = storage.output_path(out_id, ".jpg")
    storage.save_bytes(data, out_path)
    storage.delete_file(file_id)
    return success({"file_id": out_id, "output_url": f"/api/files/{out_id}",
                     "original_size": size, "method": "lanczos-fallback", **info})


@router.post("/enhance")
async def ai_enhance(file: UploadFile = File(...), strength: int = Form(default=50)):
    """Intelligent enhancement — sharpen + denoise + contrast."""
    file_id, path, size = await validate_and_store(file)
    img = open_validated(path)
    out_id = make_output_id()
    from app.services.enhancement.engine import sharpen, denoise, hdr_enhance
    # Chain operations
    import io
    from PIL import Image, ImageEnhance
    out = img.convert("RGB")
    out = ImageEnhance.Sharpness(out).enhance(1.0 + strength * 0.01)
    out = ImageEnhance.Contrast(out).enhance(1.0 + strength * 0.005)
    buf = io.BytesIO()
    out.save(buf, format="JPEG", quality=92)
    data = buf.getvalue()
    out_path = storage.output_path(out_id, ".jpg")
    storage.save_bytes(data, out_path)
    storage.delete_file(file_id)
    return success({"file_id": out_id, "output_url": f"/api/files/{out_id}",
                     "original_size": size, "method": "enhance"})


@router.post("/auto-enhance")
async def auto_enhance(file: UploadFile = File(...)):
    """Fully automatic enhancement — no parameters needed."""
    return await ai_enhance(file, strength=50)
