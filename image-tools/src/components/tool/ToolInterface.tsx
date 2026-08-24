import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Upload, Download, Zap, Loader2, CheckCircle2, AlertCircle,
  RotateCcw, Hand,
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { uploadAndProcess, uploadMultiple, getFileUrl, type ApiResponse } from '../../lib/api';
import { getToolConfig, type FieldDef } from '../../data/toolConfigs';
import Button from '../ui/Button';

interface ToolInterfaceProps {
  toolId: string;
}

interface BatchItem {
  name: string;
  success: boolean;
  file_id?: string;
  original_size?: number;
  size_bytes?: number;
  error_message?: string;
  [k: string]: any;
}

type SingleState =
  | { step: 'uploaded'; file: File; preview: string }
  | { step: 'processing'; file: File; preview: string }
  | { step: 'done'; file: File; preview: string; result: ApiResponse; resultUrl: string }
  | { step: 'data'; file: File; preview: string; result: ApiResponse }
  | { step: 'error'; file: File; preview: string; error: string };

type BatchState =
  | { step: 'batch-uploaded'; files: File[] }
  | { step: 'batch-processing'; files: File[] }
  | { step: 'batch-done'; files: File[]; items: BatchItem[] }
  | { step: 'batch-error'; files: File[]; error: string };

type State =
  | { step: 'idle' }
  | SingleState
  | BatchState;

const isBatchState = (s: State): s is BatchState => s.step.startsWith('batch');

