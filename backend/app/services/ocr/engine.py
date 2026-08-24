"""OCR engine — text extraction via Tesseract (optional), QR via OpenCV."""

import io
import os
import re
import shutil
from typing import Optional

import numpy as np
from PIL import Image

try:
    import pytesseract
    # Locate the Tesseract binary - it is often not on PATH on Windows.
    _TESSERACT_CANDIDATES = [
        shutil.which("tesseract"),
        r"C:\Program Files\Tesseract-OCR\tesseract.exe",
        r"C:\Program Files (x86)\Tesseract-OCR\tesseract.exe",
        os.path.expandvars(r"%LOCALAPPDATA%\Programs\Tesseract-OCR\tesseract.exe"),
        r"C:\Tesseract-OCR\tesseract.exe",
    ]
    _tesseract_exe = next((p for p in _TESSERACT_CANDIDATES if p and os.path.isfile(p)), None)
    if _tesseract_exe:
        pytesseract.pytesseract.tesseract_cmd = _tesseract_exe
        TESSERACT_AVAILABLE = True
    else:
        TESSERACT_AVAILABLE = False
except ImportError:
    TESSERACT_AVAILABLE = False

import cv2

# ── Input hardening ──────────────────────────────────────
# Only allow known Tesseract language codes (blocks command injection via lang).
_ALLOWED_LANGS = re.compile(r"^[a-zA-Z][a-zA-Z0-9_+\-]{0,31}$")
# Only allow known preprocess modes.
_ALLOWED_PREPROCESS = {"auto", "binary", "denoise", "sharpen"}
# Only allow known OCR modes.
_ALLOWED_MODES = {"text", "lines", "words", "chars", "boxes"}


def _validate_language(language: str) -> str:
    lang = (language or "eng").strip()
    if not _ALLOWED_LANGS.match(lang):
        raise ValueError("Invalid OCR language code.")
    return lang


def _validate_mode(mode: str) -> str:
    mode = (mode or "text").strip().lower()
    if mode not in _ALLOWED_MODES:
        raise ValueError("Invalid OCR mode.")
    return mode


def _validate_preprocess(preprocess: str) -> str:
    preprocess = (preprocess or "auto").strip().lower()
    if preprocess not in _ALLOWED_PREPROCESS:
        raise ValueError("Invalid OCR preprocess mode.")
    return preprocess


def _preprocess(img: Image.Image, mode: str = "auto") -> Image.Image:
    """Preprocess image for better OCR accuracy."""
    gray = img.convert("L")
    arr = np.array(gray)

    if mode == "auto":
        # Adaptive thresholding
        arr = cv2.adaptiveThreshold(arr, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C,
                                     cv2.THRESH_BINARY, 11, 2)
    elif mode == "binary":
        _, arr = cv2.threshold(arr, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
    elif mode == "denoise":
        arr = cv2.fastNlMeansDenoising(arr, None, 10, 7, 21)
    elif mode == "sharpen":
        kernel = np.array([[-1,-1,-1],[-1,9,-1],[-1,-1,-1]])
        arr = cv2.filter2D(arr, -1, kernel)

    return Image.fromarray(arr)


def ocr_extract(img: Image.Image, language: str = "eng",
                mode: str = "text", preprocess: str = "auto") -> tuple[bytes, dict]:
    """Extract text from image using Tesseract OCR."""
    if not TESSERACT_AVAILABLE:
        return _fallback_ocr(img)

    # Validate all user-supplied inputs before passing to the CLI.
    language = _validate_language(language)
    mode = _validate_mode(mode)
    preprocess = _validate_preprocess(preprocess)

    processed = _preprocess(img, preprocess)

    config_map = {
        "text": "--psm 6",
        "lines": "--psm 4",
        "words": "--psm 7",
        "chars": "--psm 10",
        "boxes": "--psm 6",
    }
    config = config_map.get(mode, "--psm 6")

    try:
        if mode == "boxes":
            data = pytesseract.image_to_data(processed, lang=language, config=config,
                                              output_type=pytesseract.Output.DICT)
            text = pytesseract.image_to_string(processed, lang=language, config=config)
            boxes = []
            for i in range(len(data["text"])):
                if data["text"][i].strip():
                    boxes.append({
                        "text": data["text"][i],
                        "x": data["left"][i],
                        "y": data["top"][i],
                        "w": data["width"][i],
                        "h": data["height"][i],
                        "conf": data["conf"][i],
                    })
            return text.encode("utf-8"), {"text": text, "boxes": boxes, "mode": "boxes"}

        text = pytesseract.image_to_string(processed, lang=language, config=config)
        return text.encode("utf-8"), {"text": text.strip(), "mode": mode}
    except Exception as e:
        return f"OCR Error: {str(e)}".encode("utf-8"), {"error": str(e), "mode": mode}


def _fallback_ocr(img: Image.Image) -> tuple[bytes, dict]:
    """Simple fallback when Tesseract is not installed."""
    return (b"OCR requires pytesseract. Install with: pip install pytesseract",
            {"error": "pytesseract not installed", "install": "pip install pytesseract"})


def detect_qr(img: Image.Image) -> tuple[bytes, dict]:
    """Detect and decode QR codes using OpenCV."""
    arr = np.array(img.convert("RGB"))
    detector = cv2.QRCodeDetector()
    data, points, _ = detector.detectAndDecode(arr)

    if data and points is not None:
        result = {"type": "qr", "data": data, "detected": True}
        # Draw bounding box
        out = img.convert("RGB").copy()
        draw_img = np.array(out)
        pts = points[0].astype(int)
        cv2.polylines(draw_img, [pts], True, (0, 255, 0), 3)
        out = Image.fromarray(draw_img)
        buf = io.BytesIO()
        out.save(buf, format="JPEG", quality=90)
        return buf.getvalue(), result
    else:
        return (b""), {"detected": False, "type": "qr"}


def detect_barcode(img: Image.Image) -> tuple[bytes, dict]:
    """Detect barcodes using OpenCV (pyzbar alternative)."""
    arr = np.array(img.convert("RGB"))
    gray = cv2.cvtColor(arr, cv2.COLOR_RGB2GRAY)

    # Simple barcode detection via gradient analysis
    # For production, use pyzbar: pip install pyzbar
    try:
        from pyzbar.pyzbar import decode as pyzbar_decode
        results = pyzbar_decode(img.convert("RGB"))
        if results:
            r = results[0]
            return (b""), {
                "detected": True,
                "type": r.type,
                "data": r.data.decode("utf-8", errors="replace"),
            }
    except ImportError:
        pass

    return (b""), {"detected": False, "type": "barcode",
                    "hint": "Install pyzbar for barcode detection: pip install pyzbar"}