import { type ReactNode } from 'react';
import { Heart, Share2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '../../lib/utils';
import { categories, type Tool } from '../../data/tools';
import { getLucideIcon } from './iconMap';

interface ToolWorkspaceProps {
  tool: Tool;
  children: ReactNode;
  uploadedFile?: File | null;
  isFavorite?: boolean;
  onToggleFavorite?: (id: string) => void;
  onShare?: () => void;
  headerExtra?: ReactNode;
}

export default function ToolWorkspace({
  tool,
  children,
  uploadedFile: _uploadedFile,
  isFavorite,
  onToggleFavorite,
  onShare,
  headerExtra,
}: ToolWorkspaceProps) {
  const Icon = getLucideIcon(tool.icon);
  const category = categories[tool.category];

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between"
      >
        <div className="flex items-start gap-4">
          {/* Icon */}
          <div
            className={cn(
              'flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl',
              'bg-gradient-to-br',
              tool.category === 'compress' && 'from-indigo-500/10 to-violet-500/10 dark:from-indigo-500/20 dark:to-violet-500/20',
              tool.category === 'resize' && 'from-violet-500/10 to-purple-500/10 dark:from-violet-500/20 dark:to-purple-500/20',
              tool.category === 'crop' && 'from-pink-500/10 to-rose-500/10 dark:from-pink-500/20 dark:to-rose-500/20',
              tool.category === 'convert' && 'from-rose-500/10 to-red-500/10 dark:from-rose-500/20 dark:to-red-500/20',
              tool.category === 'edit' && 'from-orange-500/10 to-amber-500/10 dark:from-orange-500/20 dark:to-amber-500/20',
              tool.category === 'background' && 'from-teal-500/10 to-emerald-500/10 dark:from-teal-500/20 dark:to-emerald-500/20',
              tool.category === 'enhance' && 'from-cyan-500/10 to-sky-500/10 dark:from-cyan-500/20 dark:to-sky-500/20',
              tool.category === 'color' && 'from-purple-500/10 to-fuchsia-500/10 dark:from-purple-500/20 dark:to-fuchsia-500/20',
              tool.category === 'social' && 'from-red-500/10 to-pink-500/10 dark:from-red-500/20 dark:to-pink-500/20',
              tool.category === 'metadata' && 'from-slate-500/10 to-gray-500/10 dark:from-slate-500/20 dark:to-gray-500/20',
              tool.category === 'watermark' && 'from-sky-500/10 to-blue-500/10 dark:from-sky-500/20 dark:to-blue-500/20',
              tool.category === 'ocr' && 'from-green-500/10 to-emerald-500/10 dark:from-green-500/20 dark:to-emerald-500/20',
              tool.category === 'ai' && 'from-yellow-500/10 to-amber-500/10 dark:from-yellow-500/20 dark:to-amber-500/20'
            )}
          >
            <Icon className="h-7 w-7" style={{ color: category?.color }} />
          </div>

          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
                {tool.name}
              </h1>
              <span
                className="inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium"
                style={{
                  backgroundColor: `${category?.color}15`,
                  color: category?.color,
                }}
              >
                {category?.name}
              </span>
            </div>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              {tool.description}
            </p>
            {tool.formats.length > 0 && (
              <div className="mt-1 flex flex-wrap gap-1">
                {tool.formats.map((fmt) => (
                  <span
                    key={fmt}
                    className="rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400"
                  >
                    {fmt}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-1.5">
          {headerExtra}
          {onToggleFavorite && (
            <button
              onClick={() => onToggleFavorite(tool.id)}
              className={cn(
                'rounded-lg p-2 transition-colors',
                'text-zinc-400 hover:bg-zinc-100 hover:text-zinc-600',
                'dark:text-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-zinc-300',
                isFavorite && 'text-red-500 hover:text-red-600 dark:text-red-400'
              )}
              title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
            >
              <Heart
                className="h-5 w-5"
                fill={isFavorite ? 'currentColor' : 'none'}
              />
            </button>
          )}
          {onShare && (
            <button
              onClick={onShare}
              className={cn(
                'rounded-lg p-2 transition-colors',
                'text-zinc-400 hover:bg-zinc-100 hover:text-zinc-600',
                'dark:text-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-zinc-300'
              )}
              title="Share"
            >
              <Share2 className="h-5 w-5" />
            </button>
          )}
        </div>
      </motion.div>

      {/* Content */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        {children}
      </motion.div>
    </div>
  );
}
