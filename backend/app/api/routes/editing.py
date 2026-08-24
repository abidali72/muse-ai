"""Editing routes — adjustments, filters, borders, shadows, meme, text, focus, tilt-shift."""

from fastapi import APIRouter, File, Form, UploadFile
from app.utils.files import validate_and_store, make_output_id
from app.utils.responses import success
from app.storage.local_storage import storage
from app.processors.validation import open_validated
from app.services.editing.engine import (
    adjust, apply_filter, add_border, add_shadow, round_corners,
    make_meme, add_text, focus, tilt_shift,
    pixelate, rotate, flip, perspective, overlay, annotate,
)

router = APIRouter(prefix="/api/editing", tags=["editing"])


async def _edit(file: UploadFile, fn, *args, **kwargs):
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


@router.post("/adjust")
async def adjust_image(
    file: UploadFile = File(...),
    brightness: float = Form(default=0), contrast: float = Form(default=0),
    saturation: float = Form(default=0), exposure: float = Form(default=0),
    highlights: float = Form(default=0), shadows: float = Form(default=0),
    temperature: float = Form(default=0), tint: float = Form(default=0),
    vignette: float = Form(default=0), noise: float = Form(default=0),
    blur: float = Form(default=0), sharpen: float = Form(default=0),
    gamma: float = Form(default=1.0), clarity: float = Form(default=0),
):
    params = dict(brightness=brightness, contrast=contrast, saturation=saturation,
                  exposure=exposure, highlights=highlights, shadows=shadows,
                  temperature=temperature, tint=tint, vignette=vignette,
                  noise=noise, blur=blur, sharpen=sharpen, gamma=gamma, clarity=clarity)
    return await _edit(file, adjust, params)


@router.post("/filter")
async def filter_image(
    file: UploadFile = File(...),
    filter_name: str = Form(default="grayscale"),
    intensity: int = Form(default=100),
    color1: str = Form(default=None), color2: str = Form(default=None),
):
    return await _edit(file, apply_filter, filter_name, {"intensity": intensity, "color1": color1, "color2": color2})


FILTERS = ["grayscale","sepia","negative","vintage","dramatic","warm","cool",
           "high-contrast","emboss","sketch","blur","sharpen","edge-detect",
           "posterize","solarize","duotone","fade","cinema"]

for _f in FILTERS:
    @router.post(f"/filter-{_f}")
    async def _fr(file: UploadFile = File(...), filt: str = Form(default=_f)):
        return await _edit(file, apply_filter, filt, {})


@router.post("/border")
async def border_route(file: UploadFile = File(...), width: int = Form(default=20),
                       color: str = Form(default="#ffffff"), style: str = Form(default="solid")):
    return await _edit(file, add_border, width, color, style)


@router.post("/shadow")
async def shadow_route(file: UploadFile = File(...), color: str = Form(default="#00000080"),
                       blur: int = Form(default=10), offset_x: int = Form(default=5),
                       offset_y: int = Form(default=5), padding: int = Form(default=40)):
    return await _edit(file, add_shadow, color=color, blur=blur,
                       offset_x=offset_x, offset_y=offset_y, padding=padding)


@router.post("/shadow-drop")
async def shadow_drop(file: UploadFile = File(...), blur: int = Form(default=15)):
    return await _edit(file, add_shadow, blur=blur)


@router.post("/shadow-glow")
async def shadow_glow(file: UploadFile = File(...), blur: int = Form(default=20)):
    return await _edit(file, add_shadow, blur=blur, offset_x=0, offset_y=0,
                       padding=30, color="#7c5cff80")


@router.post("/round-corners")
async def round_corners_route(file: UploadFile = File(...), radius: int = Form(default=20),
                              background: str = Form(default="#ffffff")):
    return await _edit(file, round_corners, radius, background)


@router.post("/round-corners-circle")
async def round_circle(file: UploadFile = File(...)):
    return await _edit(file, round_corners, 9999, "#ffffff")


@router.post("/meme")
async def meme_route(file: UploadFile = File(...), top_text: str = Form(default=""),
                     bottom_text: str = Form(default=""), font_size: int = Form(default=36),
                     color: str = Form(default="#ffffff"), outline: bool = Form(default=True)):
    return await _edit(file, make_meme, top_text=top_text, bottom_text=bottom_text,
                       font_size=font_size, color=color, outline=outline)