export default function ToolInterface({ toolId }: ToolInterfaceProps) {
  const config = getToolConfig(toolId);
  const isBatch = config?.mode === 'batch';
  const [state, setState] = useState<State>({ step: 'idle' });
  const [params, setParams] = useState<Record<string, any>>(() => {
    const defaults: Record<string, any> = {};
    config?.fields.forEach(f => { defaults[f.key] = f.default; });
    return defaults;
  });
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback((file: File) => {
    if (!file.type.startsWith('image/') && !file.name.match(/\.(svg|heic|heif|avif)$/i)) {
      setState(s => ({ ...s, step: 'error', file, preview: '', error: 'Please select an image file.' }));
      return;
    }
    const preview = URL.createObjectURL(file);
    setState({ step: 'uploaded', file, preview });
  }, []);

  const handleFiles = useCallback((files: File[]) => {
    if (isBatch) {
      const images = files.filter(
        f => f.type.startsWith('image/') || /\.(svg|heic|heif|avif)$/i.test(f.name),
      );
      if (images.length === 0) return;
      setState({ step: 'batch-uploaded', files: images.slice(0, 50) });
      return;
    }
    if (files[0]) handleFile(files[0]);
  }, [isBatch, handleFile]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const list = Array.from(e.dataTransfer.files ?? []);
    if (list.length) handleFiles(list);
  }, [handleFiles]);

  const handleProcess = useCallback(async () => {
    if (isBatch) {
      if (state.step !== 'batch-uploaded') return;
      const files = state.files;
      setState({ step: 'batch-processing', files });
      try {
        const result = await uploadMultiple(config!.route, files, params);
        const raw = (result.data?.results ?? []) as BatchItem[];
        if (result.success) {
          setState({ step: 'batch-done', files, items: raw });
        } else {
          setState({ step: 'batch-error', files, error: result.error?.message || 'Processing failed.' });
        }
      } catch (err: any) {
        setState({
          step: 'batch-error', files,
          error: err?.message || 'Network error. Is the backend running?',
        });
      }
      return;
    }

    if (state.step !== 'uploaded' && state.step !== 'done') return;
    const file = state.file;
    setState({ step: 'processing', file, preview: state.preview });

    try {
      const result = await uploadAndProcess(config!.route, file, params);
      if (result.success && result.data?.file_id) {
        setState({
          step: 'done', file, preview: state.preview,
          result, resultUrl: getFileUrl(result.data.file_id),
        });
      } else if (result.success) {
        // Data-only endpoints (OCR text, EXIF info, color palettes, etc.)
        // return no file_id — show the returned data instead of failing.
        setState({ step: 'data', file, preview: state.preview, result });
      } else {
        setState({
          step: 'error', file, preview: state.preview,
          error: result.error?.message || 'Processing failed.',
        });
      }
    } catch (err: any) {
      setState({
        step: 'error', file, preview: state.preview,
        error: err.message || 'Network error. Is the backend running?',
      });
    }
  }, [state, config, params, isBatch]);

  const [handDetecting, setHandDetecting] = useState(false);
  const handleDetectHand = useCallback(async () => {
    if (state.step !== 'uploaded' && state.step !== 'done') return;
    const file = state.file;
    setHandDetecting(true);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('margin', String(params.handMargin ?? 20));
      formData.append('straighten', 'true');

      const resp = await fetch('http://localhost:8001/api/hand/crop-straighten', {
        method: 'POST',
        body: formData,
      });
      const data = await resp.json();

      if (data.success && data.data?.file_id) {
        const handUrl = `http://localhost:8001/api/files/${data.data.file_id}`;
        setState({
          step: 'done', file, preview: state.preview,
          result: data, resultUrl: handUrl,
        });
      }
    } catch (err: any) {
      // silent fail - hand detection not critical
    } finally {
      setHandDetecting(false);
    }
  }, [state, params]);

  const handleReset = useCallback(() => {
    if (state.step === 'done' || state.step === 'data' || state.step === 'error') {
      URL.revokeObjectURL(state.preview);
      if (state.step === 'done') URL.revokeObjectURL(state.resultUrl);
    }
    setState({ step: 'idle' });
    setParams(() => {
      const d: Record<string, any> = {};
      config?.fields.forEach(f => { d[f.key] = f.default; });
      return d;
    });
  }, [state, config]);

  const downloadItem = useCallback((item: BatchItem) => {
    if (!item.file_id) return;
    const a = document.createElement('a');
    a.href = getFileUrl(item.file_id);
    const ext = item.format ? `.${item.format}` : '';
    const base = item.name.replace(/\.[^.]+$/, '');
    a.download = `${base}_compressed${ext}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }, []);

  const handleDownload = useCallback(() => {
    if (state.step !== 'done') return;
    const a = document.createElement('a');
    a.href = state.resultUrl;
    a.download = `processed_${state.file.name}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }, [state]);

  const setField = (key: string, value: any) => {
    setParams(prev => ({ ...prev, [key]: value }));
  };

  if (!config) {
    return (
      <div className="rounded-xl border border-dashed border-zinc-300 dark:border-zinc-700 p-8 text-center">
        <AlertCircle className="mx-auto h-10 w-10 text-zinc-400" />
        <p className="mt-3 text-sm text-zinc-500 dark:text-zinc-400">
          This tool is not yet configured for processing.
        </p>
      </div>
    );
  }

  const isProcessing = state.step === 'processing' || state.step === 'batch-processing';
  const hasResult = state.step === 'done';

  return (
    <div className="space-y-6">
      {/* Upload / Preview */}
      <AnimatePresence mode="wait">
        {state.step === 'idle' ? (
          <motion.div
            key="dropzone"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            onDragOver={e => e.preventDefault()}
            onDrop={handleDrop}
            onClick={() => inputRef.current?.click()}
            className={cn(
              'group relative flex cursor-pointer flex-col items-center justify-center',
              'rounded-2xl border-2 border-dashed p-10 transition-all',
              'border-zinc-300 bg-zinc-50 hover:border-zinc-400 hover:bg-zinc-100',
              'dark:border-zinc-700 dark:bg-zinc-900 dark:hover:border-zinc-600 dark:hover:bg-zinc-800',
            )}
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-zinc-200 dark:bg-zinc-800">
              <Upload className="h-6 w-6 text-zinc-500 dark:text-zinc-400" />
            </div>
            <p className="mt-4 text-sm font-medium text-zinc-700 dark:text-zinc-300">
              {isBatch
                ? 'Drop images here or click to browse (up to 50 files)'
                : 'Drop an image here or click to browse'}
            </p>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-500">
              Supports JPG, PNG, WebP, GIF, BMP, SVG, TIFF{isBatch ? ', HEIC' : ''}
            </p>
            <input
              ref={inputRef}
              type="file"
              multiple={isBatch}
              accept="image/*,.svg,.heic,.heif,.avif"
              className="hidden"
              onChange={e => e.target.files && handleFiles(Array.from(e.target.files))}
            />
          </motion.div>
        ) : isBatchState(state) ? (
          <BatchPanel
            key="batch"
            state={state}
            isProcessing={state.step === 'batch-processing'}
            onDownloadItem={downloadItem}
          />
        ) : (
          <motion.div
            key="preview"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className="relative overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900"
          >
            <div className="relative">
              <img
                src={hasResult ? state.resultUrl : state.preview}
                alt="Preview"
                className="w-full max-h-[420px] object-contain bg-zinc-100 dark:bg-zinc-800"
              />
              {isProcessing && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm">
                  <div className="flex flex-col items-center gap-3 rounded-2xl bg-white/90 px-8 py-6 dark:bg-zinc-900/90">
                    <Loader2 className="h-8 w-8 animate-spin text-indigo-500" />
                    <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                      Processing...
                    </p>
                  </div>
                </div>
              )}
              {(hasResult || state.step === 'data') && (
                <div className="absolute top-3 right-3 flex gap-2">
                  <span className="flex items-center gap-1.5 rounded-lg bg-green-500/90 px-3 py-1.5 text-xs font-medium text-white">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Done
                  </span>
                </div>
              )}
              {hasResult && state.result.data?.output_size && (
                <div className="absolute bottom-3 left-3 flex gap-2">
                  <span className="rounded-lg bg-black/60 px-2.5 py-1 text-[11px] font-medium text-white">
                    {formatBytes(state.result.data.original_size)} → {formatBytes(state.result.data.output_size)}
                  </span>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Settings Panel */}
      {config.fields.length > 0 && state.step !== 'idle' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
        >
          <h3 className="mb-4 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Settings
          </h3>
          <div className="grid gap-4 sm:grid-cols-2">
            {config.fields.map(field => (
              <FieldInput
                key={field.key}
                field={field}
                value={params[field.key]}
                onChange={v => setField(field.key, v)}
                allParams={params}
              />
            ))}
          </div>
          {/* Hand crop margin for Open Hand feature */}
          <div className="mt-4 pt-4 border-t border-zinc-200 dark:border-zinc-700">
            <FieldInput
              field={{ key: 'handMargin', label: 'Hand Crop Margin %', type: 'slider', default: 20, min: 0, max: 100 }}
              value={params.handMargin ?? 20}
              onChange={v => setField('handMargin', v)}
              allParams={params}
            />
          </div>
        </motion.div>
      )}

      {/* Action Buttons */}
      {state.step !== 'idle' && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-wrap gap-3"
        >
          <Button
            onClick={handleProcess}
            disabled={isProcessing}
            className="min-w-[140px]"
          >
            {isProcessing ? (
              <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Processing</>
            ) : state.step === 'batch-done' || hasResult || state.step === 'data' ? (
              <><RotateCcw className="mr-2 h-4 w-4" /> Re-process</>
            ) : (
              <><Zap className="mr-2 h-4 w-4" /> {isBatch && state.step === 'batch-uploaded' ? `Compress ${state.files.length} files` : 'Process'}</>
            )}
          </Button>

          {/* Open Hand Detection Button */}
          {!isBatch && (state.step === 'uploaded' || state.step === 'done' || state.step === 'data') && (
            <Button
              onClick={handleDetectHand}
              disabled={handDetecting}
              variant="secondary"
              className="min-w-[160px]"
            >
              {handDetecting ? (
                <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Detecting...</>
              ) : (
                <><Hand className="mr-2 h-4 w-4" /> Open Hand Fix</>
              )}
            </Button>
          )}

          {hasResult && (
            <Button onClick={handleDownload} variant="secondary">
              <Download className="mr-2 h-4 w-4" /> Download
            </Button>
          )}

          <Button onClick={handleReset} variant="ghost">
            <Upload className="mr-2 h-4 w-4" /> New Image
          </Button>
        </motion.div>
      )}

      {/* Error */}
      {(state.step === 'error' || state.step === 'batch-error') && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-800/30 dark:bg-red-900/10"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-500" />
          <div>
            <p className="text-sm font-medium text-red-700 dark:text-red-400">Processing failed</p>
            <p className="mt-1 text-sm text-red-600 dark:text-red-500">
              {state.step === 'error' ? state.error : state.error}
            </p>
          </div>
        </motion.div>
      )}

      {/* Result Info */}
      {(hasResult || state.step === 'data') && state.result.data && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-900"
        >
          <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Result
          </h4>
          <div className="grid grid-cols-2 gap-2 text-sm sm:grid-cols-3">
            {Object.entries(state.result.data)
              .filter(([k]) => !['file_id', 'output_url'].includes(k))
              .map(([k, v]) => (
                <div key={k} className="flex flex-col">
                  <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                    {k.replace(/_/g, ' ')}
                  </span>
                  <span className="font-mono text-xs text-zinc-700 dark:text-zinc-300">
                    {typeof v === 'number' ? (v > 1000 ? formatBytes(v) : v) : String(v)}
                  </span>
                </div>
              ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}

// ── Batch Panel Component ────────────────────────────

function BatchPanel({
  state, isProcessing, onDownloadItem,
}: {
  state: BatchState;
  isProcessing: boolean;
  onDownloadItem: (item: BatchItem) => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.98 }}
      className="relative overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-50 p-5 dark:border-zinc-800 dark:bg-zinc-900"
    >
      {state.step === 'batch-done' ? (() => {
        const items = state.items;
        const ok = items.filter(i => i.success);
        const totalIn = ok.reduce((s, i) => s + (i.original_size ?? 0), 0);
        const totalOut = ok.reduce((s, i) => s + (i.size_bytes ?? 0), 0);
        const pct = totalIn > 0 ? Math.max(0, Math.round((1 - totalOut / totalIn) * 100)) : 0;
        return (
          <>
            <div className="mb-4 flex flex-wrap items-center gap-3 rounded-xl bg-green-50 px-4 py-3 dark:bg-green-900/20">
              <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400" />
              <span className="text-sm font-medium text-green-700 dark:text-green-300">
                {ok.length}/{items.length} compressed
                {ok.length > 0 && <> · {formatBytes(totalIn)} → {formatBytes(totalOut)} (−{pct}%)</>}
              </span>
            </div>
            <div className="max-h-[360px] space-y-2 overflow-y-auto pr-1">
              {items.map((item, idx) => (
                <div
                  key={`${item.name}-${idx}`}
                  className="flex items-center justify-between gap-3 rounded-lg border border-zinc-200 bg-white px-3 py-2 dark:border-zinc-700 dark:bg-zinc-800"
                >
                  <span className="truncate text-sm text-zinc-700 dark:text-zinc-200">{item.name}</span>
                  <div className="flex shrink-0 items-center gap-2">
                    {item.success ? (
                      <>
                        <span className="font-mono text-xs text-zinc-500">
                          {item.original_size != null && item.size_bytes != null
                            ? `${formatBytes(item.original_size)} → ${formatBytes(item.size_bytes)}`
                            : 'done'}
                        </span>
                        <Button variant="ghost" size="sm" onClick={() => onDownloadItem(item)}>
                          <Download className="mr-1 h-3.5 w-3.5" /> Save
                        </Button>
                      </>
                    ) : (
                      <span className="max-w-[180px] truncate text-xs font-medium text-red-500">
                        {item.error_message || 'failed'}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </>
        );
      })() : (
        <>
          <h3 className="mb-3 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Selected files ({state.files.length})
          </h3>
          {state.files.length <= 12 && (
            <ul className="grid gap-1.5 sm:grid-cols-2">
              {state.files.map((f, i) => (
                <li
                  key={i}
                  className="flex justify-between gap-2 rounded-lg bg-white px-3 py-1.5 text-xs text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300"
                >
                  <span className="truncate">{f.name}</span>
                  <span className="shrink-0 font-mono text-zinc-400">{formatBytes(f.size)}</span>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
      {isProcessing && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="flex flex-col items-center gap-3 rounded-2xl bg-white/90 px-8 py-6 dark:bg-zinc-900/90">
            <Loader2 className="h-8 w-8 animate-spin text-indigo-500" />
            <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Compressing {state.files.length} files...
            </p>
          </div>
        </div>
      )}
    </motion.div>
  );
}

// ── Field Input Component ────────────────────────────

function FieldInput({
  field, value, onChange, allParams,
}: {
  field: FieldDef;
  value: any;
  onChange: (v: any) => void;
  allParams: Record<string, any>;
}) {
  if (field.showIf && !field.showIf(allParams)) return null;

  switch (field.type) {
    case 'number':
      return (
        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
            {field.label}
          </label>
          <input
            type="number"
            value={value ?? field.default}
            min={field.min}
            max={field.max}
            onChange={e => onChange(Number(e.target.value))}
            className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
          />
        </div>
      );

    case 'text':
      return (
        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
            {field.label}
          </label>
          <input
            type="text"
            value={value ?? field.default}
            onChange={e => onChange(e.target.value)}
            className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
          />
        </div>
      );

    case 'select':
      return (
        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
            {field.label}
          </label>
          <select
            value={value ?? field.default}
            onChange={e => {
              const v = e.target.value;
              onChange(Number.isFinite(Number(v)) && typeof field.default === 'number' ? Number(v) : v);
            }}
            className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
          >
            {field.options?.map(opt => (
              <option key={String(opt.value)} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>
      );

    case 'color':
      return (
        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
            {field.label}
          </label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={String(value ?? field.default)}
              onChange={e => onChange(e.target.value)}
              className="h-9 w-9 cursor-pointer rounded-lg border border-zinc-200 dark:border-zinc-700"
            />
            <span className="font-mono text-xs text-zinc-500">{String(value ?? field.default)}</span>
          </div>
        </div>
      );

    case 'slider':
      return (
        <div>
          <label className="mb-1 flex items-center justify-between text-xs font-medium text-zinc-600 dark:text-zinc-400">
            <span>{field.label}</span>
            <span className="font-mono text-zinc-500">{String(value ?? field.default)}</span>
          </label>
          <input
            type="range"
            value={value ?? field.default}
            min={field.min}
            max={field.max}
            step={field.step ?? 1}
            onChange={e => onChange(Number(e.target.value))}
            className="w-full accent-indigo-500"
          />
        </div>
      );

    case 'toggle':
      return (
        <div className="flex items-center justify-between">
          <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
            {field.label}
          </label>
          <button
            onClick={() => onChange(!value)}
            className={cn(
              'relative inline-flex h-6 w-11 items-center rounded-full transition-colors',
              value ? 'bg-indigo-500' : 'bg-zinc-300 dark:bg-zinc-600',
            )}
          >
            <span
              className={cn(
                'inline-block h-4 w-4 rounded-full bg-white transition-transform',
                value ? 'translate-x-6' : 'translate-x-1',
              )}
            />
          </button>
        </div>
      );

    default:
      return null;
  }
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
