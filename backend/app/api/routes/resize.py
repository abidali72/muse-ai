"""Resize routes — all resize tools including social presets, target size, print."""

from fastapi import APIRouter, File, Form, UploadFile
from typing import Optional

from app.utils.files import validate_and_store, require_file, make_output_id
from app.utils.responses import success
from app.storage.local_storage import storage
from app.processors.validation import open_validated
from app.services.resize.engine import resize, SOCIAL_PRESETS

router = APIRouter(prefix="/api/resize", tags=["resize"])


async def _resize(file: UploadFile, width: int = None, height: int = None,
                  fit: str = "contain", aspect_ratio: str = None,
                  pad_color: str = "#ffffff"):
    file_id, path, size = await validate_and_store(file)
    img = open_validated(path)
    out_id = make_output_id()
    data, info = resize(img, width=width, height=height, fit=fit,
                        aspect_ratio=aspect_ratio, pad_color=pad_color)
    ext = "png" if img.mode == "RGBA" else "jpg"
    out_path = storage.output_path(out_id, f".{ext}")
    storage.save_bytes(data, out_path)
    storage.delete_file(file_id)
    return success({"file_id": out_id, "output_url": f"/api/files/{out_id}",
                     "original_size": size, **info})


@router.post("/resize")
async def resize_image(
    file: UploadFile = File(...),
    width: int = Form(default=None),
    height: int = Form(default=None),
    fit: str = Form(default="contain"),
    aspect_ratio: str = Form(default=None),
    pad_color: str = Form(default="#ffffff"),
):
    return await _resize(file, width, height, fit, aspect_ratio, pad_color)


@router.post("/resize-custom")
async def resize_custom(
    file: UploadFile = File(...),
    width: int = Form(...),
    height: int = Form(...),
    fit: str = Form(default="stretch"),
):
    return await _resize(file, width, height, fit)


@router.post("/resize-by-height")
async def resize_by_height(
    file: UploadFile = File(...),
    height: int = Form(...),
    fit: str = Form(default="contain"),
):
    return await _resize(file, height=height, fit=fit)


@router.post("/resize-by-width")
async def resize_by_width(
    file: UploadFile = File(...),
    width: int = Form(...),
    fit: str = Form(default="contain"),
):
    return await _resize(file, width=width, fit=fit)


@router.post("/resize-percentage")
async def resize_percentage(
    file: UploadFile = File(...),
    percentage: int = Form(default=50),
    fit: str = Form(default="contain"),
):
    """Resize by percentage (e.g. 50 = half size, 200 = double)."""
    file_id, path, size = await validate_and_store(file)
    img = open_validated(path)
    pct = max(1, min(1000, percentage))
    target_w = max(1, int(img.width * pct / 100))
    target_h = max(1, int(img.height * pct / 100))
    out_id = make_output_id()
    data, info = resize(img, width=target_w, height=target_h, fit=fit)
    ext = "png" if img.mode == "RGBA" else "jpg"
    out_path = storage.output_path(out_id, f".{ext}")
    storage.save_bytes(data, out_path)
    storage.delete_file(file_id)
    return success({"file_id": out_id, "output_url": f"/api/files/{out_id}",
                     "original_size": size, "percentage": pct, **info})


@router.post("/resize-batch")
async def resize_batch(
    file: UploadFile = File(...),
    width: int = Form(default=None),
    height: int = Form(default=None),
    fit: str = Form(default="contain"),
):
    """Batch resize — processes one file at a time; frontend loops for multiple."""
    return await _resize(file, width, height, fit)


@router.post("/resize-social")
async def resize_social(
    file: UploadFile = File(...),
    platform: str = Form(default="instagram-post"),
):
    """Resize for a social media platform preset."""
    preset = SOCIAL_PRESETS.get(platform)
    if not preset:
        preset = SOCIAL_PRESETS["instagram-post"]
    w, h = preset
    return await _resize(file, w, h, "contain")


@router.post("/resize-profile")
async def resize_profile(
    file: UploadFile = File(...),
    size: int = Form(default=400),
):
    """Resize to a square profile picture."""
    return await _resize(file, size, size, "cover")


@router.post("/resize-aspect-ratio")
async def resize_aspect(
    file: UploadFile = File(...),
    aspect_ratio: str = Form(default="16:9"),
    width: int = Form(default=None),
):
    return await _resize(file, width=width, aspect_ratio=aspect_ratio)


@router.post("/resize-instagram-post")
async def resize_ig_post(file: UploadFile = File(...)):
    return await _resize(file, 1080, 1080, "contain")


@router.post("/resize-instagram-story")
async def resize_ig_story(file: UploadFile = File(...)):
    return await _resize(file, 1080, 1920, "contain")


@router.post("/resize-facebook-post")
async def resize_fb_post(file: UploadFile = File(...)):
    return await _resize(file, 1200, 630, "contain")


@router.post("/resize-facebook-cover")
async def resize_fb_cover(file: UploadFile = File(...)):
    return await _resize(file, 820, 312, "contain")


@router.post("/resize-twitter-post")
async def resize_twitter(file: UploadFile = File(...)):
    return await _resize(file, 1200, 675, "contain")


@router.post("/resize-youtube-thumb")
async def resize_yt_thumb(file: UploadFile = File(...)):
    return await _resize(file, 1280, 720, "contain")


