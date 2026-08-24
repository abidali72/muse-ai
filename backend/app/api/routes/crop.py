"""Crop routes — all crop tools including advanced crop operations."""

from fastapi import APIRouter, File, Form, UploadFile
from typing import Optional

from app.utils.files import validate_and_store, make_output_id
from app.utils.responses import success
from app.storage.local_storage import storage
from app.processors.validation import open_validated
from app.services.crop.engine import (
    crop, crop_free, crop_center, crop_ratio, crop_face, crop_social, crop_passport,
    crop_rotate, crop_flip, crop_shape, crop_unified,
)

router = APIRouter(prefix="/api/crop", tags=["crop"])


async def _crop(file: UploadFile, fn, *args, **kwargs):
    file_id, path, size = await validate_and_store(file)
    img = open_validated(path)
    out_id = make_output_id()
    data, info = fn(img, *args, **kwargs)
    ext = "png" if img.mode == "RGBA" else "jpg"
    out_path = storage.output_path(out_id, f".{ext}")
    storage.save_bytes(data, out_path)
    storage.delete_file(file_id)
    return success({"file_id": out_id, "output_url": f"/api/files/{out_id}",
                     "original_size": size, **info})


@router.post("/crop")
async def crop_image(
    file: UploadFile = File(...),
    x: int = Form(default=0),
    y: int = Form(default=0),
    width: int = Form(default=100),
    height: int = Form(default=100),
    aspect_ratio: str = Form(default=None),
):
    return await _crop(file, crop, x=x, y=y, width=width, height=height, aspect_ratio=aspect_ratio)


@router.post("/crop-free")
async def crop_free_route(
    file: UploadFile = File(...),
    x: int = Form(...),
    y: int = Form(...),
    width: int = Form(...),
    height: int = Form(...),
):
    return await _crop(file, crop_free, x=x, y=y, w=width, h=height)


@router.post("/crop-center")
async def crop_center_route(
    file: UploadFile = File(...),
    size: int = Form(default=200),
):
    return await _crop(file, crop_center, size=size)


@router.post("/crop-ratio")
async def crop_ratio_route(
    file: UploadFile = File(...),
    aspect: str = Form(default="1:1"),
    width: int = Form(default=None),
    height: int = Form(default=None),
):
    return await _crop(file, crop_ratio, aspect=aspect, width=width, height=height)


@router.post("/crop-1-1")
async def crop_1_1(file: UploadFile = File(...)):
    return await _crop(file, crop_ratio, aspect="1:1")


@router.post("/crop-4-3")
async def crop_4_3(file: UploadFile = File(...)):
    return await _crop(file, crop_ratio, aspect="4:3")


@router.post("/crop-16-9")
async def crop_16_9(file: UploadFile = File(...)):
    return await _crop(file, crop_ratio, aspect="16:9")


@router.post("/crop-3-2")
async def crop_3_2(file: UploadFile = File(...)):
    return await _crop(file, crop_ratio, aspect="3:2")


@router.post("/crop-9-16")
async def crop_9_16(file: UploadFile = File(...)):
    return await _crop(file, crop_ratio, aspect="9:16")


