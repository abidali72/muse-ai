import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Clock, X, ArrowRight } from 'lucide-react';
import { cn } from '../lib/utils';
import { getToolById } from '../data/tools';
import ToolCard from '../components/tool/ToolCard';
import Button from '../components/ui/Button';
import EmptyState from '../components/ui/EmptyState';
import { useSEO } from '../lib/seo';

const stagger = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.05 } },
};

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' as const } },
};

function getFavorites(): string[] {
  try {
    return JSON.parse(localStorage.getItem('favoriteTools') ?? '[]');
  } catch {
    return [];
  }
}

function setFavorites(ids: string[]) {
  localStorage.setItem('favoriteTools', JSON.stringify(ids));
}

function getRecent(): string[] {
  try {
    return JSON.parse(localStorage.getItem('recentTools') ?? '[]');
  } catch {
    return [];
  }
}

export default function Favorites() {
  const [favoriteIds, setFavoriteIds] = useState<string[]>(getFavorites);
  const recentIds = useMemo(() => getRecent(), []);

  useSEO({
    title: 'Your Favorite Tools',
    description: 'Your saved PixelTools image tools, stored privately in your browser.',
    path: '/favorites',
    noindex: true,
  });

  useEffect(() => {
    setFavorites(favoriteIds);
  }, [favoriteIds]);

  const favoriteTools = useMemo(
    () => favoriteIds.map(getToolById).filter(Boolean) as NonNullable<ReturnType<typeof getToolById>>[],
    [favoriteIds]
  );

  const recentTools = useMemo(
    () => recentIds.map(getToolById).filter(Boolean) as NonNullable<ReturnType<typeof getToolById>>[],
    [recentIds]
  );

  const removeFavorite = (id: string) => {
    setFavoriteIds((prev) => prev.filter((fid) => fid !== id));
  };

  return (
    <div className="min-h-screen py-8 sm:py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Your Favorite Tools
          </h1>
          <p className="mt-2 text-gray-500 dark:text-gray-400">
            Quickly access the tools you love most
          </p>
        </motion.div>

        {/* Favorite Tools */}
        {favoriteTools.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <EmptyState
              icon={<Heart className="h-8 w-8" />}
              title="No favorites yet"
              description="Click the heart icon on any tool to add it to your favorites."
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
            variants={stagger}
            initial="hidden"
            animate="show"
            className="mt-8"
          >
            <motion.div variants={fadeUp} className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Favorites ({favoriteTools.length})
              </h2>
            </motion.div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              <AnimatePresence mode="popLayout">
                {favoriteTools.map((tool) => (
                  <motion.div
                    key={tool.id}
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    variants={fadeUp}
                    className="relative"
                  >
                    <ToolCard tool={tool} />
                    <button
                      onClick={() => removeFavorite(tool.id)}
                      className={cn(
                        'absolute right-2 top-2 z-10 rounded-full p-1.5',
                        'bg-white/80 text-red-500 shadow-sm backdrop-blur-sm',
                        'dark:bg-zinc-800/80',
                        'transition-colors hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/30'
                      )}
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </motion.div>
        )}

        {/* Recently Used */}
        {recentTools.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="mt-16"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-gray-400" />
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Recently Used
                </h2>
              </div>
              <Button asChild variant="ghost" size="sm">
                <Link to="/tools">
                  View all
                  <ArrowRight className="ml-1 h-4 w-4" />
                </Link>
              </Button>
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {recentTools.slice(0, 8).map((tool) => (
                <motion.div key={tool.id} variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true }}>
                  <ToolCard tool={tool} />
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
