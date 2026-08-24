"""Enhancement routes - sharpen, denoise, HDR, upscale, face enhance, restoration."""

from fastapi import APIRouter, File, Form, UploadFile
from app.utils.files import validate_and_store, make_output_id
from app.utils.responses import success
from app.storage.local_storage import storage
from app.processors.validation import open_validated
from app.services.enhancement.engine import (
    sharpen, denoise, hdr_enhance, upscale_standard,
    enhance_image, upscale_2x, upscale_4x, upscale_8x,
    face_enhance, restore_photo, old_photo_enhance,
    sharpen_image, reduce_noise, fix_low_res, hdr_effect, ai_photo_enhance,
)

router = APIRouter(prefix="/api/enhancement", tags=["enhancement"])


async def _enhance(file: UploadFile, fn, *args, **kwargs):
    file_id, path, size = await validate_and_store(file)
    img = open_validated(path)
    out_id = make_output_id()
    data, info = fn(img, *args, **kwargs)
    ext = "jpg"
    out_path = storage.output_path(out_id, f".{ext}")
    storage.save_bytes(data, out_path)
    storage.delete_file(file_id)
    return success({"file_id": out_id, "output_url": f"/api/files/{out_id}",
                     "original_size": size, **info})


# ── Image Enhancer ────────────────────────────────────
@router.post("/enhance")
async def enhance_route(
    file: UploadFile = File(...),
    brightness: int = Form(default=0),
    contrast: int = Form(default=0),
    saturation: int = Form(default=0),
    sharpness: int = Form(default=0),
):
    return await _enhance(file, enhance_image, brightness, contrast, saturation, sharpness)


@router.post("/enhance-auto")
async def enhance_auto(file: UploadFile = File(...)):
    return await _enhance(file, ai_photo_enhance, 50)


# ── AI Image Upscaler ─────────────────────────────────
@router.post("/upscale")
async def upscale_route(file: UploadFile = File(...), factor: int = Form(default=2)):
    return await _enhance(file, upscale_standard, factor)


@router.post("/upscale-2x")
async def upscale_2x_route(file: UploadFile = File(...)):
    return await _enhance(file, upscale_2x)


@router.post("/upscale-3x")
async def upscale_3x_route(file: UploadFile = File(...)):
    return await _enhance(file, upscale_standard, 3)


@router.post("/upscale-4x")
async def upscale_4x_route(file: UploadFile = File(...)):
    return await _enhance(file, upscale_4x)


@router.post("/upscale-8x")
async def upscale_8x_route(file: UploadFile = File(...)):
    return await _enhance(file, upscale_8x)


# ── Super Resolution ──────────────────────────────────
@router.post("/super-resolution")
async def super_res(file: UploadFile = File(...), factor: int = Form(default=2)):
    return await _enhance(file, upscale_standard, factor)


# ── Sharpen ───────────────────────────────────────────
@router.post("/sharpen")
async def sharpen_route(file: UploadFile = File(...), strength: int = Form(default=50)):
    return await _enhance(file, sharpen, strength)


@router.post("/sharpen-mild")
async def sharpen_mild(file: UploadFile = File(...)):
    return await _enhance(file, sharpen, 25)


@router.post("/sharpen-strong")
async def sharpen_strong(file: UploadFile = File(...)):
    return await _enhance(file, sharpen, 80)


# ── Denoise ───────────────────────────────────────────
@router.post("/denoise")
async def denoise_route(file: UploadFile = File(...), strength: int = Form(default=50)):
    return await _enhance(file, denoise, strength)


@router.post("/denoise-mild")
async def denoise_mild(file: UploadFile = File(...)):
    return await _enhance(file, denoise, 25)


@router.post("/denoise-strong")
async def denoise_strong(file: UploadFile = File(...)):
    return await _enhance(file, denoise, 80)


# ── HDR ───────────────────────────────────────────────
@router.post("/hdr")
async def hdr_route(file: UploadFile = File(...), strength: int = Form(default=50)):
    return await _enhance(file, hdr_enhance, strength)


# ── Face Enhancer ─────────────────────────────────────
@router.post("/face-enhance")
async def face_enhance_route(file: UploadFile = File(...),
                             strength: int = Form(default=50)):
    return await _enhance(file, face_enhance, strength)


# ── Photo Restoration ─────────────────────────────────
@router.post("/restore")
async def restore_route(file: UploadFile = File(...),
                        strength: int = Form(default=50)):
    return await _enhance(file, restore_photo, strength)


# ── Old Photo Enhancer ────────────────────────────────
@router.post("/old-photo-enhance")
async def old_photo_route(file: UploadFile = File(...),
                          strength: int = Form(default=50),
                          colorize: bool = Form(default=True)):
    return await _enhance(file, old_photo_enhance, strength, colorize)


# ── Image Sharpening ──────────────────────────────────
@router.post("/sharpen-image")
async def sharpen_image_route(file: UploadFile = File(...),
                              strength: int = Form(default=50)):
    return await _enhance(file, sharpen_image, strength)


# ── Noise Reduction ───────────────────────────────────
@router.post("/reduce-noise")
async def reduce_noise_route(file: UploadFile = File(...),
                             strength: int = Form(default=50)):
    return await _enhance(file, reduce_noise, strength)


# ── Low Resolution Fixer ──────────────────────────────
@router.post("/fix-low-res")
async def fix_low_res_route(file: UploadFile = File(...),
                            scale: int = Form(default=4)):
    return await _enhance(file, fix_low_res, scale)


# ── HDR Effect ────────────────────────────────────────
@router.post("/hdr-effect")
async def hdr_effect_route(file: UploadFile = File(...),
                           strength: int = Form(default=50)):
    return await _enhance(file, hdr_effect, strength)


# ── AI Photo Enhancement ─────────────────────────────
@router.post("/ai-photo-enhance")
async def ai_photo_enhance_route(file: UploadFile = File(...),
                                  strength: int = Form(default=50)):
    return await _enhance(file, ai_photo_enhance, strength)
