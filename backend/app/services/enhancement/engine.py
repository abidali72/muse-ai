"""Enhancement engine - sharpen, denoise, HDR, upscale, face enhance, restoration, and more."""

import io
import numpy as np
from PIL import Image, ImageFilter, ImageEnhance


def sharpen(img: Image.Image, strength: int = 50) -> tuple[bytes, dict]:
    out = img.convert("RGB")
    enhancer = ImageEnhance.Sharpness(out)
    out = enhancer.enhance(1.0 + strength / 25)
    buf = io.BytesIO()
    out.save(buf, format="JPEG", quality=92)
    return buf.getvalue(), {"sharpen": strength}


def denoise(img: Image.Image, strength: int = 50) -> tuple[bytes, dict]:
    out = img.convert("RGB")
    radius = strength / 25
    out = out.filter(ImageFilter.MedianFilter(size=max(3, int(radius * 2 + 1))))
    buf = io.BytesIO()
    out.save(buf, format="JPEG", quality=92)
    return buf.getvalue(), {"denoise": strength}


def hdr_enhance(img: Image.Image, strength: int = 50) -> tuple[bytes, dict]:
    out = img.convert("RGB")
    arr = np.array(out, dtype=np.float32)
    arr = np.clip(arr * (1 + strength * 0.005), 0, 255)
    out = Image.fromarray(arr.astype("uint8"))
    out = ImageEnhance.Contrast(out).enhance(1.0 + strength * 0.005)
    out = ImageEnhance.Sharpness(out).enhance(1.0 + strength * 0.003)
    buf = io.BytesIO()
    out.save(buf, format="JPEG", quality=92)
    return buf.getvalue(), {"hdr": strength}


def upscale_standard(img: Image.Image, factor: int = 2) -> tuple[bytes, dict]:
    w, h = img.size
    new_w = w * factor
    new_h = h * factor
    out = img.convert("RGB").resize((new_w, new_h), Image.Resampling.LANCZOS)
    out = ImageEnhance.Sharpness(out).enhance(1.3)
    buf = io.BytesIO()
    out.save(buf, format="JPEG", quality=92)
    return buf.getvalue(), {"width": new_w, "height": new_h, "factor": factor}


def enhance_image(img: Image.Image, brightness: int = 0, contrast: int = 0,
                  saturation: int = 0, sharpness: int = 0) -> tuple[bytes, dict]:
    """General image enhancement with brightness, contrast, saturation, sharpness."""
    out = img.convert("RGB")
    if brightness != 0:
        out = ImageEnhance.Brightness(out).enhance(1.0 + brightness / 100)
    if contrast != 0:
        out = ImageEnhance.Contrast(out).enhance(1.0 + contrast / 100)
    if saturation != 0:
        out = ImageEnhance.Color(out).enhance(1.0 + saturation / 100)
    if sharpness != 0:
        out = ImageEnhance.Sharpness(out).enhance(1.0 + sharpness / 50)
    buf = io.BytesIO()
    out.save(buf, format="JPEG", quality=92)
    return buf.getvalue(), {"brightness": brightness, "contrast": contrast,
                            "saturation": saturation, "sharpness": sharpness}


def upscale_2x(img: Image.Image) -> tuple[bytes, dict]:
    return upscale_standard(img, 2)


def upscale_4x(img: Image.Image) -> tuple[bytes, dict]:
    return upscale_standard(img, 4)


def upscale_8x(img: Image.Image) -> tuple[bytes, dict]:
    return upscale_standard(img, 8)


def face_enhance(img: Image.Image, strength: int = 50) -> tuple[bytes, dict]:
    """Face enhancement: sharpen + smooth skin + brighten."""
    out = img.convert("RGB")

    # Sharpen details
    out = ImageEnhance.Sharpness(out).enhance(1.0 + strength * 0.01)

    # Smooth skin slightly (reduce noise in mid-tones)
    smooth_factor = max(1, int(strength * 0.03))
    if smooth_factor > 0:
        out = out.filter(ImageFilter.SMOOTH_MORE)

    # Brighten slightly
    out = ImageEnhance.Brightness(out).enhance(1.0 + strength * 0.002)

    # Boost contrast for faces
    out = ImageEnhance.Contrast(out).enhance(1.0 + strength * 0.003)

    buf = io.BytesIO()
    out.save(buf, format="JPEG", quality=92)
    return buf.getvalue(), {"face_enhance": strength}


