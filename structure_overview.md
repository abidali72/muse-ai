# Muse AI (PixelForge) - Project Structure Overview

## 1. Top-Level Directory Structure

```
muse ai/
├── backend/                    # Python FastAPI backend (PixelForge)
│   ├── app/                    # Main application code
│   │   ├── __init__.py
│   │   ├── main.py             # FastAPI entry point
│   │   ├── config.py           # Pydantic settings
│   │   ├── main.py             # App setup (middleware, routes, lifespan)
│   │   ├── api/                # API routes
│   │   │   ├── __init__.py
│   │   │   ├── routes/         # All route modules (155+ tools)
│   │   │   │   ├── __init__.py
│   │   │   │   ├── ai.py
│   │   │   │   ├── background.py
│   │   │   │   ├── color.py
│   │   │   │   ├── compression.py
│   │   │   │   ├── conversion.py
│   │   │   │   ├── crop.py
│   │   │   │   ├── editing.py
│   │   │   │   ├── hand.py
│   │   │   │   ├── metadata.py
│   │   │   │   ├── ocr.py
│   │   │   │   ├── resize.py
│   │   │   │   └── watermark.py
│   │   │   └── routes/__init__.py
│   │   ├── services/           # Service engines
│   │   │   ├── __init__.py
│   │   │   ├── ai/             # AI-related services
│   │   │   ├── background/     # Background removal/blur/change
│   │   │   ├── color/          # Color adjustment tools
│   │   │   ├── compression/    # JPEG/WebP/PNG/GIF compression
│   │   │   ├── conversion/     # Format conversion
│   │   │   ├── cropping/       # Crop operations
│   │   │   ├── editing/        # Brightness, contrast, filters, text
│   │   │   ├── enhancement/    # Sharpen, denoise, upscale, restoration
│   │   │   ├── hand/           # Hand detection and straightening
│   │   │   ├── metadata/       # EXIF metadata operations
│   │   │   ├── ocr/            # OCR and QR code detection
│   │   │   └── resize/         # Image resizing
│   │   ├── models/             # Pydantic models/schemas
│   │   ├── schemas/            # Request/response schemas
│   │   ├── services/           # Business logic engines
│   │   ├── utils/              # Utilities (files, logging, responses)
│   │   ├── storage/            # Local file storage
│   │   └── middleware/         # Security middleware
│   ├── requirements.txt        # Python dependencies
│   ├── .env.example            # Environment variables template
│   ├── tests/                  # Test files
│   ├── uploads/                # Uploaded images
│   └── outputs/                # Processed image outputs
│
├── image-tools/                # React + Vite + Tailwind frontend
│   ├── src/                    # Source code
│   │   ├── main.tsx           # React root rendering
│   │   ├── App.tsx            # Routing with react-router-dom
│   │   ├── pages/             # Page components (Home, Tools, etc.)
│   │   ├── components/        # UI components (shadcn/ui style)
│   │   │   ├── ui/           # Base components (Button, Card, etc.)
│   │   │   ├── layout/       # Layout, Header, Footer
│   │   │   └── tool/         # Tool-specific components
│   │   ├── hooks/            # Custom hooks (useTheme)
│   │   ├── data/             # Tools list and configs (155+ tools)
│   │   ├── lib/              # Utility functions (cn, formatFileSize)
│   │   └── index.css         # Global styles
│   ├── vite.config.ts        # Vite config with React + Tailwind
│   ├── package.json            # Dependencies (React 19, Tailwind 4)
│   ├── tsconfig.json         # TypeScript config
│   └── dist/                 # Build output
│
├── outputs/                    # Generated image outputs
├── uploads/                    # User uploaded images
├── check_missing.py            # Utility script
├── SECURITY.md                # Security documentation
├── test_backend.py            # Backend test script
├── vite-dev.log               # Development logs
└── various PNG icons and images
```

## 2. Backend Structure

### Python Files & Organization
- **FastAPI application** with automatic API docs (disabled in production)
- **155+ image processing tools** organized into routes
- **Pydantic-based settings** with environment variable support
- **Magic-byte validation** for security (validate content, not filename)
- **SVG sanitization** to prevent XSS attacks

### Key Backend Directories
- `app/api/routes/` - Router modules for each tool category
- `app/services/` - Processing engine implementations
- `app/utils/` - Utility functions (file validation, logging, responses)
- `app/storage/` - Local storage management
- `app/middleware/` - Security middleware

### Performance-Related Configurations
| Setting | Value | Purpose |
|---------|-------|---------|
| `MAX_FILE_SIZE_MB` | 50 | Maximum upload file size |
| `MAX_PIXELS` | 40,000,000 | Decompression bomb guard |
| `MAX_CONCURRENT_JOBS` | 4 | Server concurrency limit |
| `PROCESSING_TIMEOUT_SECONDS` | 300 | Per-job timeout |
| `RATE_LIMIT_PER_MINUTE` | 120 | Requests per minute per IP |
| `FILE_RETENTION_MINUTES` | 60 | Automatic cleanup interval |
| `MAX_UPLOAD_FILES_PER_REQUEST` | 50 | Files per multipart request |
| `MAX_FORM_FIELDS` | 30 | Form field limit |
| `MAX_FORM_VALUE_LENGTH` | 4096 | Individual form value size |