@router.post("/text")
async def text_route(file: UploadFile = File(...), text: str = Form(default="Sample Text"),
                     font_size: int = Form(default=48), color: str = Form(default="#ffffff"),
                     x: int = Form(default=50), y: int = Form(default=50),
                     rotation: int = Form(default=0), shadow: bool = Form(default=False),
                     background: str = Form(default=None)):
    return await _edit(file, add_text, text=text, font_size=font_size, color=color,
                       x=x, y=y, rotation=rotation, shadow=shadow, background=background)


@router.post("/focus")
async def focus_route(file: UploadFile = File(...), x: int = Form(default=50),
                      y: int = Form(default=50), radius: int = Form(default=30),
                      blur_amount: int = Form(default=15)):
    return await _edit(file, focus, x=x, y=y, radius=radius, blur_amount=blur_amount)


@router.post("/tilt-shift")
async def tilt_shift_route(file: UploadFile = File(...), orientation: str = Form(default="horizontal"),
                           center: int = Form(default=50), strength: int = Form(default=15),
                           feather: int = Form(default=30)):
    return await _edit(file, tilt_shift, orientation=orientation, center=center,
                       strength=strength, feather=feather)


@router.post("/collage")
async def collage_route(file: UploadFile = File(...), layout: str = Form(default="2x2")):
    """Simple grid collage — duplicates into a grid layout."""
    file_id, path, size = await validate_and_store(file)
    img = open_validated(path)
    out_id = make_output_id()
    from PIL import Image
    import io
    base = img.convert("RGB")
    if layout == "2x2":
        w, h = base.size
        canvas = Image.new("RGB", (w * 2, h * 2))
        for r in range(2):
            for c in range(2):
                canvas.paste(base, (c * w, r * h))
    else:
        canvas = base
    buf = io.BytesIO()
    canvas.save(buf, format="JPEG", quality=90)
    data = buf.getvalue()
    out_path = storage.output_path(out_id, ".jpg")
    storage.save_bytes(data, out_path)
    storage.delete_file(file_id)
    return success({"file_id": out_id, "output_url": f"/api/files/{out_id}",
                     "original_size": size, "layout": layout})


@router.post("/pixelate")
async def pixelate_route(file: UploadFile = File(...), pixel_size: int = Form(default=10)):
    return await _edit(file, pixelate, pixel_size=pixel_size)


@router.post("/rotate")
async def rotate_route(file: UploadFile = File(...), angle: float = Form(default=90)):
    return await _edit(file, rotate, angle=angle)


@router.post("/flip")
async def flip_route(file: UploadFile = File(...), direction: str = Form(default="horizontal")):
    return await _edit(file, flip, direction=direction)


@router.post("/perspective")
async def perspective_route(file: UploadFile = File(...), strength: int = Form(default=30)):
    return await _edit(file, perspective, strength=strength)


@router.post("/overlay")
async def overlay_route(file: UploadFile = File(...), opacity: int = Form(default=50),
                        position: str = Form(default="center")):
    file_id, path, size = await validate_and_store(file)
    img = open_validated(path)
    out_id = make_output_id()
    data, info = overlay(img, overlay_img=img, opacity=opacity, position=position)
    ext = "jpg"
    out_path = storage.output_path(out_id, f".{ext}")
    storage.save_bytes(data, out_path)
    storage.delete_file(file_id)
    return success({"file_id": out_id, "output_url": f"/api/files/{out_id}",
                     "original_size": size, **info})


@router.post("/watermark")
async def watermark_route(file: UploadFile = File(...), text: str = Form(default=""),
                          opacity: int = Form(default=50), position: str = Form(default="bottom-right")):
    from app.services.watermark.engine import add_text_watermark
    return await _edit(file, add_text_watermark, text=text, opacity=opacity, position=position)


@router.post("/annotate")
async def annotate_route(file: UploadFile = File(...), text: str = Form(default=""),
                         color: str = Form(default="#ff0000"), size: int = Form(default=5),
                         tool: str = Form(default="pen")):
    return await _edit(file, annotate, text=text, color=color, size=size, tool=tool)


@router.post("/draw")
async def draw_route(file: UploadFile = File(...), color: str = Form(default="#000000"),
                     size: int = Form(default=5), tool: str = Form(default="pen")):
    return await _edit(file, annotate, text="", color=color, size=size, tool=tool)

