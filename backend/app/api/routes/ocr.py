"""OCR / QR / Barcode routes."""

from fastapi import APIRouter, File, Form, UploadFile
from app.utils.files import validate_and_store, make_output_id
from app.utils.responses import success
from app.storage.local_storage import storage
from app.processors.validation import open_validated
from app.services.ocr.engine import ocr_extract, detect_qr, detect_barcode

router = APIRouter(prefix="/api/ocr", tags=["ocr"])


@router.post("/extract-text")
async def extract_text(
    file: UploadFile = File(...),
    language: str = Form(default="eng"),
    mode: str = Form(default="text"),
    preprocess: str = Form(default="auto"),
):
    file_id, path, size = await validate_and_store(file)
    img = open_validated(path)
    data, info = ocr_extract(img, language, mode, preprocess)
    storage.delete_file(file_id)
    return success({"original_size": size, **info})


@router.post("/ocr")
async def ocr_route(
    file: UploadFile = File(...),
    language: str = Form(default="eng"),
):
    return await extract_text(file, language=language, mode="text", preprocess="auto")


@router.post("/ocr-lines")
async def ocr_lines(file: UploadFile = File(...), language: str = Form(default="eng")):
    return await extract_text(file, language=language, mode="lines", preprocess="auto")


@router.post("/ocr-words")
async def ocr_words(file: UploadFile = File(...), language: str = Form(default="eng")):
    return await extract_text(file, language=language, mode="words", preprocess="auto")


@router.post("/ocr-boxes")
async def ocr_boxes(file: UploadFile = File(...), language: str = Form(default="eng")):
    return await extract_text(file, language=language, mode="boxes", preprocess="auto")


@router.post("/ocr-auto")
async def ocr_auto(file: UploadFile = File(...), language: str = Form(default="eng")):
    return await extract_text(file, language=language, mode="text", preprocess="auto")


@router.post("/ocr-preprocess")
async def ocr_preprocess(
    file: UploadFile = File(...),
    language: str = Form(default="eng"),
    preprocess: str = Form(default="binary"),
):
    return await extract_text(file, language=language, mode="text", preprocess=preprocess)


@router.post("/detect-qr")
async def qr_route(file: UploadFile = File(...)):
    file_id, path, size = await validate_and_store(file)
    img = open_validated(path)
    data, info = detect_qr(img)
    storage.delete_file(file_id)
    if info.get("detected"):
        out_id = make_output_id()
        out_path = storage.output_path(out_id, ".jpg")
        storage.save_bytes(data, out_path)
        return success({"original_size": size, **info, "file_id": out_id,
                         "output_url": f"/api/files/{out_id}"})
    return success({"original_size": size, **info})


@router.post("/detect-barcode")
async def barcode_route(file: UploadFile = File(...)):
    file_id, path, size = await validate_and_store(file)
    img = open_validated(path)
    _, info = detect_barcode(img)
    storage.delete_file(file_id)
    return success({"original_size": size, **info})


@router.post("/read-qr")
async def read_qr(file: UploadFile = File(...)):
    return await qr_route(file)


@router.post("/read-barcode")
async def read_barcode(file: UploadFile = File(...)):
    return await barcode_route(file)
