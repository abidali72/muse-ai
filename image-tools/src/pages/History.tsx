import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Clock,
  Trash2,
  RotateCcw,
  X,
  Image as ImageIcon,
} from 'lucide-react';
import { cn } from '../lib/utils';
import { getToolById } from '../data/tools';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';
import { useSEO } from '../lib/seo';

interface HistoryItem {
  toolId: string;
  fileName: string;
  date: string;
  result: 'success' | 'error' | 'pending';
  processingType?: string;
  fileSize?: string;
}

const gradients = [
  'from-purple-400 to-pink-500',
  'from-blue-400 to-cyan-500',
  'from-emerald-400 to-teal-500',
  'from-orange-400 to-red-500',
  'from-indigo-400 to-purple-500',
  'from-pink-400 to-rose-500',
  'from-amber-400 to-yellow-500',
  'from-sky-400 to-blue-500',
];

const demoHistory: HistoryItem[] = [
  { toolId: 'image-compressor', fileName: 'vacation-photo.jpg', date: '2026-08-21T10:30:00', result: 'success', processingType: 'Compression', fileSize: '4.2 MB' },
  { toolId: 'png-to-jpg', fileName: 'screenshot.png', date: '2026-08-20T15:45:00', result: 'success', processingType: 'Format Conversion', fileSize: '1.8 MB' },
  { toolId: 'background-remover', fileName: 'product-shot.jpg', date: '2026-08-20T09:12:00', result: 'success', processingType: 'Background Removal', fileSize: '3.1 MB' },
  { toolId: 'image-resizer', fileName: 'banner-design.png', date: '2026-08-19T18:20:00', result: 'success', processingType: 'Resize', fileSize: '2.5 MB' },
  { toolId: 'image-cropper', fileName: 'profile-pic.jpg', date: '2026-08-19T11:00:00', result: 'error', processingType: 'Crop', fileSize: '5.0 MB' },
  { toolId: 'jpg-to-webp', fileName: 'hero-image.jpg', date: '2026-08-18T14:30:00', result: 'success', processingType: 'Format Conversion', fileSize: '1.2 MB' },
  { toolId: 'image-editor', fileName: 'social-post.png', date: '2026-08-18T08:15:00', result: 'success', processingType: 'Edit', fileSize: '3.8 MB' },
  { toolId: 'batch-compressor', fileName: 'photos.zip (24 files)', date: '2026-08-17T16:45:00', result: 'success', processingType: 'Batch Compression', fileSize: '89.3 MB' },
];

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffHours < 1) return 'Just now';
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function getHistory(): HistoryItem[] {
  try {
    const stored = localStorage.getItem('processingHistory');
    if (stored) return JSON.parse(stored);
  } catch {
    // ignore
  }
  return demoHistory;
}

export default function History() {
  const [history, setHistory] = useState<HistoryItem[]>(getHistory);

  useSEO({
    title: 'Processing History',
    description: 'Your recent image processing activity, stored privately in your browser.',
    path: '/history',
    noindex: true,
  });

  useEffect(() => {
    if (history !== demoHistory) {
      localStorage.setItem('processingHistory', JSON.stringify(history));
    }
  }, [history]);

  const deleteItem = (index: number) => {
    setHistory((prev) => prev.filter((_, i) => i !== index));
  };

  const clearAll = () => {
    setHistory([]);
  };

  const reopenItem = (item: HistoryItem) => {
    const tool = getToolById(item.toolId);
    if (tool) {
      window.location.href = tool.route;
    }
  };

  return (
    <div className="min-h-screen py-8 sm:py-12">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="flex items-start justify-between"
        >
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Processing History
            </h1>
            <p className="mt-2 text-gray-500 dark:text-gray-400">
              View and manage your recent image processing tasks
            </p>
          </div>
          {history.length > 0 && (
            <Button variant="danger" size="sm" onClick={clearAll}>
              <Trash2 className="mr-1.5 h-3.5 w-3.5" />
              Clear All
            </Button>
          )}
        </motion.div>

        {/* History List */}
        {history.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <EmptyState
              icon={<Clock className="h-8 w-8" />}
              title="No history yet"
              description="Your processed images will appear here. Start by using a tool."
              action={{
                label: 'Browse Tools',
                onClick: () => {
                  window.location.href = '/tools';
                },
              }}
            />
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="mt-6 space-y-3"
          >
            <AnimatePresence>
              {history.map((item, index) => {
                const tool = getToolById(item.toolId);
                const gradient = gradients[index % gradients.length];

                return (
                  <motion.div
                    key={`${item.toolId}-${item.date}-${index}`}
                    layout
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20, height: 0 }}
                    transition={{ duration: 0.3 }}
                    className={cn(
                      'group flex items-center gap-4 rounded-xl border p-4',
                      'border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900',
                      'transition-colors hover:bg-gray-50 dark:hover:bg-gray-800/50'
                    )}
                  >
                    {/* Tool Icon */}
                    <div
                      className={cn(
                        'flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br',
                        gradient
                      )}
                    >
                      {tool ? (
                        <span className="text-sm font-bold text-white">
                          {tool.name.charAt(0)}
                        </span>
                      ) : (
                        <ImageIcon className="h-5 w-5 text-white" />
                      )}
                    </div>

                    {/* File Thumbnail Placeholder */}
                    <div className="hidden h-10 w-10 shrink-0 overflow-hidden rounded-lg sm:block">
                      <div className={cn('h-full w-full bg-gradient-to-br', gradient, 'opacity-40')} />
                    </div>

                    {/* Info */}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="truncate text-sm font-medium text-gray-900 dark:text-white">
                          {item.fileName}
                        </p>
                        <Badge
                          variant={
                            item.result === 'success'
                              ? 'success'
                              : item.result === 'error'
                              ? 'danger'
                              : 'warning'
                          }
                        >
                          {item.result}
                        </Badge>
                      </div>
                      <div className="mt-0.5 flex items-center gap-3 text-xs text-gray-500 dark:text-gray-400">
                        <span>{tool?.name ?? 'Unknown tool'}</span>
                        {item.processingType && (
                          <>
                            <span className="text-gray-300 dark:text-gray-600">·</span>
                            <span>{item.processingType}</span>
                          </>
                        )}
                        {item.fileSize && (
                          <>
                            <span className="text-gray-300 dark:text-gray-600">·</span>
                            <span>{item.fileSize}</span>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Date */}
                    <div className="hidden text-right sm:block">
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {formatDate(item.date)}
                      </p>
                    </div>

                    {/* Actions */}
                    <div className="flex shrink-0 items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => reopenItem(item)}
                        title="Reopen in tool"
                      >
                        <RotateCcw className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => deleteItem(index)}
                        title="Delete"
                        className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </motion.div>
        )}
      </div>
    </div>
  );
}
