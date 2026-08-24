import { Download, DownloadCloud, Pencil, RotateCcw, Share2, TrendingDown } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn, formatFileSize } from '../../lib/utils';
import Button from '../ui/Button';
import ComparisonSlider from './ComparisonSlider';

interface ResultPanelProps {
  beforeUrl: string;
  afterUrl: string;
  originalSize: number;
  resultSize: number;
  fileName?: string;
  onDownload?: () => void;
  onDownloadAll?: () => void;
  onEditAgain?: () => void;
  onStartOver?: () => void;
  onShare?: () => void;
  isBatch?: boolean;
  className?: string;
}

export default function ResultPanel({
  beforeUrl,
  afterUrl,
  originalSize,
  resultSize,
  fileName,
  onDownload,
  onDownloadAll,
  onEditAgain,
  onStartOver,
  onShare,
  isBatch = false,
  className,
}: ResultPanelProps) {
  const savings = originalSize > 0
    ? Math.round(((originalSize - resultSize) / originalSize) * 100)
    : 0;
  const isSmaller = resultSize <= originalSize;

  return (
    <div className={cn('flex flex-col gap-6', className)}>
      {/* Comparison */}
      <ComparisonSlider
        beforeUrl={beforeUrl}
        afterUrl={afterUrl}
        className="aspect-auto max-h-[500px] w-full"
      />

      {/* Stats */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="flex flex-wrap items-center justify-center gap-4"
      >
        <div className="flex items-center gap-2 rounded-xl border border-zinc-200 bg-white px-4 py-2.5 dark:border-zinc-800 dark:bg-zinc-900">
          <span className="text-xs text-zinc-500 dark:text-zinc-400">Original</span>
          <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            {formatFileSize(originalSize)}
          </span>
        </div>

        <div className="flex h-8 w-8 items-center justify-center">
          <TrendingDown
            className={cn(
              'h-5 w-5',
              isSmaller ? 'text-emerald-500' : 'text-red-500'
            )}
          />
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-zinc-200 bg-white px-4 py-2.5 dark:border-zinc-800 dark:bg-zinc-900">
          <span className="text-xs text-zinc-500 dark:text-zinc-400">Result</span>
          <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            {formatFileSize(resultSize)}
          </span>
        </div>

        {savings !== 0 && (
          <div
            className={cn(
              'rounded-full px-3 py-1 text-xs font-bold',
              isSmaller
                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'
                : 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300'
            )}
          >
            {isSmaller ? `${savings}% smaller` : `${Math.abs(savings)}% larger`}
          </div>
        )}
      </motion.div>

      {/* Action buttons */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="flex flex-wrap items-center justify-center gap-2"
      >
        <Button
          variant="primary"
          size="md"
          icon={<Download className="h-4 w-4" />}
          onClick={onDownload}
        >
          Download
        </Button>

        {isBatch && onDownloadAll && (
          <Button
            variant="secondary"
            size="md"
            icon={<DownloadCloud className="h-4 w-4" />}
            onClick={onDownloadAll}
          >
            Download All
          </Button>
        )}

        {onShare && (
          <Button
            variant="outline"
            size="md"
            icon={<Share2 className="h-4 w-4" />}
            onClick={onShare}
          >
            Share
          </Button>
        )}

        {onEditAgain && (
          <Button
            variant="ghost"
            size="md"
            icon={<Pencil className="h-4 w-4" />}
            onClick={onEditAgain}
          >
            Edit Again
          </Button>
        )}

        {onStartOver && (
          <Button
            variant="ghost"
            size="md"
            icon={<RotateCcw className="h-4 w-4" />}
            onClick={onStartOver}
          >
            Start Over
          </Button>
        )}
      </motion.div>

      {/* File name */}
      {fileName && (
        <p className="text-center text-xs text-zinc-400 dark:text-zinc-500">
          {fileName}
        </p>
      )}
    </div>
  );
}
