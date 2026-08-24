import { useState, useRef, useCallback, useEffect } from 'react';
import {
  Crop, RotateCw, RotateCcw, FlipHorizontal, FlipVertical,
  Square, Circle, Triangle, Hexagon, Star, Heart,
  Undo2, Redo2, RotateCcw as ResetIcon, Download,
  ZoomIn, ZoomOut, Maximize, Grid3x3, Move,
  Lock, Unlock, Trash2, Eye,
} from 'lucide-react';
import Button from '../ui/Button';
import { useCropCanvas } from '../../hooks/useCropCanvas';
import { uploadAndProcess, getFileUrl, downloadFile } from '../../lib/api';
import { getToolConfig } from '../../data/toolConfigs';

interface CropWorkspaceProps {
  file: File;
  imageUrl: string;
  imageWidth: number;
  imageHeight: number;
  onReset: () => void;
}

const ASPECT_PRESETS = [
  { label: 'Free', value: null },
  { label: '1:1', value: '1:1' },
  { label: '4:3', value: '4:3' },
  { label: '3:4', value: '3:4' },
  { label: '16:9', value: '16:9' },
  { label: '9:16', value: '9:16' },
  { label: '3:2', value: '3:2' },
  { label: '2:3', value: '2:3' },
  { label: '21:9', value: '21:9' },
];

const SOCIAL_PRESETS = [
  { label: 'Instagram Post', ratio: '1:1' },
  { label: 'Instagram Story', ratio: '9:16' },
  { label: 'Facebook Cover', ratio: '2.63:1' },
  { label: 'YouTube Thumb', ratio: '16:9' },
  { label: 'LinkedIn', ratio: '1.91:1' },
  { label: 'Pinterest', ratio: '2:3' },
];

const SHAPES = [
  { id: 'rectangle', label: 'Rectangle', icon: Square },
  { id: 'circle', label: 'Circle', icon: Circle },
  { id: 'triangle', label: 'Triangle', icon: Triangle },
  { id: 'hexagon', label: 'Hexagon', icon: Hexagon },
  { id: 'star', label: 'Star', icon: Star },
  { id: 'heart', label: 'Heart', icon: Heart },
  { id: 'rounded_rectangle', label: 'Rounded', icon: Square },
];

const GUIDE_OPTIONS = [
  { id: 'none', label: 'None' },
  { id: 'thirds', label: 'Rule of Thirds' },
  { id: 'center', label: 'Center Cross' },
  { id: 'golden', label: 'Golden Ratio' },
  { id: 'diagonal', label: 'Diagonal' },
  { id: 'grid', label: 'Grid' },
];

