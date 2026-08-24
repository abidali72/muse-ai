"""Hand crop & straighten route — detect hands and crop/straighten the image."""

from fastapi import APIRouter, File, Form, UploadFile

from app.utils.files import validate_and_store, make_output_id
from app.utils.responses import success
from app.storage.local_storage import storage
from app.processors.validation import open_validated
from app.services.hand.engine import crop_and_straighten

router = APIRouter(prefix="/api/hand", tags=["hand"])


@router.post("/crop-straighten")
async def hand_crop_straighten(
    file: UploadFile = File(...),
    margin: float = Form(default=20),
    straighten: bool = Form(default=True),
):
    """Detect hand in image, crop around it, and optionally straighten."""
    file_id, path, size = await validate_and_store(file)
    img = open_validated(path)
    out_id = make_output_id()

    data, info = crop_and_straighten(img, margin=margin, straighten=straighten)

    out_path = storage.output_path(out_id, ".png")
    storage.save_bytes(data, out_path)
    storage.delete_file(file_id)

    return success({
        "file_id": out_id,
        "output_url": f"/api/files/{out_id}",
        "original_size": size,
        **info,
    })
