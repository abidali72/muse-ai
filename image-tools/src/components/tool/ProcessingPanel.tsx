import { X, FileImage } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '../../lib/utils';
import Button from '../ui/Button';
import ProgressBar from '../ui/ProgressBar';

interface ProcessingPanelProps {
  progress: number;
  status?: string;
  fileName?: string;
  fileSize?: number;
  onCancel?: () => void;
  className?: string;
}

export default function ProcessingPanel({
  progress,
  status = 'Processing your image...',
  fileName,
  fileSize,
  onCancel,
  className,
}: ProcessingPanelProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center gap-6 rounded-2xl border border-zinc-200 bg-white/70 p-8 backdrop-blur-xl',
        'dark:border-zinc-800 dark:bg-zinc-900/70',
        className
      )}
    >
      {/* Animated indicator */}
      <div className="relative">
        <motion.div
          className="h-20 w-20 rounded-full border-4 border-violet-200 dark:border-violet-900/40"
          style={{ borderTopColor: 'rgb(139 92 246)' }}
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
        />
        <div className="absolute inset-0 flex items-center justify-center">
          <motion.div
            animate={{ scale: [1, 1.15, 1] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
          >
            <FileImage className="h-8 w-8 text-violet-600 dark:text-violet-400" />
          </motion.div>
        </div>
      </div>

      {/* Status text */}
      <div className="text-center">
        <motion.p
          key={status}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-sm font-semibold text-zinc-900 dark:text-zinc-100"
        >
          {status}
        </motion.p>
        {fileName && (
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            {fileName}
            {fileSize != null && ` · ${(fileSize / 1024).toFixed(0)}KB`}
          </p>
        )}
      </div>

      {/* Progress bar */}
      <div className="w-full max-w-xs">
        <ProgressBar value={progress} size="md" />
        <p className="mt-2 text-center text-xs font-medium text-zinc-600 dark:text-zinc-300">
          {Math.round(progress)}%
        </p>
      </div>

      {/* Pulsing dots */}
      <div className="flex items-center gap-1.5">
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            className="h-2 w-2 rounded-full bg-violet-500"
            animate={{ opacity: [0.3, 1, 0.3], scale: [0.8, 1, 0.8] }}
            transition={{
              duration: 1.2,
              repeat: Infinity,
              delay: i * 0.2,
            }}
          />
        ))}
      </div>

      {/* Cancel */}
      {onCancel && (
        <Button
          variant="ghost"
          size="sm"
          icon={<X className="h-4 w-4" />}
          onClick={onCancel}
        >
          Cancel
        </Button>
      )}
    </div>
  );
}