### Optimization Efforts in Backend
1. **Binary search quality control** - Compression engine uses binary search (12 iterations) to find optimal quality that meets target size
2. **Smart format selection** - `smart_optimize()` automatically chooses WebP (with alpha) vs JPEG (photos) for smallest file
3. **GIF optimization** - Shared palette across all frames for animated GIFs
4. **SVG minification** - Strips comments, metadata, empty groups, and trims number precision
5. **File size limits** at both client (50MB) and server levels with magic-byte validation
6. **Rate limiting** - 120 requests/min/IP to prevent abuse
7. **Concurrent job limiting** - Max 4 simultaneous processing jobs
8. **Memory-size guards** - 40MP pixel limit to prevent OOM
9. **Client-side validation** mirroring server limits in `image-tools/src/lib/api.ts`
10. **Magic-byte validation** - Validates actual file content, not just declared extension

### Tech Stack - Backend
- **Framework**: FastAPI (Python)
- **Server**: uvicorn
- **Image Processing**: Pillow (PIL), OpenCV, NumPy
- **Format Support**: JPG, PNG, WebP, GIF, BMP, TIFF, AVIF, HEIC, SVG, ICO
- **OCR**: pytesseract (with automatic tesseract binary location detection)
- **Security**: CORS, API key auth (optional), rate limiting, SVG sanitization
- **Configuration**: Pydantic Settings with .env file support

## 3. Frontend Structure

### React + Vite + Tailwind Configuration
- **React 19** with Vite 8
- **Tailwind CSS 4** with `@tailwindcss/vite` plugin
- **React Router DOM 7** for client-side routing
- **Framer Motion** for page transitions and micro-interactions

### Key Frontend Files
- `vite.config.ts` - Vite config with React plugin and Tailwind
- `src/main.tsx` - React root rendering with StrictMode
- `src/App.tsx` - Routing with 155+ tool pages
- `src/hooks/useTheme.tsx` - Light/dark theme with localStorage persistence
- `src/lib/api.ts` - API client with client-side validation
- `src/lib/utils.ts` - Utility functions (cn, formatFileSize, simulateDelay)
- `src/data/toolsList.ts` - 155+ tool definitions
- `src/data/toolConfigs.ts` - Tool-to-API route mappings
- `src/data/tools.ts` - Tool categories, search, filtering utilities

### Frontend Performance Features
1. **Framer-motion** for staggered enter animations and page transitions
2. **Tailwind CSS** with purge-based optimization (production builds)
3. **Client-side file validation** mirroring server limits (50MB, allowed extensions)
4. **Debounced search** in Home page search input
5. **AnimatePresence** for route transitions with exit animations
6. **CSS variables** for dark mode theming
7. **Memoized tool lookups** via `getToolById()` and `getToolsByCategory()`
8. **Category filtering** with pre-computed tool counts

### Tech Stack - Frontend
- **Framework**: React 19.2.8
- **Build Tool**: Vite 8.2.0
- **CSS**: Tailwind CSS 4.3.3
- **Animations**: Framer Motion 13.1.1
- **Icons**: Lucide React 1.33.0
- **Routing**: React Router DOM 7.18.2
- **State Management**: React Context (useTheme)
- **Utility**: clsx, tailwind-merge for conditional class merging

### Frontend Components Organization
- `components/ui/` - Base UI components (Button, Card, Badge, etc.)
- `components/layout/` - Page layout (Layout, Header, Footer)
- `components/tool/` - Tool-specific components (ToolCard, ToolWorkspace, etc.)
- `pages/` - Page components for navigation
- `data/` - Tools metadata and configurations

## 4. Performance Optimization Summary

### Backend Optimizations
- **Binary search compression**: Finds optimal quality in ≤12 iterations
- **Smart format selection**: Auto-chooses between WebP and JPEG based on image content
- **GIF palette optimization**: Single shared palette for all animated frames
- **SVG minification**: Aggressive removal of editor junk and metadata
- **Input validation**: Magic-byte detection prevents format spoofing
- **Resource limits**: Pixel limits, file size limits, concurrency caps

### Frontend Optimizations
- **Client-side validation**: Mirrors server limits to avoid unnecessary uploads
- **Efficient rerenders**: clsx/tailwind-merge for conditional class rendering
- **Lazy route loading**: React Router code-splitting per page
- **Animation performance**: Framer-motion with optimized spring configurations
- **Dark mode**: CSS variable-based theming without reflows

### Shared Performance Considerations
- **File retention cleanup**: Automatic expired file removal (every 60 min)
- **Rate limiting**: Prevents API abuse at 120 req/min/IP
- **Concurrency control**: Max 4 simultaneous processing jobs
- **Timeout handling**: 300-second per-job timeout