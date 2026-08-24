"""Smart image analysis engine -- face detection, saliency, content-aware crop."""

import io
import math
from typing import Optional

import cv2
import numpy as np
from PIL import Image, ImageDraw


_face_cascade = None


def _get_face_cascade():
    global _face_cascade
    if _face_cascade is None:
        try:
            cascade_path = cv2.data.haarcascades + "haarcascade_frontalface_default.xml"
            _face_cascade = cv2.CascadeClassifier(cascade_path)
            if _face_cascade.empty():
                _face_cascade = None
        except Exception:
            _face_cascade = None
    return _face_cascade


def detect_faces(img):
    """Detect faces using OpenCV Haar cascades."""
    cascade = _get_face_cascade()
    if cascade is None:
        return []
    gray = cv2.cvtColor(np.array(img.convert("RGB")), cv2.COLOR_RGB2GRAY)
    faces = cascade.detectMultiScale(gray, scaleFactor=1.1, minNeighbors=5, minSize=(30, 30))
    if len(faces) == 0:
        return []
    return [{"x": int(x), "y": int(y), "w": int(w), "h": int(h), "confidence": 0.95} for x, y, w, h in faces]


def compute_saliency_map(img):
    """Compute saliency map using Laplacian variance (edge/detail density)."""
    gray = np.array(img.convert("L"), dtype=np.float32)
    kernel = np.array([[0, 1, 0], [1, -4, 1], [0, 1, 0]], dtype=np.float32)
    laplacian = cv2.filter2D(gray, cv2.CV_32F, kernel)
    saliency = np.abs(laplacian)
    ksize = max(3, min(img.width, img.height) // 20)
    if ksize % 2 == 0:
        ksize += 1
    saliency = cv2.GaussianBlur(saliency, (ksize, ksize), 0)
    smin, smax = saliency.min(), saliency.max()
    if smax > smin:
        saliency = (saliency - smin) / (smax - smin)
    else:
        saliency = np.zeros_like(saliency)
    return saliency


def smart_crop(img, target_w, target_h, mode="saliency"):
    """Find optimal crop using content analysis. Modes: saliency, face, center."""
    src_w, src_h = img.size
    target_w = min(target_w, src_w)
    target_h = min(target_h, src_h)
    if mode == "face":
        return _smart_crop_face(img, target_w, target_h)
    elif mode == "saliency":
        return _smart_crop_saliency(img, target_w, target_h)
    else:
        return _smart_crop_center(img, target_w, target_h)


def _smart_crop_saliency(img, target_w, target_h):
    """Crop the highest-saliency region."""
    saliency = compute_saliency_map(img)
    src_h, src_w = saliency.shape
    best_score = -1
    best_x, best_y = 0, 0
    stride = max(1, min(src_w, src_h) // 50)
    for y in range(0, src_h - target_h + 1, stride):
        for x in range(0, src_w - target_w + 1, stride):
            score = saliency[y:y + target_h, x:x + target_w].sum()
            if score > best_score:
                best_score = score
                best_x, best_y = x, y
    fine_stride = max(1, stride // 4)
    x0, y0 = max(0, best_x - stride), max(0, best_y - stride)
    x1, y1 = min(src_w - target_w, best_x + stride), min(src_h - target_h, best_y + stride)
    for y in range(y0, y1 + 1, fine_stride):
        for x in range(x0, x1 + 1, fine_stride):
            score = saliency[y:y + target_h, x:x + target_w].sum()
            if score > best_score:
                best_score = score
                best_x, best_y = x, y
    from app.services.crop.engine import crop
    return crop(img, best_x, best_y, target_w, target_h)


def _smart_crop_face(img, target_w, target_h):
    """Crop around detected face(s), fallback to center."""
    faces = detect_faces(img)
    src_w, src_h = img.size
    if not faces:
        return _smart_crop_center(img, target_w, target_h)
    largest = max(faces, key=lambda f: f["w"] * f["h"])
    face_cx = largest["x"] + largest["w"] // 2
    face_cy = int(largest["y"] + largest["h"] // 2 - target_h * 0.1)
    x = max(0, min(face_cx - target_w // 2, src_w - target_w))
    y = max(0, min(face_cy - target_h // 2, src_h - target_h))
    from app.services.crop.engine import crop
    return crop(img, x, y, target_w, target_h)


def _smart_crop_center(img, target_w, target_h):
    """Simple center crop fallback."""
    x = (img.width - target_w) // 2
    y = (img.height - target_h) // 2
    from app.services.crop.engine import crop
    return crop(img, max(0, x), max(0, y), target_w, target_h)


def create_shape_mask(size, shape, cx, cy, radius, **kwargs):
    """Create a binary mask for shape-based cropping."""
    mask = Image.new("L", size, 0)
    draw = ImageDraw.Draw(mask)
    if shape == "circle":
        draw.ellipse([cx - radius, cy - radius, cx + radius, cy + radius], fill=255)
    elif shape == "ellipse":
        rx = kwargs.get("rx", radius)
        ry = kwargs.get("ry", int(radius * 0.7))
        draw.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], fill=255)
    elif shape == "rounded_rectangle":
        br = kwargs.get("border_radius", radius // 4)
        draw.rounded_rectangle([cx - radius, cy - radius, cx + radius, cy + radius], radius=br, fill=255)
    elif shape == "triangle":
        points = [(cx, cy - radius), (cx - radius, cy + radius), (cx + radius, cy + radius)]
        draw.polygon(points, fill=255)
    elif shape == "hexagon":
        points = []
        for i in range(6):
            angle = math.radians(60 * i - 30)
            px = cx + int(radius * math.cos(angle))
            py = cy + int(radius * math.sin(angle))
            points.append((px, py))
        draw.polygon(points, fill=255)
    elif shape == "star":
        points = []
        for i in range(10):
            angle = math.radians(36 * i - 90)
            r = radius if i % 2 == 0 else int(radius * 0.4)
            px = cx + int(r * math.cos(angle))
            py = cy + int(r * math.sin(angle))
            points.append((px, py))
        draw.polygon(points, fill=255)
    elif shape == "heart":
        _draw_heart(draw, cx, cy, radius)
    elif shape == "pentagon":
        points = []
        for i in range(5):
            angle = math.radians(72 * i - 90)
            px = cx + int(radius * math.cos(angle))
            py = cy + int(radius * math.sin(angle))
            points.append((px, py))
        draw.polygon(points, fill=255)
    else:
        draw.ellipse([cx - radius, cy - radius, cx + radius, cy + radius], fill=255)
    return mask


def _draw_heart(draw, cx, cy, radius):
    """Draw a heart shape using bezier-like polygon approximation."""
    pts = []
    r = radius
    for t_deg in range(0, 360, 2):
        t = math.radians(t_deg)
        x = r * 16 * math.sin(t) ** 3
        y = -r * (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t))
        pts.append((int(cx + x / 17), int(cy + y / 17)))
    draw.polygon(pts, fill=255)


def perspective_transform(img, corners, output_width, output_height):
    """Apply 4-point perspective transformation."""
    src_pts = np.array(corners, dtype=np.float32)
    dst_pts = np.array([
        [0, 0], [output_width - 1, 0],
        [output_width - 1, output_height - 1], [0, output_height - 1]
    ], dtype=np.float32)
    M = cv2.getPerspectiveTransform(src_pts, dst_pts)
    arr = np.array(img.convert("RGB"))
    warped = cv2.warpPerspective(arr, M, (output_width, output_height))
    result = Image.fromarray(warped)
    buf = io.BytesIO()
    result.save(buf, format="PNG")
    return buf.getvalue(), {"width": output_width, "height": output_height}
