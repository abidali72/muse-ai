import { useState } from 'react';
import { Maximize2, Target, Printer, Camera, RotateCcw, ArrowUpDown, Download } from 'lucide-react';
import Button from '../ui/Button';
import { uploadAndProcess, getFileUrl } from '../../lib/api';

const SOCIAL = [
  { label: 'Instagram Post', w: 1080, h: 1080 },
  { label: 'Instagram Story', w: 1080, h: 1920 },
  { label: 'Facebook Post', w: 1200, h: 630 },
  { label: 'YouTube Thumb', w: 1280, h: 720 },
  { label: 'X/Twitter', w: 1200, h: 675 },
  { label: 'LinkedIn', w: 1200, h: 627 },
  { label: 'Pinterest', w: 1000, h: 1500 },
  { label: 'TikTok', w: 1080, h: 1920 },
];

const PERCENTS = [10, 25, 50, 75, 100, 125, 150, 200, 400];

const TARGETS = [
  { label: '500 KB', v: 500 },
  { label: '1 MB', v: 1024 },
  { label: '2 MB', v: 2048 },
  { label: '5 MB', v: 5120 },
];

type Mode = 'dimensions' | 'percentage' | 'target-size' | 'print' | 'social';
type Fit = 'contain' | 'cover' | 'stretch';
type Format = 'jpg' | 'png' | 'webp';
type Unit = 'in' | 'cm' | 'mm';

interface ResizeWorkspaceProps {
  file: File;
  imageUrl: string;
  imageWidth: number;
  imageHeight: number;
  onReset: () => void;
}