@router.post("/crop-circle")
async def crop_circle(
    file: UploadFile = File(...),
    size: int = Form(default=300),
):
    """Crop to circular mask, saved as PNG with transparency preserved."""
    from PIL import Image, ImageDraw
    file_id, path, size_val = await validate_and_store(file)
    img = open_validated(path)
    out_id = make_output_id()
    img = img.convert("RGBA")

    # Use requested size as the diameter, centered
    s = min(size, img.width, img.height)
    cx, cy = img.width // 2, img.height // 2

    mask = Image.new("L", img.size, 0)
    draw = ImageDraw.Draw(mask)
    draw.ellipse([cx - s // 2, cy - s // 2, cx + s // 2, cy + s // 2], fill=255)

    out = Image.new("RGBA", img.size, (0, 0, 0, 0))
    out.paste(img, mask=mask)

    # Crop to the circle bounding box
    bbox = mask.getbbox()
    if bbox:
        out = out.crop(bbox)

    import io
    buf = io.BytesIO()
    out.save(buf, format="PNG")
    data = buf.getvalue()
    out_path = storage.output_path(out_id, ".png")
    storage.save_bytes(data, out_path)
    storage.delete_file(file_id)
    return success({"file_id": out_id, "output_url": f"/api/files/{out_id}",
                     "original_size": size_val, "shape": "circle", "size": s})


@router.post("/crop-face")
async def crop_face_route(
    file: UploadFile = File(...),
    margin: float = Form(default=20),
):
    """Smart face-focused crop with configurable margin."""
    return await _crop(file, crop_face, margin=margin)


@router.post("/crop-social")
async def crop_social_route(
    file: UploadFile = File(...),
    platform: str = Form(default="instagram-post"),
):
    """Crop image to social media platform aspect ratio."""
    return await _crop(file, crop_social, platform=platform)


@router.post("/crop-passport")
async def crop_passport_route(
    file: UploadFile = File(...),
    country: str = Form(default="us"),
):
    """Crop image to passport photo aspect ratio for the given country."""
    return await _crop(file, crop_passport, country=country)


# ── Advanced Crop Endpoints ────────────────────────────────

@router.post("/unified")
async def crop_unified_route(
    file: UploadFile = File(...),
    x: int = Form(default=0),
    y: int = Form(default=0),
    width: int = Form(default=None),
    height: int = Form(default=None),
    rotation: float = Form(default=0),
    flip_h: bool = Form(default=False),
    flip_v: bool = Form(default=False),
    shape: str = Form(default="rectangle"),
    aspect_ratio: str = Form(default=None),
    border_radius: int = Form(default=0),
    quality: int = Form(default=90),
    output_format: str = Form(default="jpg"),
):
    """Unified crop endpoint handling all crop operations."""
    return await _crop(file, crop_unified, x=x, y=y, width=width, height=height,
                       rotation=rotation, flip_h=flip_h, flip_v=flip_v, shape=shape,
                       aspect_ratio=aspect_ratio, border_radius=border_radius,
                       quality=quality, output_format=output_format)


@router.post("/shape")
async def crop_shape_route(
    file: UploadFile = File(...),
    x: int = Form(default=0),
    y: int = Form(default=0),
    width: int = Form(default=200),
    height: int = Form(default=200),
    shape: str = Form(default="circle"),
    border_radius: int = Form(default=0),
    bg_color: str = Form(default="#ffffff"),
):
    """Crop with a shape mask (circle, ellipse, triangle, hexagon, star, heart, rounded rectangle)."""
    return await _crop(file, crop_shape, x=x, y=y, width=width, height=height,
                       shape=shape, border_radius=border_radius, bg_color=bg_color)


@router.post("/rotate")
async def crop_rotate_route(
    file: UploadFile = File(...),
    x: int = Form(default=0),
    y: int = Form(default=0),
    width: int = Form(default=200),
    height: int = Form(default=200),
    angle: float = Form(default=0),
):
    """Crop then rotate by angle degrees."""
    return await _crop(file, crop_rotate, x=x, y=y, width=width, height=height, angle=angle)


@router.post("/flip")
async def crop_flip_route(
    file: UploadFile = File(...),
    x: int = Form(default=0),
    y: int = Form(default=0),
    width: int = Form(default=200),
    height: int = Form(default=200),
    flip_h: bool = Form(default=False),
    flip_v: bool = Form(default=False),
):
    """Crop then flip horizontally and/or vertically."""
    return await _crop(file, crop_flip, x=x, y=y, width=width, height=height,
                       flip_h=flip_h, flip_v=flip_v)


@router.post("/smart")
async def crop_smart_route(
    file: UploadFile = File(...),
    target_width: int = Form(...),
    target_height: int = Form(...),
    mode: str = Form(default="saliency"),
):
    """Smart content-aware crop using saliency or face detection."""
    from app.services.smart.engine import smart_crop
    return await _crop(file, smart_crop, target_w=target_width, target_h=target_height, mode=mode)


@router.post("/face-detect")
async def face_detect_route(
    file: UploadFile = File(...),
):
    """Detect faces and return bounding boxes."""
    from app.services.smart.engine import detect_faces
    file_id, path, size = await validate_and_store(file)
    img = open_validated(path)
    faces = detect_faces(img)
    storage.delete_file(file_id)
    return success({
        "faces": faces,
        "count": len(faces),
        "image_width": img.width,
        "image_height": img.height,
    })
