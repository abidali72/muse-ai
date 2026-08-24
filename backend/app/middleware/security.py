"""Security middleware — headers, API-key auth, request hardening, rate limiting."""

import hashlib
import hmac
import re
import time
import uuid
from collections import defaultdict, deque
from typing import Callable

import asyncio
from fastapi import Request
from fastapi.responses import JSONResponse

from app.config import get_settings
from app.utils.responses import ApiError

# ── Security headers ─────────────────────────────────────
SECURITY_HEADERS = {
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "no-referrer",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
    "Cross-Origin-Opener-Policy": "same-origin",
    "Cross-Origin-Resource-Policy": "same-origin",
    "X-XSS-Protection": "0",  # modern browsers ignore; kept for legacy
    "Cache-Control": "no-store",
    "Pragma": "no-cache",
}

# ── Rate limiting (in-memory sliding window per IP) ──────
_rate_buckets: dict[str, deque[float]] = defaultdict(deque)
_rate_lock = asyncio.Lock()


async def _get_rate_lock(ip: str) -> asyncio.Lock:
    """Get or create a per-IP async lock for rate limiting."""
    if not hasattr(_get_rate_lock, "locks"):
        _get_rate_lock.locks: dict[str, asyncio.Lock] = {}
    if ip not in _get_rate_lock.locks:
        _get_rate_lock.locks[ip] = asyncio.Lock()
    return _get_rate_lock.locks[ip]


def _client_ip(request: Request) -> str:
    """Resolve client IP, honoring trusted proxy headers only when enabled."""
    settings = get_settings()
    if settings.TRUST_PROXY_HEADERS:
        fwd = request.headers.get("x-forwarded-for", "")
        if fwd:
            return fwd.split(",")[0].strip()
    return request.client.host if request.client else "unknown"


async def _is_rate_limited(ip: str) -> bool:
    settings = get_settings()
    now = time.time()
    lock = await _get_rate_lock(ip)
    async with lock:
        bucket = _rate_buckets[ip]
        while bucket and now - bucket[0] > 60:
            bucket.popleft()
        if len(bucket) >= settings.RATE_LIMIT_PER_MINUTE:
            return True
        bucket.append(now)
        return False


# ── API key auth ─────────────────────────────────────────
def _check_api_key(request: Request) -> None:
    settings = get_settings()
    if not settings.API_KEY:
        return  # auth disabled
    provided = request.headers.get(settings.API_KEY_HEADER, "")
    if not provided:
        raise ApiError("UNAUTHORIZED", "Missing API key.", status_code=401)
    # Constant-time comparison to avoid timing attacks
    if not hmac.compare_digest(provided.encode(), settings.API_KEY.encode()):
        raise ApiError("UNAUTHORIZED", "Invalid API key.", status_code=401)


# ── Request body hardening ───────────────────────────────
def _check_form_limits(request: Request) -> None:
    settings = get_settings()
    content_type = request.headers.get("content-type", "")
    if "multipart/form-data" not in content_type:
        return

    # Count files and fields from the raw body is expensive; rely on
    # FastAPI's UploadFile handling + our per-route batch caps.
    # Here we enforce a conservative total-body cap as a backstop.
    length = request.headers.get("content-length")
    if length:
        try:
            if int(length) > settings.max_file_size_bytes * settings.MAX_UPLOAD_FILES_PER_REQUEST + 1_000_000:
                raise ApiError("PAYLOAD_TOO_LARGE",
                               "Request body exceeds the allowed size.",
                               status_code=413)
        except ValueError:
            pass


# ── Main security middleware ─────────────────────────────
async def security_middleware(request: Request, call_next: Callable):
    settings = get_settings()
    path = request.url.path

    # 1. API key auth (skip for health/docs/static)
    if path.startswith("/api/") and not path.startswith("/api/health"):
        try:
            _check_api_key(request)
        except ApiError as exc:
            return JSONResponse(
                status_code=exc.status_code,
                content={"success": False, "data": None,
                         "error": {"code": exc.code, "message": exc.message}},
            )

    # 2. Rate limiting
    if path.startswith("/api/") and not path.startswith("/api/health"):
        ip = _client_ip(request)
        if await _is_rate_limited(ip):
            return JSONResponse(
                status_code=429,
                content={"success": False, "data": None,
                         "error": {"code": "RATE_LIMITED",
                                   "message": "Too many requests. Please wait."}},
            )

    # 3. Request body hardening
    try:
        _check_form_limits(request)
    except ApiError as exc:
        return JSONResponse(
            status_code=exc.status_code,
            content={"success": False, "data": None,
                     "error": {"code": exc.code, "message": exc.message}},
        )

    # 4. Add request ID
    request_id = str(uuid.uuid4())[:8]
    request.state.request_id = request_id

    # 5. Process the request
    response = await call_next(request)

    # 6. Attach security headers
    if settings.SECURITY_HEADERS_ENABLED:
        for header, value in SECURITY_HEADERS.items():
            response.headers.setdefault(header, value)
        response.headers["X-Request-ID"] = request_id

    return response