export default function CropWorkspace({ file, imageUrl, imageWidth, imageHeight, onReset }: CropWorkspaceProps) {
  const canvas = useCropCanvas(imageWidth, imageHeight);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [processing, setProcessing] = useState(false);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [resultInfo, setResultInfo] = useState<any>(null);
  const [showExport, setShowExport] = useState(false);
  const [quality, setQuality] = useState(90);
  const [outputFormat, setOutputFormat] = useState('jpg');
  const [keepMetadata, setKeepMetadata] = useState(true);
  const [bgColor, setBgColor] = useState('#ffffff');

  const drawCanvas = useCallback(() => {
    const cvs = canvasRef.current;
    if (!cvs) return;
    const ctx = cvs.getContext('2d');
    if (!ctx) return;

    const container = containerRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    const padding = 40;
    const availW = rect.width - padding * 2;
    const availH = rect.height - padding * 2;
    const scaleX = availW / imageWidth;
    const scaleY = availH / imageHeight;
    const scale = Math.min(scaleX, scaleY, 1) * canvas.zoom;
    const drawW = imageWidth * scale;
    const drawH = imageHeight * scale;
    const offsetX = (rect.width - drawW) / 2 + canvas.panX;
    const offsetY = (rect.height - drawH) / 2 + canvas.panY;

    cvs.width = rect.width;
    cvs.height = rect.height;
    ctx.clearRect(0, 0, cvs.width, cvs.height);

    ctx.save();
    ctx.translate(offsetX, offsetY);

    // Draw image
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      ctx.drawImage(img, 0, 0, drawW, drawH);

      // Draw crop overlay (dim outside area)
      ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
      ctx.fillRect(0, 0, drawW, drawH);

      // Clear crop area
      const cx = canvas.cropBox.x * scale;
      const cy = canvas.cropBox.y * scale;
      const cw = canvas.cropBox.width * scale;
      const ch = canvas.cropBox.height * scale;

      ctx.save();
      ctx.beginPath();
      if (canvas.shape === 'circle') {
        const rx = cw / 2;
        const ry = ch / 2;
        ctx.ellipse(cx + rx, cy + ry, rx, ry, 0, 0, Math.PI * 2);
      } else if (canvas.shape === 'rounded_rectangle') {
        const r = Math.min(20, cw * 0.1, ch * 0.1);
        ctx.roundRect(cx, cy, cw, ch, r);
      } else if (canvas.shape === 'triangle') {
        ctx.moveTo(cx + cw / 2, cy);
        ctx.lineTo(cx, cy + ch);
        ctx.lineTo(cx + cw, cy + ch);
        ctx.closePath();
      } else if (canvas.shape === 'hexagon') {
        const hx = cx + cw / 2;
        const hy = cy + ch / 2;
        const hr = Math.min(cw, ch) / 2;
        for (let i = 0; i < 6; i++) {
          const angle = (Math.PI / 3) * i - Math.PI / 6;
          const px = hx + hr * Math.cos(angle);
          const py = hy + hr * Math.sin(angle);
          i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
        }
        ctx.closePath();
      } else if (canvas.shape === 'star') {
        const sx = cx + cw / 2;
        const sy = cy + ch / 2;
        const outer = Math.min(cw, ch) / 2;
        const inner = outer * 0.4;
        for (let i = 0; i < 10; i++) {
          const angle = (Math.PI / 5) * i - Math.PI / 2;
          const r = i % 2 === 0 ? outer : inner;
          const px = sx + r * Math.cos(angle);
          const py = sy + r * Math.sin(angle);
          i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
        }
        ctx.closePath();
      } else {
        ctx.rect(cx, cy, cw, ch);
      }
      ctx.clip();
      ctx.drawImage(img, 0, 0, drawW, drawH);
      ctx.restore();

      // Draw crop border
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.setLineDash([]);
      ctx.strokeRect(cx, cy, cw, ch);

      // Draw corner handles
      const handles = [
        { x: cx, y: cy, cursor: 'nw-resize' },
        { x: cx + cw, y: cy, cursor: 'ne-resize' },
        { x: cx, y: cy + ch, cursor: 'sw-resize' },
        { x: cx + cw, y: cy + ch, cursor: 'se-resize' },
      ];
      handles.forEach(h => {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(h.x - 5, h.y - 5, 10, 10);
        ctx.strokeStyle = '#6366f1';
        ctx.lineWidth = 1;
        ctx.strokeRect(h.x - 5, h.y - 5, 10, 10);
      });

      // Draw edge handles
      const edgeHandles = [
        { x: cx + cw / 2, y: cy },
        { x: cx + cw / 2, y: cy + ch },
        { x: cx, y: cy + ch / 2 },
        { x: cx + cw, y: cy + ch / 2 },
      ];
      edgeHandles.forEach(h => {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(h.x - 4, h.y - 4, 8, 8);
      });

      // Draw guides
      if (canvas.showGuides === 'thirds') {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
        ctx.lineWidth = 1;
        ctx.setLineDash([5, 5]);
        for (let i = 1; i <= 2; i++) {
          ctx.beginPath();
          ctx.moveTo(cx + (cw * i) / 3, cy);
          ctx.lineTo(cx + (cw * i) / 3, cy + ch);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(cx, cy + (ch * i) / 3);
          ctx.lineTo(cx + cw, cy + (ch * i) / 3);
          ctx.stroke();
        }
        ctx.setLineDash([]);
      } else if (canvas.showGuides === 'center') {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
        ctx.lineWidth = 1;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(cx + cw / 2, cy);
        ctx.lineTo(cx + cw / 2, cy + ch);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(cx, cy + ch / 2);
        ctx.lineTo(cx + cw, cy + ch / 2);
        ctx.stroke();
        ctx.setLineDash([]);
      } else if (canvas.showGuides === 'golden') {
        ctx.strokeStyle = 'rgba(255, 200, 0, 0.5)';
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 3]);
        const phi = 1.618;
        for (let i = 1; i <= 2; i++) {
          const gx = cx + cw / (phi * i);
          ctx.beginPath(); ctx.moveTo(gx, cy); ctx.lineTo(gx, cy + ch); ctx.stroke();
          const gy = cy + ch / (phi * i);
          ctx.beginPath(); ctx.moveTo(cx, gy); ctx.lineTo(cx + cw, gy); ctx.stroke();
        }
        ctx.setLineDash([]);
      } else if (canvas.showGuides === 'grid') {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.lineWidth = 0.5;
        const step = 50 * scale;
        for (let gx = cx; gx <= cx + cw; gx += step) {
          ctx.beginPath(); ctx.moveTo(gx, cy); ctx.lineTo(gx, cy + ch); ctx.stroke();
        }
        for (let gy = cy; gy <= cy + ch; gy += step) {
          ctx.beginPath(); ctx.moveTo(cx, gy); ctx.lineTo(cx + cw, gy); ctx.stroke();
        }
      } else if (canvas.showGuides === 'diagonal') {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
        ctx.lineWidth = 1;
        ctx.setLineDash([5, 5]);
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + cw, cy + ch); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(cx + cw, cy); ctx.lineTo(cx, cy + ch); ctx.stroke();
        ctx.setLineDash([]);
      }

      // Draw dimension labels
      ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
      ctx.fillRect(cx + cw / 2 - 40, cy - 22, 80, 18);
      ctx.fillStyle = '#ffffff';
      ctx.font = '11px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`${canvas.cropBox.width} x ${canvas.cropBox.height}`, cx + cw / 2, cy - 8);

      ctx.restore();
    };
    img.src = imageUrl;
  }, [canvas, imageUrl, imageWidth, imageHeight]);

  useEffect(() => {
    drawCanvas();
  }, [drawCanvas]);

  useEffect(() => {
    const handleResize = () => drawCanvas();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [drawCanvas]);

  // Mouse interaction
  const handleMouseDown = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const cvs = canvasRef.current;
    if (!cvs) return;
    const rect = cvs.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const scale = Math.min((rect.width - 80) / imageWidth, (rect.height - 80) / imageHeight, 1) * canvas.zoom;
    const offsetX = (rect.width - imageWidth * scale) / 2 + canvas.panX;
    const offsetY = (rect.height - imageHeight * scale) / 2 + canvas.panY;
    const imgX = (mx - offsetX) / scale;
    const imgY = (my - offsetY) / scale;

    const cx = canvas.cropBox.x;
    const cy = canvas.cropBox.y;
    const cw = canvas.cropBox.width;
    const ch = canvas.cropBox.height;

    // Check handles (8px hit area)
    const handles = [
      { name: 'nw', hx: cx, hy: cy },
      { name: 'ne', hx: cx + cw, hy: cy },
      { name: 'sw', hx: cx, hy: cy + ch },
      { name: 'se', hx: cx + cw, hy: cy + ch },
      { name: 'n', hx: cx + cw / 2, hy: cy },
      { name: 's', hx: cx + cw / 2, hy: cy + ch },
      { name: 'w', hx: cx, hy: cy + ch / 2 },
      { name: 'e', hx: cx + cw, hy: cy + ch / 2 },
    ];
    for (const h of handles) {
      if (Math.abs(imgX - h.hx) < 12 / scale && Math.abs(imgY - h.hy) < 12 / scale) {
        canvas.setActiveHandle(h.name);
        canvas.dragRef.current = { startX: imgX, startY: imgY, startCrop: { ...canvas.cropBox } };
        return;
      }
    }

    // Check if inside crop box (drag)
    if (imgX >= cx && imgX <= cx + cw && imgY >= cy && imgY <= cy + ch) {
      canvas.setActiveHandle('move');
      canvas.dragRef.current = { startX: imgX, startY: imgY, startCrop: { ...canvas.cropBox } };
      return;
    }

    // Click outside: resize crop to click area
    canvas.setActiveHandle(null);
  }, [canvas, imageWidth, imageHeight]);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!canvas.activeHandle) return;
    const cvs = canvasRef.current;
    if (!cvs) return;
    const rect = cvs.getBoundingClientRect();
    const scale = Math.min((rect.width - 80) / imageWidth, (rect.height - 80) / imageHeight, 1) * canvas.zoom;
    const offsetX = (rect.width - imageWidth * scale) / 2 + canvas.panX;
    const offsetY = (rect.height - imageHeight * scale) / 2 + canvas.panY;
    const imgX = (e.clientX - rect.left - offsetX) / scale;
    const imgY = (e.clientY - rect.top - offsetY) / scale;
    const { startX, startY, startCrop } = canvas.dragRef.current;
    if (!startCrop) return;

    const dx = imgX - startX;
    const dy = imgY - startY;

    if (canvas.activeHandle === 'move') {
      canvas.setCropFromValues({
        x: Math.round(Math.max(0, Math.min(imageWidth - startCrop.width, startCrop.x + dx))),
        y: Math.round(Math.max(0, Math.min(imageHeight - startCrop.height, startCrop.y + dy))),
      });
    } else {
      canvas.resizeCrop(canvas.activeHandle, dx, dy);
    }
  }, [canvas, imageWidth, imageHeight]);

  const handleMouseUp = useCallback(() => {
    canvas.setActiveHandle(null);
  }, [canvas]);

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const step = e.shiftKey ? 10 : 1;
      switch (e.key) {
        case 'ArrowLeft': e.preventDefault(); canvas.moveCrop(-step, 0); break;
        case 'ArrowRight': e.preventDefault(); canvas.moveCrop(step, 0); break;
        case 'ArrowUp': e.preventDefault(); canvas.moveCrop(0, -step); break;
        case 'ArrowDown': e.preventDefault(); canvas.moveCrop(0, step); break;
        case '+': case '=': e.preventDefault(); canvas.zoomIn(); break;
        case '-': e.preventDefault(); canvas.zoomOut(); break;
        case 'r': if (!e.ctrlKey && !e.metaKey) { canvas.setRotation(r => r + 90); } break;
        case 'h': if (!e.ctrlKey && !e.metaKey) { canvas.setFlipH(f => !f); } break;
        case 'v': if (!e.ctrlKey && !e.metaKey) { canvas.setFlipV(f => !f); } break;
        case 'z': if (e.ctrlKey || e.metaKey) { e.preventDefault(); canvas.undo(); } break;
        case 'y': if (e.ctrlKey || e.metaKey) { e.preventDefault(); canvas.redo(); } break;
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [canvas]);

  const handleProcess = async () => {
    setProcessing(true);
    try {
      const config = getToolConfig('advanced-cropper');
      if (!config) return;
      const result = await uploadAndProcess(config.route, file, {
        x: String(canvas.cropBox.x),
        y: String(canvas.cropBox.y),
        width: String(canvas.cropBox.width),
        height: String(canvas.cropBox.height),
        rotation: String(canvas.rotation),
        flip_h: String(canvas.flipH),
        flip_v: String(canvas.flipV),
        shape: canvas.shape,
        aspect_ratio: canvas.aspectRatio || '',
        border_radius: '0',
        quality: String(quality),
        output_format: outputFormat,
      });
      if (result.success && result.data) {
        setResultUrl(getFileUrl(result.data.file_id));
        setResultInfo(result.data);
      }
    } catch (err) {
      console.error('Crop failed:', err);
    } finally {
      setProcessing(false);
    }
  };

  const handleDownload = async () => {
    if (!resultUrl) return;
    const link = document.createElement('a');
    link.href = resultUrl;
    link.download = `cropped-${file.name}`;
    link.click();
  };

  return (
    <div className="flex flex-col h-[70vh] min-h-[500px] rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-200 px-4 py-2 dark:border-gray-800">
        <div className="flex items-center gap-2">
          <Crop className="h-5 w-5 text-indigo-500" />
          <span className="font-semibold text-gray-900 dark:text-white">Advanced Cropper</span>
        </div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="sm" onClick={canvas.undo} disabled={!canvas.canUndo}>
            <Undo2 className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={canvas.redo} disabled={!canvas.canRedo}>
            <Redo2 className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={canvas.reset}>
            <ResetIcon className="h-4 w-4" />
          </Button>
          <div className="w-px h-6 bg-gray-200 dark:bg-gray-700 mx-2" />
          <Button variant="ghost" size="sm" onClick={canvas.zoomOut}>
            <ZoomOut className="h-4 w-4" />
          </Button>
          <span className="text-xs text-gray-500 dark:text-gray-400 w-12 text-center">{Math.round(canvas.zoom * 100)}%</span>
          <Button variant="ghost" size="sm" onClick={canvas.zoomIn}>
            <ZoomIn className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={canvas.fitToScreen}>
            <Maximize className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Main workspace */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left toolbar */}
        <div className="w-12 border-r border-gray-200 dark:border-gray-800 flex flex-col items-center py-2 gap-1">
          <button onClick={() => canvas.setActiveHandle(null)}
            className={`p-1.5 rounded-lg ${!canvas.shape || canvas.shape === 'rectangle' ? 'bg-indigo-100 text-indigo-600 dark:bg-indigo-900/30' : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800'}`}
            title="Crop">
            <Crop className="h-4 w-4" />
          </button>
          <button onClick={() => canvas.setRotation(r => r - 90)}
            className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800" title="Rotate Left">
            <RotateCcw className="h-4 w-4" />
          </button>
          <button onClick={() => canvas.setRotation(r => r + 90)}
            className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800" title="Rotate Right">
            <RotateCw className="h-4 w-4" />
          </button>
          <button onClick={() => canvas.setFlipH(f => !f)}
            className={`p-1.5 rounded-lg ${canvas.flipH ? 'bg-indigo-100 text-indigo-600' : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800'}`}
            title="Flip Horizontal">
            <FlipHorizontal className="h-4 w-4" />
          </button>
          <button onClick={() => canvas.setFlipV(f => !f)}
            className={`p-1.5 rounded-lg ${canvas.flipV ? 'bg-indigo-100 text-indigo-600' : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800'}`}
            title="Flip Vertical">
            <FlipVertical className="h-4 w-4" />
          </button>
          <div className="w-6 h-px bg-gray-200 dark:bg-gray-700 my-1" />
          {SHAPES.map(s => (
            <button key={s.id} onClick={() => canvas.setShape(s.id)}
              className={`p-1.5 rounded-lg ${canvas.shape === s.id ? 'bg-indigo-100 text-indigo-600 dark:bg-indigo-900/30' : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800'}`}
              title={s.label}>
              <s.icon className="h-4 w-4" />
            </button>
          ))}
          <div className="w-6 h-px bg-gray-200 dark:bg-gray-700 my-1" />
          <button onClick={() => canvas.setShowGrid(g => g === 'none' ? 'thirds' : 'none')}
            className={`p-1.5 rounded-lg ${canvas.showGuides !== 'none' ? 'bg-indigo-100 text-indigo-600' : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800'}`}
            title="Guides">
            <Grid3x3 className="h-4 w-4" />
          </button>
        </div>

        {/* Canvas area */}
        <div ref={containerRef} className="flex-1 relative bg-gray-50 dark:bg-gray-950">
          <canvas ref={canvasRef} className="absolute inset-0 cursor-crosshair"
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
          />
          {/* Processing overlay */}
          {processing && (
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-10">
              <div className="bg-white dark:bg-gray-800 rounded-xl p-6 text-center shadow-xl">
                <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto" />
                <p className="mt-3 text-sm text-gray-600 dark:text-gray-300">Processing crop...</p>
              </div>
            </div>
          )}
        </div>

        {/* Right settings panel */}
        <div className="w-64 border-l border-gray-200 dark:border-gray-800 overflow-y-auto p-3 space-y-4">
          {/* Dimensions */}
          <div>
            <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase mb-2">Dimensions</h3>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs text-gray-500 dark:text-gray-400">X</label>
                <input type="number" value={canvas.cropBox.x}
                  onChange={e => canvas.setCropFromValues({ x: +e.target.value })}
                  className="w-full px-2 py-1 text-sm border rounded dark:border-gray-700 dark:bg-gray-800 dark:text-white" />
              </div>
              <div>
                <label className="text-xs text-gray-500 dark:text-gray-400">Y</label>
                <input type="number" value={canvas.cropBox.y}
                  onChange={e => canvas.setCropFromValues({ y: +e.target.value })}
                  className="w-full px-2 py-1 text-sm border rounded dark:border-gray-700 dark:bg-gray-800 dark:text-white" />
              </div>
              <div>
                <label className="text-xs text-gray-500 dark:text-gray-400">Width</label>
                <input type="number" value={canvas.cropBox.width}
                  onChange={e => canvas.setCropFromValues({ width: +e.target.value })}
                  className="w-full px-2 py-1 text-sm border rounded dark:border-gray-700 dark:bg-gray-800 dark:text-white" />
              </div>
              <div>
                <label className="text-xs text-gray-500 dark:text-gray-400">Height</label>
                <input type="number" value={canvas.cropBox.height}
                  onChange={e => canvas.setCropFromValues({ height: +e.target.value })}
                  className="w-full px-2 py-1 text-sm border rounded dark:border-gray-700 dark:bg-gray-800 dark:text-white" />
              </div>
            </div>
          </div>

          {/* Rotation */}
          <div>
            <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase mb-2">Rotation</h3>
            <input type="range" min={-180} max={180} value={canvas.rotation}
              onChange={e => canvas.setRotation(+e.target.value)}
              className="w-full" />
            <div className="text-center text-xs text-gray-500">{canvas.rotation}°</div>
          </div>

          {/* Aspect Ratio */}
          <div>
            <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase mb-2">Aspect Ratio</h3>
            <div className="flex flex-wrap gap-1">
              {ASPECT_PRESETS.map(p => (
                <button key={p.label} onClick={() => canvas.setAspectRatio(p.value)}
                  className={`px-2 py-1 text-xs rounded border ${
                    canvas.aspectRatio === p.value
                      ? 'bg-indigo-100 border-indigo-300 text-indigo-700 dark:bg-indigo-900/30 dark:border-indigo-600'
                      : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'
                  }`}>
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Guides */}
          <div>
            <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase mb-2">Composition Guide</h3>
            <div className="flex flex-wrap gap-1">
              {GUIDE_OPTIONS.map(g => (
                <button key={g.id} onClick={() => canvas.setShowGuides(g.id)}
                  className={`px-2 py-1 text-xs rounded border ${
                    canvas.showGuides === g.id
                      ? 'bg-indigo-100 border-indigo-300 text-indigo-700 dark:bg-indigo-900/30 dark:border-indigo-600'
                      : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400'
                  }`}>
                  {g.label}
                </button>
              ))}
            </div>
          </div>

          {/* Export Settings */}
          <div>
            <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase mb-2">Export</h3>
            <div className="space-y-2">
              <select value={outputFormat} onChange={e => setOutputFormat(e.target.value)}
                className="w-full px-2 py-1 text-sm border rounded dark:border-gray-700 dark:bg-gray-800 dark:text-white">
                <option value="jpg">JPEG</option>
                <option value="png">PNG</option>
                <option value="webp">WebP</option>
                <option value="avif">AVIF</option>
              </select>
              <div>
                <label className="text-xs text-gray-500">Quality: {quality}%</label>
                <input type="range" min={1} max={100} value={quality}
                  onChange={e => setQuality(+e.target.value)}
                  className="w-full" />
              </div>
            </div>
          </div>

          {/* Process button */}
          <Button onClick={handleProcess} disabled={processing} className="w-full">
            {processing ? 'Processing...' : 'Apply Crop'}
          </Button>

          {/* Result */}
          {resultUrl && (
            <div className="space-y-2">
              <div className="rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700">
                <img src={resultUrl} alt="Cropped" className="w-full" />
              </div>
              {resultInfo && (
                <div className="text-xs text-gray-500 dark:text-gray-400 space-y-0.5">
                  <div>Output: {resultInfo.output_width} x {resultInfo.output_height}</div>
                </div>
              )}
              <Button onClick={handleDownload} variant="secondary" className="w-full" size="sm">
                <Download className="h-4 w-4 mr-1" /> Download
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
