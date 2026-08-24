"""Watermark routes."""

from fastapi import APIRouter, File, Form, UploadFile
from app.utils.files import validate_and_store, make_output_id
from app.utils.responses import success
from app.storage.local_storage import storage
from app.processors.validation import open_validated
from app.services.watermark.engine import add_text_watermark, add_image_watermark, remove_watermark

router = APIRouter(prefix="/api/watermark", tags=["watermark"])


@router.post("/text")
async def text_watermark(
    file: UploadFile = File(...),
    text: str = Form(...),
    position: str = Form(default="bottom-right"),
    opacity: int = Form(default=50),
    scale: int = Form(default=20),
    color: str = Form(default="#ffffff"),
    margin: int = Form(default=20),
    rotation: int = Form(default=0),
):
    file_id, path, size = await validate_and_store(file)
    img = open_validated(path)
    out_id = make_output_id()
    data, info = add_text_watermark(img, text, position, opacity, scale, color, margin, rotation)
    out_path = storage.output_path(out_id, ".jpg")
    storage.save_bytes(data, out_path)
    storage.delete_file(file_id)
    return success({"file_id": out_id, "output_url": f"/api/files/{out_id}",
                     "original_size": size, **info})


@router.post("/image")
async def image_watermark(
    file: UploadFile = File(...),
    watermark: UploadFile = File(...),
    position: str = Form(default="bottom-right"),
    opacity: int = Form(default=50),
    scale: int = Form(default=20),
    margin: int = Form(default=20),
):
    file_id, path, size = await validate_and_store(file)
    img = open_validated(path)
    wm_file_id, wm_path, _ = await validate_and_store(watermark)
    wm_img = open_validated(wm_path)
    out_id = make_output_id()
    data, info = add_image_watermark(img, wm_img, position, opacity, scale, margin)
    out_path = storage.output_path(out_id, ".jpg")
    storage.save_bytes(data, out_path)
    storage.delete_file(file_id)
    storage.delete_file(wm_file_id)
    return success({"file_id": out_id, "output_url": f"/api/files/{out_id}",
                     "original_size": size, **info})


@router.post("/text-top-left")
async def wm_tl(file: UploadFile = File(...), text: str = Form(...),
                opacity: int = Form(default=50)):
    file_id, path, size = await validate_and_store(file)
    img = open_validated(path)
    out_id = make_output_id()
    data, info = add_text_watermark(img, text, "top-left", opacity)
    out_path = storage.output_path(out_id, ".jpg")
    storage.save_bytes(data, out_path)
    storage.delete_file(file_id)
    return success({"file_id": out_id, "output_url": f"/api/files/{out_id}", **info})


@router.post("/text-top-right")
async def wm_tr(file: UploadFile = File(...), text: str = Form(...),
                opacity: int = Form(default=50)):
    file_id, path, size = await validate_and_store(file)
    img = open_validated(path)
    out_id = make_output_id()
    data, info = add_text_watermark(img, text, "top-right", opacity)
    out_path = storage.output_path(out_id, ".jpg")
    storage.save_bytes(data, out_path)
    storage.delete_file(file_id)
    return success({"file_id": out_id, "output_url": f"/api/files/{out_id}", **info})


@router.post("/text-center")
async def wm_center(file: UploadFile = File(...), text: str = Form(...),
                    opacity: int = Form(default=50)):
    file_id, path, size = await validate_and_store(file)
    img = open_validated(path)
    out_id = make_output_id()
    data, info = add_text_watermark(img, text, "center", opacity)
    out_path = storage.output_path(out_id, ".jpg")
    storage.save_bytes(data, out_path)
    storage.delete_file(file_id)
    return success({"file_id": out_id, "output_url": f"/api/files/{out_id}", **info})


@router.post("/text-tile")
async def wm_tile(file: UploadFile = File(...), text: str = Form(...),
                  opacity: int = Form(default=30)):
    file_id, path, size = await validate_and_store(file)
    img = open_validated(path)
    out_id = make_output_id()
    data, info = add_text_watermark(img, text, "tile", opacity)
    out_path = storage.output_path(out_id, ".jpg")
    storage.save_bytes(data, out_path)
    storage.delete_file(file_id)
    return success({"file_id": out_id, "output_url": f"/api/files/{out_id}", **info})


@router.post("/remove")
async def remove_wm(
    file: UploadFile = File(...),
    x: int = Form(default=0),
    y: int = Form(default=0),
    w: int = Form(default=0),
    h: int = Form(default=0),
):
    file_id, path, size = await validate_and_store(file)
    img = open_validated(path)
    out_id = make_output_id()
    data, info = remove_watermark(img, x, y, w, h)
    out_path = storage.output_path(out_id, ".jpg")
    storage.save_bytes(data, out_path)
    storage.delete_file(file_id)
    return success({"file_id": out_id, "output_url": f"/api/files/{out_id}",
                     "original_size": size, **info})


@router.post("/batch")
async def batch_watermark(
    files: list[UploadFile] = File(...),
    text: str = Form(...),
    position: str = Form(default="bottom-right"),
    opacity: int = Form(default=50),
):
    results = []
    for f in files[:50]:
        try:
            file_id, path, size = await validate_and_store(f)
            img = open_validated(path)
            out_id = make_output_id()
            data, info = add_text_watermark(img, text, position, opacity)
            out_path = storage.output_path(out_id, ".jpg")
            storage.save_bytes(data, out_path)
            storage.delete_file(file_id)
            results.append({"file_id": out_id, "success": True})
        except Exception as e:
            results.append({"success": False, "error": str(e)})
    return success({"results": results, "total": len(files)})
