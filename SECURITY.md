# Security Hardening — PixelForge / PixelTools

This document summarizes the security controls implemented across the backend and frontend.

## Backend (FastAPI)

### Authentication
- **Optional API key** (`API_KEY` env var). When set, all `/api/*` requests (except `/api/health`) must include the `X-API-Key` header.
- Constant-time comparison (`hmac.compare_digest`) prevents timing attacks.

### Rate Limiting
- In-memory sliding-window rate limiter per IP (default 120 req/min).
- Honors `X-Forwarded-For` only when `TRUST_PROXY_HEADERS=true` (prevents spoofing).

### Security Headers
Applied to every response:
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `Referrer-Policy: no-referrer`
- `Permissions-Policy` (camera/mic/geo/payment/usb disabled)
- `Cross-Origin-Opener-Policy: same-origin`
- `Cross-Origin-Resource-Policy: same-origin`
- `Cache-Control: no-store`

### Upload Hardening
- **Magic-byte sniffing** — format detected from content, never from filename/MIME.
- **Size cap** (default 50 MB) with overflow detection.
- **SVG sanitization** — rejects scripts, event handlers, `javascript:`/`vbscript:` URIs, external references, `<foreignObject>`, `<iframe>`, `<object>`, `<embed>`, `<link>`, `<meta>`, `<style>`, `<use>`.
- **Filename sanitization** — strips path separators and control chars.

### Path Traversal Protection
- File IDs validated against a strict `^[0-9a-f]{16}$` regex.
- Resolved paths verified to stay inside the storage directory.
- Writes refused outside the upload/output directories.

### Command Injection Protection
- OCR `language`, `mode`, and `preprocess` parameters validated against allowlists before being passed to the Tesseract CLI.

### Decompression Bomb Protection
- Pillow `MAX_IMAGE_PIXELS` set (40 MP).
- Dimension limits enforced (10000×10000).

### CORS
- Locked to explicit origins (no wildcard).
- Methods restricted to `GET`, `POST`.
- Headers restricted to `Content-Type`, `X-API-Key`, `X-Request-ID`.

### Production Hardening
- Interactive docs (`/docs`, `/redoc`, `/openapi.json`) disabled in production.
- Generic error messages (no stack traces leaked).

## Frontend (React + Vite)

### Content Security Policy
- `default-src 'self'`
- `script-src 'self'`
- `style-src 'self' 'unsafe-inline' https://fonts.googleapis.com`
- `font-src 'self' https://fonts.gstatic.com`
- `img-src 'self' data: blob: http://localhost:8001`
- `connect-src 'self' http://localhost:8001`
- `frame-ancestors 'none'`

### Security Headers (dev/preview server)
- Same header set as backend via Vite config.

### Client-Side Validation
- File size (50 MB) and extension allowlist checked before upload.
- Batch count capped at 50 files.

## Configuration
Copy `backend/.env.example` to `backend/.env` and set:
- `API_KEY` — set a strong random value to enable auth.
- `TRUST_PROXY_HEADERS` — enable only behind a trusted reverse proxy.
- `CORS_ORIGINS` — restrict to your actual frontend origin(s).

## Recommended Deployment
- Run behind a reverse proxy (nginx/Caddy) with TLS.
- Set `APP_ENV=production`.
- Set a strong `API_KEY`.
- Keep `TRUST_PROXY_HEADERS=false` unless behind a trusted proxy.