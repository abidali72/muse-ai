"""Hand detection and straightening engine.

Uses color-based skin segmentation to detect hand regions,
then crops and straightens the detected area.
"""

import io
import math
from typing import Optional

from PIL import Image, ImageFilter, ImageDraw
import numpy as np


def detect_skin_mask(img: Image.Image) -> np.ndarray:
    """Create a binary mask of skin-like pixels using YCbCr color space."""
    rgb = img.convert("RGB")
    arr = np.array(rgb, dtype=np.float64)

    r, g, b = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2]

    # YCbCr conversion
    y = 0.299 * r + 0.587 * g + 0.114 * b
    cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b
    cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b

    # Skin detection rules (multiple approaches combined)
    mask = np.zeros(y.shape, dtype=np.uint8)

    # Rule 1: YCbCr range
    rule1 = (
        (y > 80) &
        (cb >= 77) & (cb <= 127) &
        (cr >= 133) & (cr <= 173)
    )

    # Rule 2: RGB ratio-based
    rule2 = (
        (r > 95) & (g > 40) & (b > 20) &
        (r > g) & (r > b) &
        (np.abs(r.astype(int) - g.astype(int)) > 15) &
        (r - g > 15) & (r - b > 15)
    )

    # Rule 3: HSV-like (normalized)
    total = r + g + b + 1e-6
    rn = r / total
    gn = g / total
    rule3 = (
        (rn > 0.35) & (rn < 0.6) &
        (gn > 0.25) & (gn < 0.45) &
        (r > 60)
    )

    mask[(rule1 | rule2 | rule3)] = 255

    return mask


def mask_cleanup(mask: np.ndarray, min_area_ratio: float = 0.001) -> np.ndarray:
    """Clean up noise and fill holes in the skin mask."""
    from scipy import ndimage

    # Morphological operations
    struct = ndimage.generate_binary_structure(2, 2)
    mask = ndimage.binary_closing(mask > 0, structure=struct, iterations=3)
    mask = ndimage.binary_opening(mask, structure=struct, iterations=2)

    # Fill holes
    mask = ndimage.binary_fill_holes(mask)

    # Remove small components
    labeled, num_features = ndimage.label(mask)
    if num_features == 0:
        return np.zeros_like(mask, dtype=np.uint8)

    component_sizes = ndimage.sum(mask, labeled, range(1, num_features + 1))
    min_area = mask.size * min_area_ratio

    clean_mask = np.zeros_like(mask, dtype=np.uint8)
    for i, size in enumerate(component_sizes, 1):
        if size >= min_area:
            clean_mask[labeled == i] = 255

    return clean_mask


def get_largest_contour_bbox(mask: np.ndarray) -> Optional[tuple]:
    """Get bounding box of the largest connected component."""
    from scipy import ndimage

    labeled, num_features = ndimage.label(mask > 0)
    if num_features == 0:
        return None

    component_sizes = ndimage.sum(mask > 0, labeled, range(1, num_features + 1))
    largest_label = np.argmax(component_sizes) + 1
    ys, xs = np.where(labeled == largest_label)

    if len(xs) == 0:
        return None

    return int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())


def get_orientation_angle(mask: np.ndarray) -> float:
    """Calculate the principal orientation angle of the mask using moments."""
    ys, xs = np.where(mask > 0)
    if len(xs) < 10:
        return 0.0

    # Compute second moments
    cx, cy = np.mean(xs), np.mean(ys)

    mu20 = np.mean((xs - cx) ** 2)
    mu02 = np.mean((ys - cy) ** 2)
    mu11 = np.mean((xs - cx) * (ys - cy))

    # Angle of principal axis
    if mu20 - mu02 == 0 and mu11 == 0:
        return 0.0

    angle_rad = 0.5 * math.atan2(2 * mu11, mu20 - mu02)
    angle_deg = math.degrees(angle_rad)

    return angle_deg


def crop_and_straighten(
    img: Image.Image,
    margin: float = 0.2,
    straighten: bool = True,
) -> tuple[bytes, dict]:
    """Detect hand, crop around it, and optionally straighten orientation."""

    original_size = img.size
    img_rgb = img.convert("RGB")

    # Build skin mask
    mask = detect_skin_mask(img_rgb)

    try:
        from scipy import ndimage
        mask = mask_cleanup(mask, min_area_ratio=0.002)
    except ImportError:
        pass  # scipy not available, use raw mask

    bbox = get_largest_contour_bbox(mask)

    if bbox is None:
        # No skin detected — return center crop as fallback
        w, h = img_rgb.size
        size = min(w, h) // 2
        x = (w - size) // 2
        y = (h - size) // 2
        out = img_rgb.crop((x, y, x + size, y + size))
        buf = io.BytesIO()
        out.save(buf, format="PNG")
        return buf.getvalue(), {
            "method": "fallback_center_crop",
            "hand_detected": False,
            "angle": 0,
        }

    x1, y1, x2, y2 = bbox
    bbox_w = x2 - x1
    bbox_h = y2 - y1
    bbox_cx = (x1 + x2) // 2
    bbox_cy = (y1 + y2) // 2

    # Add margin
    margin_x = int(bbox_w * margin / 100)
    margin_y = int(bbox_h * margin / 100)

    # Make crop square (use larger dimension)
    crop_size = max(bbox_w + 2 * margin_x, bbox_h + 2 * margin_y)

    img_w, img_h = img_rgb.size

    # Clamp to image bounds
    cx = max(crop_size // 2, min(bbox_cx, img_w - crop_size // 2))
    cy = max(crop_size // 2, min(bbox_cy, img_h - crop_size // 2))

    crop_x1 = max(0, cx - crop_size // 2)
    crop_y1 = max(0, cy - crop_size // 2)
    crop_x2 = min(img_w, crop_x1 + crop_size)
    crop_y2 = min(img_h, crop_y1 + crop_size)

    cropped = img_rgb.crop((crop_x1, crop_y1, crop_x2, crop_y2))

    angle = 0.0
    if straighten:
        # Get orientation of skin within cropped region
        crop_mask = detect_skin_mask(cropped)
        try:
            from scipy import ndimage
            crop_mask = mask_cleanup(crop_mask, min_area_ratio=0.005)
        except ImportError:
            pass

        angle = get_orientation_angle(crop_mask)

        # Rotate to make the principal axis vertical (hand upright)
        # If angle is close to horizontal, rotate to make it vertical
        if abs(angle) > 45:
            angle += 90

        if abs(angle) > 2:
            cropped = cropped.rotate(angle, resample=Image.BICUBIC, expand=False, fillcolor=(0, 0, 0))

    buf = io.BytesIO()
    cropped.save(buf, format="PNG")

    return buf.getvalue(), {
        "hand_detected": True,
        "angle": round(angle, 2),
        "bbox": [x1, y1, x2, y2],
        "crop": [crop_x1, crop_y1, crop_x2, crop_y2],
        "original_size": list(original_size),
        "output_size": list(cropped.size),
    }
