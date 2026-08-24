import { useState, useCallback, useRef, useEffect } from 'react';

export interface CropBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface CropState {
  cropBox: CropBox;
  rotation: number;
  flipH: boolean;
  flipV: boolean;
  shape: string;
  aspectRatio: string | null;
  zoom: number;
  panX: number;
  panY: number;
}

const SNAP_THRESHOLD = 8;
const MIN_CROP_SIZE = 20;

function snapToCenter(val: number, center: number, threshold = SNAP_THRESHOLD): number | null {
  if (Math.abs(val - center) < threshold) return center;
  return null;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export function useCropCanvas(imageWidth: number, imageHeight: number) {
  const [cropBox, setCropBox] = useState<CropBox>({
    x: Math.round(imageWidth * 0.1),
    y: Math.round(imageHeight * 0.1),
    width: Math.round(imageWidth * 0.8),
    height: Math.round(imageHeight * 0.8),
  });
  const [rotation, setRotation] = useState(0);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  const [shape, setShape] = useState('rectangle');
  const [aspectRatio, setAspectRatio] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [panX, setPanX] = useState(0);
  const [panY, setPanY] = useState(0);
  const [history, setHistory] = useState<CropState[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [snapToGrid, setSnapToGrid] = useState(false);
  const [showGuides, setShowGuides] = useState('none');
  const [activeHandle, setActiveHandle] = useState<string | null>(null);
  const dragRef = useRef({ startX: 0, startY: 0, startCrop: null as CropBox | null });

  const pushHistory = useCallback((state: CropState) => {
    setHistory(prev => {
      const trimmed = prev.slice(0, historyIndex + 1);
      return [...trimmed, state];
    });
    setHistoryIndex(prev => prev + 1);
  }, [historyIndex]);

  const undo = useCallback(() => {
    if (historyIndex > 0) {
      const prev = history[historyIndex - 1];
      setCropBox(prev.cropBox);
      setRotation(prev.rotation);
      setFlipH(prev.flipH);
      setFlipV(prev.flipV);
      setShape(prev.shape);
      setAspectRatio(prev.aspectRatio);
      setHistoryIndex(historyIndex - 1);
    }
  }, [history, historyIndex]);

  const redo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      const next = history[historyIndex + 1];
      setCropBox(next.cropBox);
      setRotation(next.rotation);
      setFlipH(next.flipH);
      setFlipV(next.flipV);
      setShape(next.shape);
      setAspectRatio(next.aspectRatio);
      setHistoryIndex(historyIndex + 1);
    }
  }, [history, historyIndex]);

  const reset = useCallback(() => {
    const initial: CropBox = { x: 0, y: 0, width: imageWidth, height: imageHeight };
    setCropBox(initial);
    setRotation(0);
    setFlipH(false);
    setFlipV(false);
    setShape('rectangle');
    setAspectRatio(null);
    setZoom(1);
    setPanX(0);
    setPanY(0);
  }, [imageWidth, imageHeight]);

  const applyAspectRatio = useCallback((ratio: string | null) => {
    setAspectRatio(ratio);
    if (!ratio) return;
    const parts = ratio.split(':').map(Number);
    if (parts.length !== 2 || parts.some(isNaN)) return;
    const ar = parts[0] / parts[1];
    const cx = cropBox.x + cropBox.width / 2;
    const cy = cropBox.y + cropBox.height / 2;
    let newW = cropBox.width;
    let newH = newW / ar;
    if (newH > cropBox.height) {
      newH = cropBox.height;
      newW = newH * ar;
    }
    setCropBox({
      x: clamp(cx - newW / 2, 0, imageWidth - newW),
      y: clamp(cy - newH / 2, 0, imageHeight - newH),
      width: Math.round(newW),
      height: Math.round(newH),
    });
  }, [cropBox, imageWidth, imageHeight]);

  const moveCrop = useCallback((dx: number, dy: number) => {
    setCropBox(prev => ({
      ...prev,
      x: clamp(prev.x + dx, 0, imageWidth - prev.width),
      y: clamp(prev.y + dy, 0, imageHeight - prev.height),
    }));
  }, [imageWidth, imageHeight]);

  const resizeCrop = useCallback((handle: string, dx: number, dy: number) => {
    setCropBox(prev => {
      let { x, y, width, height } = prev;
      if (handle.includes('n')) { y += dy; height -= dy; }
      if (handle.includes('s')) { height += dy; }
      if (handle.includes('w')) { x += dx; width -= dx; }
      if (handle.includes('e')) { width += dx; }
      width = Math.max(MIN_CROP_SIZE, width);
      height = Math.max(MIN_CROP_SIZE, height);
      x = clamp(x, 0, imageWidth - width);
      y = clamp(y, 0, imageHeight - height);
      return { ...prev, x: Math.round(x), y: Math.round(y), width: Math.round(width), height: Math.round(height) };
    });
  }, [imageWidth, imageHeight]);

  const setCropFromValues = useCallback((vals: Partial<CropBox>) => {
    setCropBox(prev => ({
      ...prev,
      ...vals,
      x: clamp(vals.x ?? prev.x, 0, imageWidth - (vals.width ?? prev.width)),
      y: clamp(vals.y ?? prev.y, 0, imageHeight - (vals.height ?? prev.height)),
      width: Math.max(MIN_CROP_SIZE, vals.width ?? prev.width),
      height: Math.max(MIN_CROP_SIZE, vals.height ?? prev.height),
    }));
  }, [imageWidth, imageHeight]);

  const zoomIn = useCallback(() => setZoom(z => Math.min(5, z * 1.2)), []);
  const zoomOut = useCallback(() => setZoom(z => Math.max(0.1, z / 1.2)), []);
  const fitToScreen = useCallback(() => { setZoom(1); setPanX(0); setPanY(0); }, []);

  return {
    cropBox, setCropBox: setCropFromValues,
    rotation, setRotation,
    flipH, setFlipH, flipV, setFlipV,
    shape, setShape,
    aspectRatio, setAspectRatio: applyAspectRatio,
    zoom, zoomIn, zoomOut, fitToScreen,
    panX, panY, setPanX, setPanY,
    moveCrop, resizeCrop, activeHandle, setActiveHandle,
    dragRef, snapToGrid, setSnapToGrid,
    showGuides, setShowGuides,
    undo, redo, reset, canUndo: historyIndex > 0, canRedo: historyIndex < history.length - 1,
  };
}
