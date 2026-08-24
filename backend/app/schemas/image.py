from typing import Optional
from pydantic import BaseModel, Field


class CompressParams(BaseModel):
    quality: int = Field(default=80, ge=1, le=100)
    format: str = Field(default="jpg")
    max_size_kb: Optional[int] = None


class ResizeParams(BaseModel):
    width: Optional[int] = Field(default=None, ge=1, le=10000)
    height: Optional[int] = Field(default=None, ge=1, le=10000)
    fit: str = Field(default="contain")  # contain, cover, stretch, pad
    pad_color: str = Field(default="#ffffff")
    background_color: str = Field(default="#ffffff")


class CropParams(BaseModel):
    x: int = Field(default=0, ge=0)
    y: int = Field(default=0, ge=0)
    width: int = Field(default=100, ge=1)
    height: int = Field(default=100, ge=1)
    aspect_ratio: Optional[str] = None  # "1:1","4:3","16:9","3:2","9:16"


class ConvertParams(BaseModel):
    output_format: str = Field(default="png")
    quality: int = Field(default=85, ge=1, le=100)


class AdjustParams(BaseModel):
    brightness: float = Field(default=0, ge=-100, le=100)
    contrast: float = Field(default=0, ge=-100, le=100)
    saturation: float = Field(default=0, ge=-100, le=100)
    exposure: float = Field(default=0, ge=-100, le=100)
    highlights: float = Field(default=0, ge=-100, le=100)
    shadows: float = Field(default=0, ge=-100, le=100)
    temperature: float = Field(default=0, ge=-100, le=100)
    tint: float = Field(default=0, ge=-100, le=100)
    vignette: float = Field(default=0, ge=0, le=100)
    noise: float = Field(default=0, ge=0, le=100)
    blur: float = Field(default=0, ge=0, le=100)
    sharpen: float = Field(default=0, ge=0, le=100)
    gamma: float = Field(default=1.0, ge=0.1, le=3.0)
    clarity: float = Field(default=0, ge=-100, le=100)


class FilterParams(BaseModel):
    filter: str = Field(default="grayscale")
    # Sepia, duotone, etc.
    color1: Optional[str] = None
    color2: Optional[str] = None
    intensity: int = Field(default=100, ge=0, le=200)
    hue_shift: int = Field(default=0, ge=-180, le=180)


class WatermarkParams(BaseModel):
    text: str = Field(default="")
    image_file_id: Optional[str] = None
    position: str = Field(default="bottom-right")  # top-left, top-right, bottom-left, bottom-right, center, tile
    opacity: int = Field(default=50, ge=0, le=100)
    scale: int = Field(default=20, ge=5, le=100)
    color: str = Field(default="#ffffff")
    margin: int = Field(default=20, ge=0, le=200)
    rotation: int = Field(default=0, ge=-180, le=180)


class TextParams(BaseModel):
    text: str = Field(default="Sample Text")
    font_size: int = Field(default=48, ge=8, le=500)
    font_family: str = Field(default="Arial")
    color: str = Field(default="#ffffff")
    x: int = Field(default=50, ge=0)
    y: int = Field(default=50, ge=0)
    rotation: int = Field(default=0, ge=-360, le=360)
    bold: bool = False
    italic: bool = False
    shadow: bool = False
    background: Optional[str] = None
    bg_padding: int = Field(default=10, ge=0, le=100)


class ColorExtractParams(BaseModel):
    num_colors: int = Field(default=5, ge=2, le=20)
    mode: str = Field(default="rgb")  # rgb, hsl, hex


class ColorAdjustParams(BaseModel):
    hue: int = Field(default=0, ge=-180, le=180)
    temperature: int = Field(default=0, ge=-100, le=100)
    tint: int = Field(default=0, ge=-100, le=100)
    vibrance: int = Field(default=0, ge=-100, le=100)
    saturation: int = Field(default=0, ge=-100, le=100)
    sepia: int = Field(default=0, ge=0, le=100)
    grayscale: bool = False
    invert: bool = False


class BorderParams(BaseModel):
    width: int = Field(default=20, ge=0, le=500)
    color: str = Field(default="#ffffff")
    style: str = Field(default="solid")  # solid, dashed, gradient
    color2: Optional[str] = None
    radius: int = Field(default=0, ge=0, le=200)


class ShadowParams(BaseModel):
    color: str = Field(default="#00000080")
    blur: int = Field(default=10, ge=0, le=100)
    offset_x: int = Field(default=5, ge=-100, le=100)
    offset_y: int = Field(default=5, ge=-100, le=100)
    padding: int = Field(default=40, ge=0, le=200)


class RoundCornersParams(BaseModel):
    radius: int = Field(default=20, ge=0, le=500)
    background: str = Field(default="#ffffff")


class MemeParams(BaseModel):
    top_text: str = Field(default="")
    bottom_text: str = Field(default="")
    font_size: int = Field(default=36, ge=12, le=200)
    color: str = Field(default="#ffffff")
    outline: bool = True


class FocusParams(BaseModel):
    x: int = Field(default=50, ge=0, le=100)
    y: int = Field(default=50, ge=0, le=100)
    radius: int = Field(default=30, ge=5, le=100)
    blur_amount: int = Field(default=15, ge=1, le=50)


class TiltShiftParams(BaseModel):
    orientation: str = Field(default="horizontal")
    center: int = Field(default=50, ge=0, le=100)
    strength: int = Field(default=15, ge=1, le=50)
    feather: int = Field(default=30, ge=5, le=80)


class CollageParams(BaseModel):
    layout: str = Field(default("2x2") )


class BackgroundParams(BaseModel):
    method: str = Field(default="auto")  # auto, manual, color
    background_color: str = Field(default="#ffffff")
    tolerance: int = Field(default=30, ge=5, le=100)


class EnhanceParams(BaseModel):
    method: str = Field(default="standard")  # standard, denoise, upscale, super-res
    strength: int = Field(default=50, ge=1, le=100)
    upscale_factor: int = Field(default=2, ge=2, le=4)


class OcrParams(BaseModel):
    language: str = Field(default="eng")
    mode: str = Field(default="text")  # text, lines, words, chars, boxes
    preprocess: str = Field(default="auto")


class QrParams(BaseModel):
    data: str = Field(default="")
    error_correction: str = Field(default="M")
    box_size: int = Field(default=10, ge=2, le=50)
    border: int = Field(default=2, ge=0, le=10)
    fill_color: str = Field(default="#000000")
    back_color: str = Field(default="#ffffff")
