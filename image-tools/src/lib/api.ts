/**
 * API client for the PixelForge backend.
 */

const API_BASE = 'http://localhost:8001';

// Client-side validation limits (mirror backend limits)
const MAX_FILE_SIZE_MB = 50;
const MAX_BATCH_FILES = 50;
const ALLOWED_EXTENSIONS = new Set([
  'jpg', 'jpeg', 'png', 'webp', 'gif', 'bmp', 'tiff', 'tif',
  'svg', 'avif', 'heic', 'heif',
]);

export interface ApiResponse {
  success: boolean;
  data?: any;
  error?: { code: string; message: string };
}

function validateFile(file: File): string | null {
  if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
    return `File "${file.name}" exceeds the ${MAX_FILE_SIZE_MB} MB limit.`;
  }
  const ext = file.name.split('.').pop()?.toLowerCase() || '';
  if (!ALLOWED_EXTENSIONS.has(ext)) {
    return `File "${file.name}" has an unsupported format.`;
  }
  return null;
}

export async function uploadAndProcess(
  route: string,
  file: File,
  extraFields: Record<string, string | number | boolean> = {}
): Promise<ApiResponse> {
  const err = validateFile(file);
  if (err) {
    return { success: false, error: { code: 'CLIENT_VALIDATION', message: err } };
  }

  const formData = new FormData();
  formData.append('file', file);
  for (const [key, value] of Object.entries(extraFields)) {
    formData.append(key, String(value));
  }

  const resp = await fetch(`${API_BASE}${route}`, {
    method: 'POST',
    body: formData,
  });

  if (!resp.ok) {
    const body = await resp.json().catch(() => null);
    return {
      success: false,
      error: body?.error || { code: 'HTTP_ERROR', message: `HTTP ${resp.status}` },
    };
  }

  return resp.json();
}

export async function uploadMultiple(
  route: string,
  files: File[],
  extraFields: Record<string, string | number | boolean> = {}
): Promise<ApiResponse> {
  if (files.length > MAX_BATCH_FILES) {
    return {
      success: false,
      error: { code: 'CLIENT_VALIDATION', message: `Maximum ${MAX_BATCH_FILES} files per request.` },
    };
  }
  for (const f of files) {
    const err = validateFile(f);
    if (err) {
      return { success: false, error: { code: 'CLIENT_VALIDATION', message: err } };
    }
  }

  const formData = new FormData();
  for (const f of files) {
    formData.append('files', f);
  }
  for (const [key, value] of Object.entries(extraFields)) {
    formData.append(key, String(value));
  }

  const resp = await fetch(`${API_BASE}${route}`, {
    method: 'POST',
    body: formData,
  });

  if (!resp.ok) {
    const body = await resp.json().catch(() => null);
    return {
      success: false,
      error: body?.error || { code: 'HTTP_ERROR', message: `HTTP ${resp.status}` },
    };
  }

  return resp.json();
}

export async function downloadFile(fileId: string): Promise<Blob | null> {
  try {
    const resp = await fetch(`${API_BASE}/api/files/${fileId}`);
    if (!resp.ok) return null;
    return resp.blob();
  } catch {
    return null;
  }
}

export function getFileUrl(fileId: string): string {
  return `${API_BASE}/api/files/${fileId}`;
}

export async function fetchJson(route: string): Promise<ApiResponse> {
  try {
    const resp = await fetch(`${API_BASE}${route}`);
    return resp.json();
  } catch (e: any) {
    return { success: false, error: { code: 'FETCH_ERROR', message: e.message } };
  }
}