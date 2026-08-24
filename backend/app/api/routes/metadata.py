"""Metadata routes — EXIF, DPI, info."""

from fastapi import APIRouter, File, Form, UploadFile
from app.utils.files import validate_and_store, make_output_id
from app.utils.responses import success
from app.storage.local_storage import storage
from app.processors.validation import open_validated
from app.services.metadata.engine import read_exif, strip_exif, get_info, set_dpi

router = APIRouter(prefix="/api/metadata", tags=["metadata"])


def _flatten(data: dict, parent: str = "") -> dict:
    out = {}
    for k, v in data.items():
        key = f"{parent}{k}" if not parent else f"{parent}.{k}"
        if isinstance(v, dict):
            out.update(_flatten(v, key))
        else:
            out[key] = v
    return out


@router.post("/info")
async def info_route(file: UploadFile = File(...)):
    file_id, path, size = await validate_and_store(file)
    img = open_validated(path)
    info = get_info(img)
    storage.delete_file(file_id)
    flat = _flatten(info)
    return success({"original_size": size, **flat})


@router.post("/read-exif")
async def exif_route(file: UploadFile = File(...)):
    file_id, path, size = await validate_and_store(file)
    img = open_validated(path)
    exif_data, _ = read_exif(img)
    storage.delete_file(file_id)
    flat = _flatten(exif_data)
    return success({"original_size": size, **flat})


@router.post("/strip-exif")
async def strip_route(file: UploadFile = File(...)):
    file_id, path, size = await validate_and_store(file)
    img = open_validated(path)
    out_id = make_output_id()
    data, info = strip_exif(img)
    ext = "png" if img.mode == "RGBA" else "jpg"
    out_path = storage.output_path(out_id, f".{ext}")
    storage.save_bytes(data, out_path)
    storage.delete_file(file_id)
    return success({"file_id": out_id, "output_url": f"/api/files/{out_id}",
                     "original_size": size, **info})


@router.post("/remove-exif")
async def remove_exif(file: UploadFile = File(...)):
    file_id, path, size = await validate_and_store(file)
    img = open_validated(path)
    out_id = make_output_id()
    data, info = strip_exif(img)
    ext = "png" if img.mode == "RGBA" else "jpg"
    out_path = storage.output_path(out_id, f".{ext}")
    storage.save_bytes(data, out_path)
    storage.delete_file(file_id)
    return success({"file_id": out_id, "output_url": f"/api/files/{out_id}",
                     "original_size": size, **info})


@router.post("/set-dpi")
async def dpi_route(file: UploadFile = File(...), dpi: int = Form(default=300)):
    file_id, path, size = await validate_and_store(file)
    img = open_validated(path)
    out_id = make_output_id()
    data, info = set_dpi(img, dpi)
    ext = "png" if img.mode == "RGBA" else "jpg"
    out_path = storage.output_path(out_id, f".{ext}")
    storage.save_bytes(data, out_path)
    storage.delete_file(file_id)
    return success({"file_id": out_id, "output_url": f"/api/files/{out_id}",
                     "original_size": size, **info})


@router.post("/change-dpi")
async def change_dpi(file: UploadFile = File(...), dpi: int = Form(default=300)):
    return await dpi_route(file, dpi)