export default function ResizeWorkspace({ file, imageUrl, imageWidth, imageHeight, onReset }: ResizeWorkspaceProps) {
  const [mode, setMode] = useState<Mode>('dimensions');
  const [processing, setProcessing] = useState(false);
  const [resultUrl, setResultUrl] = useState<string | null>(null);

  const [w, setW] = useState(imageWidth);
  const [h, setH] = useState(imageHeight);
  const [lock, setLock] = useState(true);
  const [fit, setFit] = useState<Fit>('contain');
  const [pct, setPct] = useState(100);
  const [targetKB, setTargetKB] = useState(500);
  const [fmt, setFmt] = useState<Format>('jpg');
  const [pw, setPw] = useState(imageWidth);
  const [ph, setPh] = useState(imageHeight);
  const [unit, setUnit] = useState<Unit>('in');
  const [dpi, setDpi] = useState(300);

  const aspect = imageWidth / imageHeight;

  const onW = (val: number) => {
    setW(val);
    if (lock) setH(Math.round(val / aspect));
  };

  const onH = (val: number) => {
    setH(val);
    if (lock) setW(Math.round(val * aspect));
  };

  const onPct = (val: number) => {
    setPct(val);
    setW(Math.round(imageWidth * val / 100));
    setH(Math.round(imageHeight * val / 100));
  };

  const process = async () => {
    setProcessing(true);
    try {
      let route = '';
      let params: Record<string, string | number | boolean> = {};

      switch (mode) {
        case 'dimensions':
          route = '/api/resize/resize-custom';
          params = { width: w, height: h, fit };
          break;
        case 'percentage':
          route = '/api/resize/resize-percentage';
          params = { percentage: pct };
          break;
        case 'target-size':
          route = '/api/resize/target-size';
          params = { target_size_kb: targetKB, output_format: fmt };
          break;
        case 'print':
          route = '/api/resize/print';
          params = { width: pw, height: ph, unit, dpi };
          break;
        case 'social':
          route = '/api/resize/resize-custom';
          params = { width: w, height: h, fit };
          break;
      }

      const result = await uploadAndProcess(route, file, params);
      if (result.success && result.data) {
        setResultUrl(getFileUrl(result.data.file_id));
      }
    } catch (err) {
      console.error('Resize failed:', err);
    } finally {
      setProcessing(false);
    }
  };

  const download = () => {
    if (!resultUrl) return;
    const a = document.createElement('a');
    a.href = resultUrl;
    a.download = `resized-${mode}.${fmt}`;
    a.click();
  };

  const modes: { key: Mode; label: string; icon: React.ReactNode }[] = [
    { key: 'dimensions', label: 'Dimensions', icon: <Maximize2 size={18} /> },
    { key: 'percentage', label: 'Percentage', icon: <ArrowUpDown size={18} /> },
    { key: 'target-size', label: 'Target Size', icon: <Target size={18} /> },
    { key: 'print', label: 'Print', icon: <Printer size={18} /> },
    { key: 'social', label: 'Social Media', icon: <Camera size={18} /> },
  ];

  return (
    <div className="relative flex h-full rounded-xl overflow-hidden bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700">
      {/* Left sidebar - mode selection */}
      <div className="w-48 shrink-0 bg-zinc-50 dark:bg-zinc-800 border-r border-zinc-200 dark:border-zinc-700 p-3 flex flex-col gap-1">
        <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-2 px-2">
          Resize Mode
        </p>
        {modes.map((m) => (
          <button
            key={m.key}
            onClick={() => {
              setMode(m.key);
              setResultUrl(null);
            }}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              mode === m.key
                ? 'bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300'
                : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-700'
            }`}
          >
            {m.icon}
            {m.label}
          </button>
        ))}

        <div className="mt-auto pt-3 border-t border-zinc-200 dark:border-zinc-700">
          <Button onClick={onReset} variant="ghost" className="w-full text-zinc-600 dark:text-zinc-400">
            <RotateCcw size={14} className="mr-1.5" />
            Start Over
          </Button>
        </div>
      </div>

      {/* Center - image preview */}
      <div className="flex-1 flex items-center justify-center bg-zinc-100 dark:bg-zinc-950 p-6 relative overflow-hidden">
        <img
          src={resultUrl || imageUrl}
          alt="Preview"
          className="max-w-full max-h-full object-contain rounded-lg shadow-lg"
        />

        {processing && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-lg">
            <div className="flex flex-col items-center gap-3">
              <div className="w-10 h-10 border-4 border-white/30 border-t-white rounded-full animate-spin" />
              <span className="text-white text-sm font-medium">Processing...</span>
            </div>
          </div>
        )}

        {resultUrl && !processing && (
          <div className="absolute top-4 right-4 flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-emerald-500 text-white text-xs font-semibold shadow-lg">
              Resized
            </span>
            <Button onClick={download} size="sm" className="bg-emerald-500 hover:bg-emerald-600 text-white">
              <Download size={14} className="mr-1" />
              Download
            </Button>
          </div>
        )}
      </div>

      {/* Right panel - settings */}
      <div className="w-72 shrink-0 bg-white dark:bg-zinc-900 border-l border-zinc-200 dark:border-zinc-700 p-4 overflow-y-auto">
        <h3 className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 mb-4 capitalize">
          {mode.replace('-', ' ')} Settings
        </h3>

        {/* Dimensions */}
        {mode === 'dimensions' && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs text-zinc-500 dark:text-zinc-400 mb-1">Width</label>
              <input
                type="number"
                value={w}
                onChange={(e) => onW(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-600 text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-500 dark:text-zinc-400 mb-1">Height</label>
              <input
                type="number"
                value={h}
                onChange={(e) => onH(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-600 text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="lockAspect"
                checked={lock}
                onChange={(e) => setLock(e.target.checked)}
                className="rounded border-zinc-300 dark:border-zinc-600"
              />
              <label htmlFor="lockAspect" className="text-xs text-zinc-600 dark:text-zinc-400">
                Lock aspect ratio
              </label>
            </div>
            <div>
              <label className="block text-xs text-zinc-500 dark:text-zinc-400 mb-1">Fit Mode</label>
              <select
                value={fit}
                onChange={(e) => setFit(e.target.value as Fit)}
                className="w-full px-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-600 text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="contain">Contain</option>
                <option value="cover">Cover</option>
                <option value="stretch">Stretch</option>
              </select>
            </div>
          </div>
        )}

        {/* Percentage */}
        {mode === 'percentage' && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs text-zinc-500 dark:text-zinc-400 mb-1">
                Scale: {pct}%
              </label>
              <input
                type="range"
                min={10}
                max={400}
                value={pct}
                onChange={(e) => onPct(Number(e.target.value))}
                className="w-full accent-indigo-500"
              />
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {PERCENTS.map((p) => (
                <button
                  key={p}
                  onClick={() => onPct(p)}
                  className={`px-2 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    pct === p
                      ? 'bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300'
                      : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700'
                  }`}
                >
                  {p}%
                </button>
              ))}
            </div>
            <div className="text-xs text-zinc-500 dark:text-zinc-400">
              {w} × {h} px
            </div>
          </div>
        )}

        {/* Target Size */}
        {mode === 'target-size' && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs text-zinc-500 dark:text-zinc-400 mb-2">Target File Size</label>
              <div className="grid grid-cols-2 gap-1.5">
                {TARGETS.map((t) => (
                  <button
                    key={t.v}
                    onClick={() => setTargetKB(t.v)}
                    className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                      targetKB === t.v
                        ? 'bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300'
                        : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-xs text-zinc-500 dark:text-zinc-400 mb-1">Output Format</label>
              <select
                value={fmt}
                onChange={(e) => setFmt(e.target.value as Format)}
                className="w-full px-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-600 text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="jpg">JPEG</option>
                <option value="png">PNG</option>
                <option value="webp">WebP</option>
              </select>
            </div>
          </div>
        )}

        {/* Print */}
        {mode === 'print' && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs text-zinc-500 dark:text-zinc-400 mb-1">Width</label>
              <input
                type="number"
                value={pw}
                onChange={(e) => setPw(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-600 text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-500 dark:text-zinc-400 mb-1">Height</label>
              <input
                type="number"
                value={ph}
                onChange={(e) => setPh(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-600 text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-500 dark:text-zinc-400 mb-1">Unit</label>
              <select
                value={unit}
                onChange={(e) => setUnit(e.target.value as Unit)}
                className="w-full px-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-600 text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="in">Inches</option>
                <option value="cm">Centimeters</option>
                <option value="mm">Millimeters</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-zinc-500 dark:text-zinc-400 mb-1">DPI</label>
              <input
                type="number"
                value={dpi}
                onChange={(e) => setDpi(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-600 text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <p className="text-xs text-zinc-400 dark:text-zinc-500">
              Print size: {pw} × {ph} {unit} at {dpi} DPI
            </p>
          </div>
        )}

        {/* Social Media */}
        {mode === 'social' && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs text-zinc-500 dark:text-zinc-400 mb-2">Select Platform</label>
              <div className="space-y-1">
                {SOCIAL.map((s) => (
                  <button
                    key={s.label}
                    onClick={() => {
                      setW(s.w);
                      setH(s.h);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                      w === s.w && h === s.h
                        ? 'bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300'
                        : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                    }`}
                  >
                    <span>{s.label}</span>
                    <span className="text-zinc-400 dark:text-zinc-500">{s.w}×{s.h}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs text-zinc-500 dark:text-zinc-400 mb-1">Width</label>
                <input
                  type="number"
                  value={w}
                  onChange={(e) => onW(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-600 text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-500 dark:text-zinc-400 mb-1">Height</label>
                <input
                  type="number"
                  value={h}
                  onChange={(e) => onH(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-600 text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>
          </div>
        )}

        {/* Process button */}
        <div className="mt-6">
          <Button
            onClick={process}
            disabled={processing}
            className="w-full"
          >
            {processing ? 'Processing...' : 'Resize Image'}
          </Button>
        </div>
      </div>
    </div>
  );
}