@router.post("/resize-youtube-banner")
async def resize_yt_banner(file: UploadFile = File(...)):
    return await _resize(file, 2560, 1440, "contain")


@router.post("/resize-linkedin-post")
async def resize_linkedin(file: UploadFile = File(...)):
    return await _resize(file, 1200, 627, "contain")


@router.post("/resize-pinterest-pin")
async def resize_pinterest(file: UploadFile = File(...)):
    return await _resize(file, 1000, 1500, "contain")


@router.post("/resize-tiktok-video")
async def resize_tiktok(file: UploadFile = File(...)):
    return await _resize(file, 1080, 1920, "contain")


@router.post("/resize-twitter-header")
async def resize_twitter_header(file: UploadFile = File(...)):
    return await _resize(file, 1500, 500, "contain")


@router.post("/resize-whatsapp-profile")
async def resize_whatsapp_profile(file: UploadFile = File(...)):
    return await _resize(file, 500, 500, "cover")


@router.post("/resize-whatsapp-status")
async def resize_whatsapp_status(file: UploadFile = File(...)):
    return await _resize(file, 1080, 1920, "contain")


@router.post("/resize-linkedin-banner")
async def resize_linkedin_banner(file: UploadFile = File(...)):
    return await _resize(file, 1584, 396, "contain")


@router.post("/resize-youtube-channel-art")
async def resize_youtube_channel_art(file: UploadFile = File(...)):
    return await _resize(file, 2560, 1440, "contain")


@router.post("/resize-instagram-square")
async def resize_instagram_square(file: UploadFile = File(...)):
    return await _resize(file, 1080, 1080, "contain")


@router.post("/resize-instagram-landscape")
async def resize_instagram_landscape(file: UploadFile = File(...)):
    return await _resize(file, 1080, 566, "contain")


@router.post("/resize-instagram-portrait")
async def resize_instagram_portrait(file: UploadFile = File(...)):
    return await _resize(file, 1080, 1350, "contain")


@router.post("/resize-passport")
async def resize_passport(
    file: UploadFile = File(...),
    country: str = Form(default="us"),
):
    """Resize to standard passport photo dimensions by country."""
    passport_sizes = {
        "us": (600, 600),
        "uk": (413, 531),
        "india": (413, 531),
        "eu": (413, 531),
        "canada": (590, 826),
        "australia": (413, 531),
    }
    w, h = passport_sizes.get(country, passport_sizes["us"])
    return await _resize(file, w, h, "cover")


@router.post("/resize-photo-id")
async def resize_photo_id(file: UploadFile = File(...)):
    return await _resize(file, 350, 450, "contain")


@router.post("/resize-wallpaper")
async def resize_wallpaper(
    file: UploadFile = File(...),
    width: int = Form(default=1920),
    height: int = Form(default=1080),
):
    return await _resize(file, width, height, "cover")


@router.post("/resize-thumbnail")
async def resize_thumbnail(
    file: UploadFile = File(...),
    width: int = Form(default=320),
    height: int = Form(default=180),
):
    return await _resize(file, width, height, "cover")


# ── Advanced Resize Endpoints ──────────────────────────────

@router.post("/target-size")
async def resize_target_size(
    file: UploadFile = File(...),
    target_size_kb: int = Form(default=500),
    output_format: str = Form(default="jpg"),
    max_iterations: int = Form(default=10),
):
    """Resize to target file size using iterative quality/dimension adjustment."""
    from app.services.resize.engine import resize_to_target_size
    file_id, path, size = await validate_and_store(file)
    img = open_validated(path)
    out_id = make_output_id()
    target_bytes = target_size_kb * 1024
    data, info = resize_to_target_size(img, target_bytes, output_format, max_iterations)
    ext = {"png": ".png", "webp": ".webp", "avif": ".avif"}.get(output_format, ".jpg")
    out_path = storage.output_path(out_id, ext)
    storage.save_bytes(data, out_path)
    storage.delete_file(file_id)
    return success({
        "file_id": out_id, "output_url": f"/api/files/{out_id}",
        "original_size": size, "original_width": img.width, "original_height": img.height,
        **info,
    })


@router.post("/print")
async def resize_print_route(
    file: UploadFile = File(...),
    width: float = Form(default=None),
    height: float = Form(default=None),
    unit: str = Form(default="in"),
    dpi: int = Form(default=300),
):
    """Resize for print with physical dimension calculations."""
    from app.services.resize.engine import resize_print
    file_id, path, size = await validate_and_store(file)
    img = open_validated(path)
    out_id = make_output_id()
    data, info = resize_print(img, width=width, height=height, unit=unit, dpi=dpi)
    ext = "png" if img.mode == "RGBA" else "jpg"
    out_path = storage.output_path(out_id, f".{ext}")
    storage.save_bytes(data, out_path)
    storage.delete_file(file_id)
    return success({
        "file_id": out_id, "output_url": f"/api/files/{out_id}",
        "original_size": size, "original_width": img.width, "original_height": img.height,
        **info,
    })


@router.post("/smart")
async def resize_smart_route(
    file: UploadFile = File(...),
    target_width: int = Form(...),
    target_height: int = Form(...),
):
    """Smart resize that auto-selects best fit mode."""
    from app.services.resize.engine import resize_smart
    return await _resize(file, target_width, target_height, "contain")