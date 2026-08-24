import { useCallback, useRef, useState } from 'react';
import { Upload, ImagePlus, Clipboard, FileImage, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../../lib/utils';
import Button from '../ui/Button';

interface UploadZoneProps {
  onUpload: (file: File) => void;
  accept?: string;
  multiple?: boolean;
  className?: string;
}

const ACCEPTED_TYPES = 'image/jpeg,image/png,image/webp,image/gif,image/bmp,image/tiff,image/heic,image/avif,image/svg+xml';

export default function UploadZone({
  onUpload,
  accept = ACCEPTED_TYPES,
  multiple = false,
  className,
}: UploadZoneProps) {
  const [isDragActive, setIsDragActive] = useState(false);
  const [previewFiles, setPreviewFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dropRef = useRef<HTMLDivElement>(null);

  const handleFiles = useCallback(
    (files: FileList | File[]) => {
      const fileArr = Array.from(files).filter((f) => f.type.startsWith('image/'));
      if (fileArr.length === 0) return;

      if (multiple) {
        setPreviewFiles(fileArr);
        fileArr.forEach((f) => onUpload(f));
      } else {
        setPreviewFiles([fileArr[0]]);
        onUpload(fileArr[0]);
      }
    },
    [onUpload, multiple]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (dropRef.current && !dropRef.current.contains(e.relatedTarget as Node)) {
      setIsDragActive(false);
    }
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragActive(false);
      if (e.dataTransfer.files?.length) {
        handleFiles(e.dataTransfer.files);
      }
    },
    [handleFiles]
  );

  const handlePaste = useCallback(async () => {
    try {
      const clipboardItems = await navigator.clipboard.read();
      for (const item of clipboardItems) {
        for (const type of item.types) {
          if (type.startsWith('image/')) {
            const blob = await item.getType(type);
            const ext = type.split('/')[1] || 'png';
            const file = new File([blob], `pasted-image.${ext}`, { type });
            handleFiles([file]);
            return;
          }
        }
      }
    } catch {
      // Clipboard API may be blocked
    }
  }, [handleFiles]);

  const loadSample = useCallback(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 800;
    canvas.height = 600;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const gradient = ctx.createLinearGradient(0, 0, 800, 600);
    gradient.addColorStop(0, '#6366f1');
    gradient.addColorStop(0.5, '#8b5cf6');
    gradient.addColorStop(1, '#ec4899');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 800, 600);

    ctx.fillStyle = 'rgba(255,255,255,0.1)';
    for (let i = 0; i < 12; i++) {
      const x = Math.random() * 800;
      const y = Math.random() * 600;
      const r = Math.random() * 100 + 30;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = 'white';
    ctx.font = 'bold 48px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Sample Image', 400, 310);
    ctx.font = '20px sans-serif';
    ctx.fillText('800 × 600', 400, 350);

    canvas.toBlob((blob) => {
      if (blob) {
        const file = new File([blob], 'sample-image.png', { type: 'image/png' });
        handleFiles([file]);
      }
    }, 'image/png');
  }, [handleFiles]);

  const clearFiles = useCallback(() => {
    setPreviewFiles([]);
    if (fileInputRef.current) fileInputRef.current.value = '';
  }, []);

  return (
    <div className={cn('w-full', className)}>
      <div
        ref={dropRef}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          'relative flex flex-col items-center justify-center gap-4 rounded-2xl border-2 border-dashed p-8 transition-all duration-200',
          isDragActive
            ? 'border-violet-500 bg-violet-500/5 dark:bg-violet-500/10'
            : 'border-zinc-300 bg-zinc-50/50 dark:border-zinc-700 dark:bg-zinc-800/50'
        )}
      >
        {/* Animated border overlay */}
        {isDragActive && (
          <motion.div
            className="absolute inset-0 rounded-2xl"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{
              background:
                'repeating-linear-gradient(-45deg, transparent, transparent 10px, rgba(139,92,246,0.05) 10px, rgba(139,92,246,0.05) 20px)',
            }}
          />
        )}

        {/* Upload icon */}
        <motion.div
          animate={isDragActive ? { scale: 1.1, y: -4 } : { scale: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 20 }}
          className={cn(
            'flex h-16 w-16 items-center justify-center rounded-2xl',
            isDragActive
              ? 'bg-violet-100 dark:bg-violet-900/30'
              : 'bg-zinc-100 dark:bg-zinc-800'
          )}
        >
          <Upload
            className={cn(
              'h-8 w-8 transition-colors',
              isDragActive
                ? 'text-violet-600 dark:text-violet-400'
                : 'text-zinc-400 dark:text-zinc-500'
            )}
          />
        </motion.div>

        {/* Text */}
        <div className="text-center">
          <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            {isDragActive ? 'Drop your image here' : 'Drop your image here'}
          </p>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            or use one of the options below
          </p>
        </div>

        {/* Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          <Button
            variant="primary"
            size="sm"
            icon={<ImagePlus className="h-4 w-4" />}
            onClick={() => fileInputRef.current?.click()}
          >
            Upload Image
          </Button>
          <Button
            variant="outline"
            size="sm"
            icon={<FileImage className="h-4 w-4" />}
            onClick={() => fileInputRef.current?.click()}
          >
            Browse Files
          </Button>
          <Button
            variant="outline"
            size="sm"
            icon={<Clipboard className="h-4 w-4" />}
            onClick={handlePaste}
          >
            Paste Image
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={loadSample}
          >
            Use Sample
          </Button>
        </div>

        {/* Accepted formats */}
        <p className="text-[11px] text-zinc-400 dark:text-zinc-500">
          Supports JPG, PNG, WebP, GIF, BMP, TIFF, HEIC, AVIF, SVG
        </p>

        <input
          ref={fileInputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          className="hidden"
          onChange={(e) => {
            if (e.target.files?.length) handleFiles(e.target.files);
          }}
        />
      </div>

      {/* File previews */}
      <AnimatePresence>
        {previewFiles.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-3 flex flex-wrap gap-2 overflow-hidden"
          >
            {previewFiles.map((file, i) => (
              <div
                key={`${file.name}-${i}`}
                className="flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 dark:border-zinc-700 dark:bg-zinc-800"
              >
                <FileImage className="h-3.5 w-3.5 text-zinc-400" />
                <span className="max-w-[140px] truncate text-xs text-zinc-600 dark:text-zinc-300">
                  {file.name}
                </span>
                <span className="text-[10px] text-zinc-400">
                  {(file.size / 1024).toFixed(0)}KB
                </span>
              </div>
            ))}
            {multiple && (
              <button
                onClick={clearFiles}
                className="flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2 py-1.5 text-xs text-zinc-500 transition-colors hover:text-red-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400"
              >
                <X className="h-3 w-3" />
                Clear
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
