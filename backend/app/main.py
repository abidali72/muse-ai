"""PixelForge — local image processing backend. No API keys required."""

import os
import time
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles

from app.config import get_settings
from app.utils.logging import setup_logging

logger = setup_logging()

settings = get_settings()


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup / shutdown hooks."""
    settings.ensure_dirs()
    logger.info("PixelForge started on %s:%s (env=%s)", settings.HOST, settings.PORT, settings.APP_ENV)

    # Register optional format support
    try:
        from app.processors.format_processor import init_optional_support
        init_optional_support()
        logger.info("Optional format support initialized")
    except Exception as e:
        logger.warning("Optional format init failed: %s", e)

    # Background cleanup task
    import asyncio
    async def cleanup_loop():
        while True:
            await asyncio.sleep(settings.FILE_RETENTION_MINUTES * 60)
            try:
                from app.storage.local_storage import storage as st
                removed = st.cleanup_expired()
                if removed:
                    logger.info("Cleaned up %d expired files", removed)
            except Exception as e:
                logger.warning("Cleanup error: %s", e)

    task = asyncio.create_task(cleanup_loop())

    yield
    task.cancel()


# Disable interactive docs in production to reduce attack surface
docs_enabled = not (settings.is_production and settings.DISABLE_DOCS_IN_PROD)

app = FastAPI(
    title="PixelForge",
    description="Local image processing backend — 155+ tools, no API keys needed.",
    version=settings.VERSION,
    lifespan=lifespan,
    docs_url="/docs" if docs_enabled else None,
    redoc_url="/redoc" if docs_enabled else None,
    openapi_url="/openapi.json" if docs_enabled else None,
)

# CORS — locked down to explicit origins
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type", "X-API-Key", "X-Request-ID"],
    max_age=600,
)


# GZip compression for reduced payload sizes
app.add_middleware(GZipMiddleware, minimum_size=500, compresslevel=5)


# ── Global error handlers: every failure uses the standard envelope ──
from app.utils.responses import ApiError


@app.exception_handler(ApiError)
async def api_error_handler(request: Request, exc: ApiError):
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "success": False,
            "data": None,
            "error": {"code": exc.code, "message": exc.message},
        },
    )


@app.exception_handler(Exception)
async def unhandled_error_handler(request: Request, exc: Exception):
    logger.exception("Unhandled error on %s %s", request.method, request.url.path)
    return JSONResponse(
        status_code=500,
        content={
            "success": False,
            "data": None,
            "error": {"code": "INTERNAL_ERROR",
                      "message": "Something went wrong processing this image."},
        },
    )


# ── Security middleware (headers, API-key auth, rate limit, hardening) ──
from app.middleware.security import security_middleware

app.middleware("http")(security_middleware)


# ── Register all route modules ────────────────────────
from app.api.routes import (
    compression, resize, crop, conversion,
    editing, background, enhancement, color,
    metadata, watermark, ocr, ai, hand,
)

for router in [compression.router, resize.router, crop.router, conversion.router,
               editing.router, background.router, enhancement.router, color.router,
               metadata.router, watermark.router, ocr.router, ai.router, hand.router]:
    app.include_router(router)


# ── File serving ──────────────────────────────────────
@app.get("/api/files/{file_id}")
async def serve_file(file_id: str):
    from app.storage.local_storage import storage as st
    path = st.resolve(file_id, output=True)
    if not path:
        path = st.resolve(file_id, output=False)
    if not path:
        return JSONResponse(status_code=404, content={
            "success": False, "data": None,
            "error": {"code": "FILE_NOT_FOUND", "message": "File not found or expired."}
        })
    ext = path.suffix.lower()
    media_map = {
        ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png",
        ".webp": "image/webp", ".gif": "image/gif", ".svg": "image/svg+xml",
        ".bmp": "image/bmp", ".ico": "image/x-icon", ".tiff": "image/tiff",
    }
    return FileResponse(str(path), media_type=media_map.get(ext, "application/octet-stream"))


# ── Health check ──────────────────────────────────────
@app.get("/api/health")
async def health():
    return {"status": "ok", "version": settings.VERSION, "env": settings.APP_ENV}


@app.get("/api/tools")
async def list_tools():
    """List all available tools."""
    from app.api.tools_registry import TOOLS
    return {"tools": TOOLS, "total": len(TOOLS)}


# ── Root ──────────────────────────────────────────────
@app.get("/")
async def root():
    return {"message": "PixelForge API", "docs": "/docs", "health": "/api/health"}