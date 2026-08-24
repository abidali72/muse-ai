"""Secure upload handling — magic-byte validation, size checks, UUID names."""

import re
import uuid
from pathlib import Path
from typing import Optional

from fastapi import UploadFile

from app.config import get_settings
from app.storage.local_storage import storage
from app.utils.responses import ApiError

# Magic-byte signatures: extension -> list of acceptable leading byte patterns.
MAGIC: dict[str, list[bytes]] = {
    ".jpg": [b"\xff\xd8\xff"],
    ".jpeg": [b"\xff\xd8\xff"],
    ".png": [b"\x89PNG\r\n\x1a\n"],
    ".webp": [b"RIFF"],  # RIFF....WEBP verified below
    ".gif": [b"GIF87a", b"GIF89a"],
    ".bmp": [b"BM"],
    ".tiff": [b"II*\x00", b"MM\x00*"],
    ".tif": [b"II*\x00", b"MM\x00*"],
    ".avif": [b"\x00\x00\x00 ftypavif", b"\x00\x00\x00 ftypavis"],
    ".heic": [b"\x00\x00\x00 ftypheic", b"\x00\x00\x00 ftypheix", b"\x00\x00\x00 ftypmif1"],
    ".heif": [b"\x00\x00\x00 ftypheic", b"\x00\x00\x00 ftypmif1"],
}

SVG_SNIFF = b"<svg"
ALLOWED_EXTENSIONS = set(MAGIC.keys()) | {".svg"}

SUPPORTED_FORMATS_INFO = {
    "jpg": "JPEG image",
    "jpeg": "JPEG image",
    "png": "Portable Network Graphics",
    "webp": "WebP image",
    "gif": "Graphics Interchange Format",
    "bmp": "Bitmap image",
    "tiff": "Tagged Image File Format",
    "svg": "Scalable Vector Graphics",
    "avif": "AV1 Image File Format (where Pillow supports it)",
    "heic": "High Efficiency Image File Format (requires pillow-heif)",
}

# ── SVG sanitization ─────────────────────────────────────
# Block dangerous SVG constructs that can enable stored XSS.
_SVG_DANGEROUS_PATTERNS = [
    re.compile(r"<\s*script", re.IGNORECASE),
    re.compile(r"on\w+\s*=", re.IGNORECASE),          # inline event handlers
    re.compile(r"javascript\s*:", re.IGNORECASE),
    re.compile(r"vbscript\s*:", re.IGNORECASE),
    re.compile(r"data\s*:\s*text/html", re.IGNORECASE),
    re.compile(r"<\s*foreignObject", re.IGNORECASE),
    re.compile(r"<\s*iframe", re.IGNORECASE),
    re.compile(r"<\s*object", re.IGNORECASE),
    re.compile(r"<\s*embed", re.IGNORECASE),
    re.compile(r"<\s*link", re.IGNORECASE),
    re.compile(r"<\s*meta", re.IGNORECASE),
    re.compile(r"<\s*style", re.IGNORECASE),           # CSS-based exfil
    re.compile(r"<\s*use\s", re.IGNORECASE),           # external refs
    re.compile(r"xlink:href\s*=\s*[\"']\s*https?", re.IGNORECASE),
]


def _sanitize_svg(data: bytes) -> bytes:
    """Reject SVGs containing dangerous constructs (stored-XSS guard)."""
    settings = get_settings()
    if not settings.SANITIZE_SVG:
        return data
    try:
        text = data.decode("utf-8", errors="replace")
    except Exception:
        raise ApiError("INVALID_IMAGE", "SVG must be valid UTF-8 text.")
    for pattern in _SVG_DANGEROUS_PATTERNS:
        if pattern.search(text):
            raise ApiError("INVALID_IMAGE",
                           "SVG contains disallowed content (scripts or external references).")
    return data


def _sniff_extension(data: bytes) -> Optional[str]:
    """Detect real format from content, not from the filename."""
    for ext, patterns in MAGIC.items():
        for sig in patterns:
            if data.startswith(sig):
                if ext == ".webp":
                    if data[8:12] == b"WEBP":
                        return ext
                    continue
                return ext
    if SVG_SNIFF in data[:1024].lower():
        return ".svg"
    # AVIF/HEIC boxes can have variable box size before 'ftyp'
    if data[4:8] == b"ftyp":
        brand = data[8:12]
        if brand.startswith((b"avif", b"avis")):
            return ".avif"
        if brand.startswith((b"heic", b"heix", b"mif1", b"hevc")):
            return ".heic"
    return None


def _sanitize_filename(name: str) -> str:
    """Strip path separators and control chars from a client-supplied filename."""
    name = name.replace("\\", "/").split("/")[-1]
    name = re.sub(r"[\x00-\x1f\x7f]", "", name)
    return name[:255]


async def validate_and_store(
    file: UploadFile,
    *,
    allowed: Optional[set[str]] = None,
) -> tuple[str, Path, int]:
    """Validate an uploaded image and persist it under a UUID name.

    Returns (file_id, path, size_bytes). Raises ApiError on any problem.
    """
    settings = get_settings()
    allowed = allowed or ALLOWED_EXTENSIONS

    # Read with size cap (read one extra byte to detect overflow)
    size_limit = settings.max_file_size_bytes
    data = await file.read(size_limit + 1)
    if len(data) > size_limit:
        raise ApiError("FILE_TOO_LARGE",
                       f"File exceeds the maximum size of {settings.MAX_FILE_SIZE_MB} MB.",
                       status_code=413)
    if not data:
        raise ApiError("EMPTY_FILE", "The uploaded file is empty.")

    # Never trust filename or declared MIME type — sniff actual bytes.
    sniffed = _sniff_extension(data)
    if not sniffed:
        raise ApiError("INVALID_IMAGE",
                       "The uploaded file is not a supported image "
                       "(failed content inspection).")

    original_name = _sanitize_filename(file.filename or "")
    claimed_ext = Path(original_name).suffix.lower()
    if claimed_ext and claimed_ext not in allowed:
        raise ApiError("UNSUPPORTED_FORMAT",
                       f"'{claimed_ext}' files are not accepted here.")

    ext = sniffed if not claimed_ext or claimed_ext in (".jpg", ".jpeg") else claimed_ext
    if ext == ".jpeg":
        ext = ".jpg"
    if ext not in allowed:
        raise ApiError("UNSUPPORTED_FORMAT",
                       f"'{ext}' files are not accepted by this tool.")

    # Sanitize SVG content (stored-XSS guard)
    if ext == ".svg":
        data = _sanitize_svg(data)

    file_id = storage.new_file_id()
    path = storage.upload_path(file_id, ext)
    storage.save_bytes(data, path)
    return file_id, path, len(data)


def require_file(file_id: str, *, output: bool = False) -> Path:
    """Resolve a stored file or raise a clean 404-style API error."""
    path = storage.resolve(file_id, output=output)
    if not path:
        raise ApiError("FILE_NOT_FOUND",
                       "The requested file does not exist or has expired.",
                       status_code=404)
    return path


def make_output_id() -> str:
    return uuid.uuid4().hex[:16]