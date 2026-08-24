"""Background routes - remove, blur, change, transparency, replacement, object removal."""

from fastapi import APIRouter, File, Form, UploadFile
from app.utils.files import validate_and_store, make_output_id
from app.utils.responses import success
from app.storage.local_storage import storage
from app.processors.validation import open_validated
from app.services.background.engine import (
    remove_background, auto_remove_bg, remove_bg_to_color,
    make_transparent, blur_background, change_background_color,
    replace_background, remove_object, magic_erase, image_cutout, extract_subject,
)

router = APIRouter(prefix="/api/background", tags=["background"])


async def _bg(file: UploadFile, fn, *args, **kwargs):
    file_id, path, size = await validate_and_store(file)
    img = open_validated(path)
    out_id = make_output_id()
    data, info = fn(img, *args, **kwargs)
    out_path = storage.output_path(out_id, ".png")
    storage.save_bytes(data, out_path)
    storage.delete_file(file_id)
    return success({"file_id": out_id, "output_url": f"/api/files/{out_id}",
                     "original_size": size, **info})


@router.post("/remove")
async def remove_bg(file: UploadFile = File(...)):
    return await _bg(file, auto_remove_bg)


@router.post("/remove-auto")
async def remove_auto(file: UploadFile = File(...)):
    return await _bg(file, auto_remove_bg)


@router.post("/remove-to-color")
async def remove_to_color(file: UploadFile = File(...),
                          color: str = Form(default="#ffffff")):
    return await _bg(file, remove_bg_to_color, color)


@router.post("/remove-to-white")
async def remove_white(file: UploadFile = File(...)):
    return await _bg(file, remove_bg_to_color, "#ffffff")


@router.post("/remove-to-transparent")
async def remove_transparent(file: UploadFile = File(...),
                             tolerance: int = Form(default=30)):
    return await _bg(file, make_transparent, tolerance)


@router.post("/blur")
async def blur_bg(file: UploadFile = File(...),
                  intensity: int = Form(default=25),
                  tolerance: int = Form(default=30)):
    return await _bg(file, blur_background, intensity, tolerance)


@router.post("/change")
async def change_bg(file: UploadFile = File(...),
                    color: str = Form(default="#ffffff"),
                    tolerance: int = Form(default=30)):
    return await _bg(file, change_background_color, color, tolerance)


@router.post("/change-color")
async def change_color(file: UploadFile = File(...),
                       color: str = Form(default="#ffffff"),
                       tolerance: int = Form(default=30)):
    return await _bg(file, change_background_color, color, tolerance)


@router.post("/replace")
async def replace_bg(file: UploadFile = File(...),
                     replacement: UploadFile = File(...),
                     tolerance: int = Form(default=30)):
    file_id, path, size = await validate_and_store(file)
    img = open_validated(path)
    repl_id, repl_path, _ = await validate_and_store(replacement)
    repl_img = open_validated(repl_path)
    out_id = make_output_id()
    data, info = replace_background(img, repl_img, tolerance)
    out_path = storage.output_path(out_id, ".png")
    storage.save_bytes(data, out_path)
    storage.delete_file(file_id)
    storage.delete_file(repl_id)
    return success({"file_id": out_id, "output_url": f"/api/files/{out_id}",
                     "original_size": size, **info})


@router.post("/remove-object")
async def remove_obj(file: UploadFile = File(...),
                     x: int = Form(default=0),
                     y: int = Form(default=0),
                     width: int = Form(default=0),
                     height: int = Form(default=0)):
    return await _bg(file, remove_object, x, y, width, height)


@router.post("/magic-erase")
async def magic_erase_route(file: UploadFile = File(...),
                            x: int = Form(default=0),
                            y: int = Form(default=0),
                            width: int = Form(default=0),
                            height: int = Form(default=0)):
    return await _bg(file, magic_erase, x, y, width, height)


@router.post("/cutout")
async def cutout(file: UploadFile = File(...),
                 tolerance: int = Form(default=30)):
    return await _bg(file, image_cutout, tolerance)


@router.post("/extract-subject")
async def extract(file: UploadFile = File(...),
                  tolerance: int = Form(default=30)):
    return await _bg(file, extract_subject, tolerance)


@router.post("/remove-to-black")
async def remove_black(file: UploadFile = File(...)):
    return await _bg(file, remove_bg_to_color, "#000000")


@router.post("/remove-to-blue")
async def remove_blue(file: UploadFile = File(...)):
    return await _bg(file, remove_bg_to_color, "#0077ff")


@router.post("/remove-to-green")
async def remove_green(file: UploadFile = File(...)):
    return await _bg(file, remove_bg_to_color, "#00ff00")


@router.post("/remove-to-pink")
async def remove_pink(file: UploadFile = File(...)):
    return await _bg(file, remove_bg_to_color, "#ff69b4")


@router.post("/remove-to-purple")
async def remove_purple(file: UploadFile = File(...)):
    return await _bg(file, remove_bg_to_color, "#7c5cff")


@router.post("/remove-to-cyan")
async def remove_cyan(file: UploadFile = File(...)):
    return await _bg(file, remove_bg_to_color, "#22d3ee")


@router.post("/remove-to-yellow")
async def remove_yellow(file: UploadFile = File(...)):
    return await _bg(file, remove_bg_to_color, "#ffff00")


@router.post("/remove-to-orange")
async def remove_orange(file: UploadFile = File(...)):
    return await _bg(file, remove_bg_to_color, "#ff8c00")


@router.post("/remove-to-gray")
async def remove_gray(file: UploadFile = File(...)):
    return await _bg(file, remove_bg_to_color, "#808080")


@router.post("/remove-to-lime")
async def remove_lime(file: UploadFile = File(...)):
    return await _bg(file, remove_bg_to_color, "#d4f34a")


@router.post("/remove-person")
async def remove_person(file: UploadFile = File(...)):
    return await _bg(file, auto_remove_bg)


@router.post("/remove-product")
async def remove_product(file: UploadFile = File(...)):
    return await _bg(file, auto_remove_bg)


@router.post("/remove-text")
async def remove_text_bg(file: UploadFile = File(...)):
    return await _bg(file, remove_bg_to_color, "#ffffff")


@router.post("/remove-color")
async def remove_color_route(file: UploadFile = File(...),
                             background_color: str = Form(default="#ffffff"),
                             tolerance: int = Form(default=30)):
    return await _bg(file, remove_background, method="color",
                     background_color=background_color, tolerance=tolerance)
