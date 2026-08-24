"""Background engine — subject extraction, blur, color change, transparency, object removal via OpenCV."""

import io
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
import cv2


def _grabcut_mask(img: Image.Image, tolerance: int = 30) -> np.ndarray:
    """Run GrabCut to get a foreground mask. Returns uint8 array (0 or 255)."""
    rgb = img.convert("RGB")
    arr = np.array(rgb)
    h, w = arr.shape[:2]

    mask = np.zeros((h, w), np.uint8)
    bgd_model = np.zeros((1, 65), np.float64)
    fgd_model = np.zeros((1, 65), np.float64)
    rect = (5, 5, w - 10, h - 10)

    try:
        cv2.grabCut(arr, mask, rect, bgd_model, fgd_model, 5, cv2.GC_INIT_WITH_RECT)
        mask2 = np.where((mask == 2) | (mask == 0), 0, 255).astype("uint8")
    except Exception:
        gray = cv2.cvtColor(arr, cv2.COLOR_RGB2GRAY)
        _, mask2 = cv2.threshold(gray, tolerance * 2.5, 255, cv2.THRESH_BINARY)

    kernel = np.ones((3, 3), np.uint8)
    mask2 = cv2.morphologyEx(mask2, cv2.MORPH_CLOSE, kernel, iterations=2)
    mask2 = cv2.GaussianBlur(mask2, (3, 3), 0)
    return mask2


def remove_background(img: Image.Image, method: str = "auto",
                      background_color: str = "#ffffff",
                      tolerance: int = 30) -> tuple[bytes, dict]:
    """Remove background using OpenCV GrabCut for foreground extraction."""
    rgb = img.convert("RGB")
    mask2 = _grabcut_mask(img, tolerance)

    bg_rgb = tuple(int(background_color.lstrip("#")[i:i+2], 16) for i in (0, 2, 4))
    bg = Image.new("RGB", rgb.size, bg_rgb)
    fg = rgb.copy()

    mask_pil = Image.fromarray(mask2)
    bg.paste(fg, mask=mask_pil)

    buf = io.BytesIO()
    bg.save(buf, format="PNG")
    return buf.getvalue(), {"method": "grabcut", "background": background_color}


def auto_remove_bg(img: Image.Image) -> tuple[bytes, dict]:
    return remove_background(img, method="auto", background_color="#ffffff", tolerance=30)


def remove_bg_to_color(img: Image.Image, color: str) -> tuple[bytes, dict]:
    return remove_background(img, method="color", background_color=color)


def make_transparent(img: Image.Image, tolerance: int = 30) -> tuple[bytes, dict]:
    """Remove background and return actual transparent PNG (RGBA)."""
    mask2 = _grabcut_mask(img, tolerance)
    rgb = img.convert("RGBA")
    mask_pil = Image.fromarray(mask2)

    # Create transparent image and paste foreground
    transparent = Image.new("RGBA", rgb.size, (0, 0, 0, 0))
    transparent.paste(rgb, mask=mask_pil)

    buf = io.BytesIO()
    transparent.save(buf, format="PNG")
    return buf.getvalue(), {"method": "transparent", "background": "none"}


def blur_background(img: Image.Image, intensity: int = 25,
                    tolerance: int = 30) -> tuple[bytes, dict]:
    """Blur the background while keeping the foreground sharp."""
    rgb = img.convert("RGB")
    mask2 = _grabcut_mask(img, tolerance)

    # Create blurred version
    blur_radius = max(1, int(intensity * 0.5))
    blurred = rgb.filter(ImageFilter.GaussianBlur(radius=blur_radius))

    # Composite: blurred background + sharp foreground
    mask_pil = Image.fromarray(mask2)
    out = blurred.copy()
    out.paste(rgb, mask=mask_pil)

    buf = io.BytesIO()
    out.save(buf, format="PNG")
    return buf.getvalue(), {"method": "blur", "intensity": intensity}


def change_background_color(img: Image.Image, color: str = "#ffffff",
                            tolerance: int = 30) -> tuple[bytes, dict]:
    """Change background to a solid color."""
    return remove_background(img, method="color", background_color=color, tolerance=tolerance)


def change_background(img: Image.Image, color: str = "#ffffff",
                      tolerance: int = 30) -> tuple[bytes, dict]:
    """Change image background to a color (alias for change_background_color)."""
    return change_background_color(img, color, tolerance)


def replace_background(img: Image.Image, replacement_img: Image.Image,
                       tolerance: int = 30) -> tuple[bytes, dict]:
    """Replace background with another image."""
    mask2 = _grabcut_mask(img, tolerance)

    rgb = img.convert("RGBA")
    repl = replacement_img.convert("RGBA")

    # Resize replacement to match original
    repl = repl.resize(rgb.size, Image.Resampling.LANCZOS)

    mask_pil = Image.fromarray(mask2)
    mask_inv = Image.fromarray(255 - mask2)

    # Get foreground from original
    fg = Image.new("RGBA", rgb.size, (0, 0, 0, 0))
    fg.paste(rgb, mask=mask_pil)

    # Get background from replacement (inverted mask)
    bg = Image.new("RGBA", repl.size, (0, 0, 0, 0))
    bg.paste(repl, mask=mask_inv)

    # Composite foreground onto replacement background
    out = Image.alpha_composite(bg, fg)

    buf = io.BytesIO()
    out.convert("RGB").save(buf, format="PNG")
    return buf.getvalue(), {"method": "replace", "background": "image"}


def remove_object(img: Image.Image, x: int = 0, y: int = 0,
                  width: int = 0, height: int = 0) -> tuple[bytes, dict]:
    """Remove an object from the image using inpainting."""
    rgb = img.convert("RGB")
    arr = np.array(rgb)
    h, w = arr.shape[:2]

    # Create mask for the region to remove
    mask = np.zeros((h, w), np.uint8)

    # Default to center 30% if no coordinates specified
    if width <= 0 or height <= 0:
        margin_x = w // 5
        margin_y = h // 5
        mask[margin_y:h - margin_y, margin_x:w - margin_x] = 255
    else:
        x1 = max(0, min(x, w))
        y1 = max(0, min(y, h))
        x2 = max(0, min(x + width, w))
        y2 = max(0, min(y + height, h))
        mask[y1:y2, x1:x2] = 255

    # Dilate mask slightly for better inpainting
    kernel = np.ones((5, 5), np.uint8)
    mask = cv2.dilate(mask, kernel, iterations=2)

    # Inpaint
    out = cv2.inpaint(arr, mask, inpaintRadius=7, flags=cv2.INPAINT_TELEA)
    out_img = Image.fromarray(out)

    buf = io.BytesIO()
    out_img.save(buf, format="PNG")
    return buf.getvalue(), {"method": "inpaint", "region": f"{x},{y},{width},{height}"}


def magic_erase(img: Image.Image, x: int = 0, y: int = 0,
                width: int = 0, height: int = 0) -> tuple[bytes, dict]:
    """AI-style object removal using inpainting (alias for remove_object)."""
    return remove_object(img, x, y, width, height)


def image_cutout(img: Image.Image, tolerance: int = 30) -> tuple[bytes, dict]:
    """Cut out subject from image with clean edges, returning transparent PNG."""
    return make_transparent(img, tolerance)


def extract_subject(img: Image.Image, tolerance: int = 30) -> tuple[bytes, dict]:
    """Extract subject automatically, returning transparent PNG."""
    return make_transparent(img, tolerance)