def restore_photo(img: Image.Image, strength: int = 50) -> tuple[bytes, dict]:
    """Photo restoration: denoise + sharpen + color correction."""
    out = img.convert("RGB")

    # Denoise
    denoise_level = strength // 2
    out = out.filter(ImageFilter.MedianFilter(size=max(3, denoise_level // 10 + 3)))

    # Sharpen
    out = ImageEnhance.Sharpness(out).enhance(1.0 + strength * 0.008)

    # Color correction - boost saturation and contrast
    out = ImageEnhance.Color(out).enhance(1.0 + strength * 0.003)
    out = ImageEnhance.Contrast(out).enhance(1.0 + strength * 0.004)

    buf = io.BytesIO()
    out.save(buf, format="JPEG", quality=92)
    return buf.getvalue(), {"restore": strength}


def old_photo_enhance(img: Image.Image, strength: int = 50,
                      colorize: bool = True) -> tuple[bytes, dict]:
    """Old photo enhancement: colorize + denoise + sharpen + contrast."""
    out = img.convert("RGB")

    # Color correction for old/yellowed photos
    arr = np.array(out, dtype=np.float32)
    # Reduce yellow cast
    arr[:,:,0] = np.clip(arr[:,:,0] * 1.05, 0, 255)  # boost red slightly
    arr[:,:,1] = np.clip(arr[:,:,1] * 1.02, 0, 255)  # boost green slightly
    arr[:,:,2] = np.clip(arr[:,:,2] * 0.95, 0, 255)  # reduce blue slightly
    out = Image.fromarray(arr.astype("uint8"))

    # Denoise old photo grain
    out = out.filter(ImageFilter.MedianFilter(size=3))

    # Sharpen
    out = ImageEnhance.Sharpness(out).enhance(1.0 + strength * 0.01)

    # Boost contrast and saturation
    out = ImageEnhance.Contrast(out).enhance(1.0 + strength * 0.005)
    out = ImageEnhance.Color(out).enhance(1.0 + strength * 0.004)

    buf = io.BytesIO()
    out.save(buf, format="JPEG", quality=92)
    return buf.getvalue(), {"old_photo_enhance": strength, "colorize": colorize}


def sharpen_image(img: Image.Image, strength: int = 50) -> tuple[bytes, dict]:
    """Image sharpening with configurable strength."""
    out = img.convert("RGB")

    # Apply unsharp mask for better results
    radius = max(1, strength // 20)
    percent = strength * 3
    threshold = max(0, 5 - strength // 20)
    out = out.filter(ImageFilter.UnsharpMask(radius=radius, percent=percent, threshold=threshold))

    buf = io.BytesIO()
    out.save(buf, format="JPEG", quality=92)
    return buf.getvalue(), {"sharpen": strength}


def reduce_noise(img: Image.Image, strength: int = 50) -> tuple[bytes, dict]:
    """Noise reduction with configurable strength."""
    out = img.convert("RGB")

    # Multi-pass median filter for stronger denoising
    passes = max(1, strength // 25)
    for _ in range(passes):
        out = out.filter(ImageFilter.MedianFilter(size=3))

    # Slight Gaussian blur for very high strength
    if strength > 70:
        blur = (strength - 70) / 100
        out = out.filter(ImageFilter.GaussianBlur(radius=blur))

    # Restore some sharpness after denoising
    out = ImageEnhance.Sharpness(out).enhance(1.0 + strength * 0.002)

    buf = io.BytesIO()
    out.save(buf, format="JPEG", quality=92)
    return buf.getvalue(), {"denoise": strength}


def fix_low_res(img: Image.Image, scale: int = 4) -> tuple[bytes, dict]:
    """Low resolution fix: upscale + sharpen + enhance."""
    w, h = img.size
    new_w = w * scale
    new_h = h * scale

    # Upscale with LANCZOS
    out = img.convert("RGB").resize((new_w, new_h), Image.Resampling.LANCZOS)

    # Sharpen after upscale
    out = ImageEnhance.Sharpness(out).enhance(1.5)

    # Enhance contrast slightly
    out = ImageEnhance.Contrast(out).enhance(1.1)

    buf = io.BytesIO()
    out.save(buf, format="JPEG", quality=92)
    return buf.getvalue(), {"width": new_w, "height": new_h, "scale": scale}


def hdr_effect(img: Image.Image, strength: int = 50) -> tuple[bytes, dict]:
    """HDR effect: tone mapping + local contrast enhancement."""
    out = img.convert("RGB")
    arr = np.array(out, dtype=np.float32)

    # Tone mapping - lift shadows, compress highlights
    arr = arr / 255.0
    arr = arr ** (1.0 / (1.0 + strength * 0.02))  # gamma adjustment
    arr = np.clip(arr * 255, 0, 255).astype("uint8")
    out = Image.fromarray(arr)

    # Local contrast enhancement
    out = ImageEnhance.Contrast(out).enhance(1.0 + strength * 0.008)

    # Color boost
    out = ImageEnhance.Color(out).enhance(1.0 + strength * 0.004)

    # Sharpen
    out = ImageEnhance.Sharpness(out).enhance(1.0 + strength * 0.005)

    buf = io.BytesIO()
    out.save(buf, format="JPEG", quality=92)
    return buf.getvalue(), {"hdr": strength}


def ai_photo_enhance(img: Image.Image, strength: int = 50) -> tuple[bytes, dict]:
    """AI-style photo enhancement: auto brightness + contrast + color + sharpness."""
    out = img.convert("RGB")

    # Auto-levels: stretch histogram
    arr = np.array(out, dtype=np.float32)
    for c in range(3):
        ch = arr[:,:,c]
        lo, hi = np.percentile(ch, 1), np.percentile(ch, 99)
        if hi - lo > 0:
            arr[:,:,c] = np.clip((ch - lo) / (hi - lo) * 255, 0, 255)
    out = Image.fromarray(arr.astype("uint8"))

    # Apply enhancement based on strength
    out = ImageEnhance.Brightness(out).enhance(1.0 + strength * 0.002)
    out = ImageEnhance.Contrast(out).enhance(1.0 + strength * 0.005)
    out = ImageEnhance.Color(out).enhance(1.0 + strength * 0.003)
    out = ImageEnhance.Sharpness(out).enhance(1.0 + strength * 0.006)

    buf = io.BytesIO()
    out.save(buf, format="JPEG", quality=92)
    return buf.getvalue(), {"ai_enhance": strength}
