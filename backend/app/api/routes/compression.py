"""Compression routes — handles all compression tools."""

from fastapi import APIRouter, File, Form, UploadFile

from app.utils.files import validate_and_store, make_output_id
from app.utils.responses import success
from app.storage.local_storage import storage
from app.processors.validation import open_validated
from app.services.compression.engine import (
    compress,
    compress_gif,
    optimize_svg,
    smart_optimize,
)

router = APIRouter(prefix="/api/compression", tags=["compression"])


async def _process(file: UploadFile, quality: int, fmt: str, max_kb: int = None):
    file_id, path, size = await validate_and_store(file)
    img = open_validated(path)
    out_id = make_output_id()
    data, info = compress(img, quality=quality, output_format=fmt, max_size_kb=max_kb)
    ext = "jpg" if fmt in ("jpg", "jpeg") else fmt
    out_path = storage.output_path(out_id, f".{ext}")
    storage.save_bytes(data, out_path)
    storage.delete_file(file_id)
    return success({
        "file_id": out_id,
        "output_url": f"/api/files/{out_id}",
        "original_size": size,
        **info,
    })


@router.post("/compress")
async def compress_image(
    file: UploadFile = File(...),
    quality: int = Form(default=80),
    format: str = Form(default="jpg"),
    max_size_kb: int = Form(default=None),
):
    return await _process(file, quality, format, max_size_kb)


@router.post("/compress-webp")
async def compress_webp(
    file: UploadFile = File(...),
    quality: int = Form(default=80),
):
    return await _process(file, quality, "webp")


@router.post("/compress-png")
async def compress_png(
    file: UploadFile = File(...),
    quality: int = Form(default=80),
):
    return await _process(file, quality, "png")


@router.post("/compress-jpeg")
async def compress_jpeg(
    file: UploadFile = File(...),
    quality: int = Form(default=80),
):
    return await _process(file, quality, "jpg")


@router.post("/compress-gif")
async def compress_gif_route(
    file: UploadFile = File(...),
    quality: int = Form(default=70),
):
    """Compress a GIF — animation frames, durations and looping are preserved."""
    file_id, path, size = await validate_and_store(file)
    img = open_validated(path)
    out_id = make_output_id()
    data, info = compress_gif(img, quality=quality)
    out_path = storage.output_path(out_id, ".gif")
    storage.save_bytes(data, out_path)
    storage.delete_file(file_id)
    return success({
        "file_id": out_id,
        "output_url": f"/api/files/{out_id}",
        "original_size": size,
        **info,
    })


@router.post("/compress-avif")
async def compress_avif(
    file: UploadFile = File(...),
    quality: int = Form(default=80),
):
    return await _process(file, quality, "avif")


@router.post("/compress-tiff")
async def compress_tiff(
    file: UploadFile = File(...),
    quality: int = Form(default=80),
):
    return await _process(file, quality, "tiff")


@router.post("/compress-bmp")
async def compress_bmp(
    file: UploadFile = File(...),
    quality: int = Form(default=80),
):
    return await _process(file, quality, "bmp")


@router.post("/compress-heic")
async def compress_heic(
    file: UploadFile = File(...),
    quality: int = Form(default=80),
):
    return await _process(file, quality, "heic")


@router.post("/compress-target")
async def compress_target(
    file: UploadFile = File(...),
    max_size_kb: int = Form(default=500),
    format: str = Form(default="jpg"),
):
    return await _process(file, 80, format, max_kb=max_size_kb)


@router.post("/optimize-svg")
async def optimize_svg_route(
    file: UploadFile = File(...),
    precision: int = Form(default=2),
    remove_metadata: bool = Form(default=True),
):
    """Minify an SVG (strip editor junk/comments/metadata, trim number precision)."""
    file_id, path, size = await validate_and_store(file, allowed={".svg"})
    raw = path.read_bytes()
    out_id = make_output_id()
    try:
        data, info = optimize_svg(raw, precision=max(0, min(6, precision)),
                                  remove_metadata=remove_metadata)
    finally:
        storage.delete_file(file_id)
    out_path = storage.output_path(out_id, ".svg")
    storage.save_bytes(data, out_path)
    return success({
        "file_id": out_id,
        "output_url": f"/api/files/{out_id}",
        "original_size": size,
        **info,
    })


@router.post("/smart-optimize")
async def smart_optimize_route(
    file: UploadFile = File(...),
    max_size_kb: int = Form(default=None),
    quality: int = Form(default=80),
):
    """Auto-pick the best format + quality for the smallest clean result."""
    file_id, path, size = await validate_and_store(file)
    img = open_validated(path)
    out_id = make_output_id()
    data, info = smart_optimize(img, max_size_kb=max_size_kb, quality=quality)
    ext = info["format"]
    out_path = storage.output_path(out_id, f".{ext}")
    storage.save_bytes(data, out_path)
    storage.delete_file(file_id)
    return success({
        "file_id": out_id,
        "output_url": f"/api/files/{out_id}",
        "original_size": size,
        **info,
    })


@router.post("/compress-batch")
async def compress_batch(
    files: list[UploadFile] = File(...),
    quality: int = Form(default=80),
    format: str = Form(default="keep"),
):
    """Compress up to 50 files. format='keep' re-encodes each file in its own
    format; otherwise every output is converted to the requested format."""
    from fastapi.responses import JSONResponse

    results = []
    ok_count = 0
    for f in files[:50]:
        name = f.filename or "image"
        try:
            fmt = format if format != "keep" else _ext_of(name)
            if fmt == "svg":
                fid, path, size = await validate_and_store(f, allowed={".svg"})
                data, info = optimize_svg(path.read_bytes(), remove_metadata=True)
                storage.delete_file(fid)
                oid = make_output_id()
                storage.save_bytes(data, storage.output_path(oid, ".svg"))
                results.append({"name": name, "success": True, "file_id": oid,
                                "output_url": f"/api/files/{oid}",
                                "original_size": size, **info})
            else:
                r = await _process(f, quality, fmt)
                body = r["data"] if isinstance(r, dict) and "data" in r else None
                if body is not None:
                    body["name"] = name
                    body["success"] = True
                    results.append(body)
                else:
                    results.append({"name": name, "success": True})
            ok_count += 1
        except Exception as e:  # noqa: BLE001
            code = getattr(e, "code", "PROCESSING_FAILED")
            msg = getattr(e, "message", str(e))
            status = getattr(e, "status_code", 400)
            results.append({"name": name, "success": False,
                            "error_code": code, "error_message": msg,
                            "_status": status})
    payload = {
        "results": [{k: v for k, v in r.items() if not k.startswith("_")} for r in results],
        "total": len(files),
        "succeeded": ok_count,
        "failed": len(results) - ok_count,
    }
    return JSONResponse(status_code=200, content={"success": True, "data": payload, "error": None})


def _ext_of(name: str) -> str:
    from pathlib import Path as _P
    ext = _P(name or "").suffix.lower().lstrip(".")
    if ext == "jpeg":
        ext = "jpg"
    return ext or "jpg"
