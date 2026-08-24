import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Image as ImageIcon,
  HardDrive,
  Wrench,
  FolderOpen,
  ArrowRight,
  TrendingUp,
  Zap,
  Heart,
} from 'lucide-react';
import { cn } from '../lib/utils';
import { getToolById } from '../data/tools';
import ToolCard from '../components/tool/ToolCard';
import Button from '../components/ui/Button';
import { useSEO } from '../lib/seo';

const stagger = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.06 } },
};

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' as const } },
};

const overviewCards = [
  { label: 'Images Processed', value: '47', icon: ImageIcon, color: 'from-purple-500 to-indigo-500', change: '+5 this week' },
  { label: 'Storage Used', value: '2.3 GB', icon: HardDrive, color: 'from-blue-500 to-cyan-500', change: '1.7 GB free' },
  { label: 'Tools Used', value: '12', icon: Wrench, color: 'from-emerald-500 to-teal-500', change: '3 new tools' },
  { label: 'Saved Projects', value: '5', icon: FolderOpen, color: 'from-amber-500 to-orange-500', change: '2 recent' },
];

const recentActivity = [
  { tool: 'Image Compressor', action: 'Compressed vacation-photo.jpg', time: '2 hours ago', gradient: 'from-purple-400 to-pink-500' },
  { tool: 'Background Remover', action: 'Removed background from product.png', time: '5 hours ago', gradient: 'from-emerald-400 to-teal-500' },
  { tool: 'PNG to JPG', action: 'Converted screenshot.png to JPG', time: 'Yesterday', gradient: 'from-blue-400 to-cyan-500' },
  { tool: 'Image Resizer', action: 'Resized banner to 1200x628', time: 'Yesterday', gradient: 'from-orange-400 to-red-500' },
  { tool: 'Image Cropper', action: 'Cropped profile-pic.jpg to circle', time: '2 days ago', gradient: 'from-pink-400 to-rose-500' },
  { tool: 'Batch Compressor', action: 'Compressed 24 photos (89.3 MB)', time: '3 days ago', gradient: 'from-indigo-400 to-purple-500' },
];

const recentFiles = [
  { name: 'vacation-photo.jpg', size: '4.2 MB', gradient: 'from-purple-400 to-pink-500' },
  { name: 'product-shot.png', size: '3.1 MB', gradient: 'from-emerald-400 to-teal-500' },
  { name: 'screenshot.png', size: '1.8 MB', gradient: 'from-blue-400 to-cyan-500' },
  { name: 'banner-design.jpg', size: '2.5 MB', gradient: 'from-orange-400 to-red-500' },
  { name: 'profile-pic.png', size: '1.2 MB', gradient: 'from-pink-400 to-rose-500' },
  { name: 'hero-image.webp', size: '3.8 MB', gradient: 'from-amber-400 to-yellow-500' },
];

const favoriteToolIds = ['image-compressor', 'background-remover', 'image-resizer', 'image-editor'];

export default function Dashboard() {
  const favoriteTools = favoriteToolIds
    .map(getToolById)
    .filter(Boolean) as NonNullable<ReturnType<typeof getToolById>>[];

  useSEO({
    title: 'Your Dashboard',
    description: 'Your personal PixelTools dashboard with quick access to your favorite image tools.',
    path: '/dashboard',
    noindex: true,
  });

  return (
    <div className="min-h-screen py-10 sm:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Welcome Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="max-w-2xl"
        >
          <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-line/80 bg-white/80 px-3 py-1 text-xs font-bold text-primary shadow-xs backdrop-blur-md dark:border-edge dark:bg-white/[0.05] dark:text-primary-light">
            <Zap className="h-3.5 w-3.5" />
            Creator Dashboard
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-black tracking-tight text-heading dark:text-snow">
            Workspace Overview
          </h1>
          <p className="mt-2 text-sm sm:text-base text-body dark:text-mist">
            Track your image operations, manage stored assets, and access quick actions in one central hub.
          </p>
        </motion.div>

        {/* Overview Cards */}
        <motion.div
          variants={stagger}
          initial="hidden"
          animate="show"
          className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          {overviewCards.map((card) => (
            <motion.div key={card.label} variants={fadeUp}>
              <div className="group relative overflow-hidden rounded-2xl border border-line/80 bg-white/80 p-5 shadow-xs backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:bg-white hover:shadow-md dark:border-edge/80 dark:bg-onyx/50 dark:hover:border-primary-light/40 dark:hover:bg-onyx/90">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-muted dark:text-fog">
                      {card.label}
                    </p>
                    <p className="mt-2 font-display text-3xl font-black tracking-tight text-heading dark:text-snow">
                      {card.value}
                    </p>
                    <p className="mt-1.5 flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                      <TrendingUp className="h-3.5 w-3.5" />
                      {card.change}
                    </p>
                  </div>
                  <div
                    className={cn(
                      'flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br shadow-sm transition-transform duration-300 group-hover:scale-110',
                      card.color
                    )}
                  >
                    <card.icon className="h-5 w-5 text-white" />
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Recent Activity + Favorite Tools */}
        <div className="mt-12 grid gap-8 lg:grid-cols-3">
          {/* Recent Activity */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="lg:col-span-2"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-extrabold tracking-tight text-heading dark:text-snow">
                Recent Activity
              </h2>
              <Button asChild variant="ghost" size="sm">
                <Link to="/history">
                  View full history
                  <ArrowRight className="ml-1 h-3.5 w-3.5" />
                </Link>
              </Button>
            </div>
            <div className="mt-4 space-y-2.5">
              {recentActivity.map((item, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: 0.08 * index }}
                  className={cn(
                    'flex items-center gap-3.5 rounded-2xl border p-3.5 backdrop-blur-md',
                    'border-line/70 bg-white/70 shadow-xs dark:border-edge/70 dark:bg-onyx/40',
                    'transition-all duration-200 hover:border-primary/30 hover:bg-white dark:hover:bg-onyx/80'
                  )}
                >
                  <div
                    className={cn(
                      'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-xs',
                      item.gradient
                    )}
                  >
                    <Zap className="h-4 w-4 text-white" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-heading dark:text-snow">
                      {item.action}
                    </p>
                    <p className="text-xs font-medium text-muted dark:text-fog">
                      {item.tool}
                    </p>
                  </div>
                  <span className="shrink-0 text-xs font-semibold text-muted dark:text-fog">
                    {item.time}
                  </span>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Favorite Tools */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Heart className="h-5 w-5 text-red-500" />
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Favorites
                </h2>
              </div>
              <Button asChild variant="ghost" size="sm">
                <Link to="/favorites">
                  View all
                  <ArrowRight className="ml-1 h-4 w-4" />
                </Link>
              </Button>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3">
              {favoriteTools.map((tool) => (
                <ToolCard key={tool.id} tool={tool} />
              ))}
            </div>
          </motion.div>
        </div>

        {/* Recent Files */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="mt-10"
        >
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Recent Files
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {recentFiles.map((file, index) => (
              <motion.div
                key={file.name}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3, delay: 0.05 * index }}
                className={cn(
                  'group flex items-center gap-3 rounded-xl border p-4',
                  'border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900',
                  'transition-all hover:shadow-md hover:shadow-gray-200/50 dark:hover:shadow-zinc-800/50'
                )}
              >
                <div
                  className={cn(
                    'flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br opacity-80',
                    file.gradient
                  )}
                >
                  <ImageIcon className="h-5 w-5 text-white" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-gray-900 dark:text-white">
                    {file.name}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {file.size}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
