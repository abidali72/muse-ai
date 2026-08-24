import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Image as ImageIcon,
  FileImage,
  Sparkles,
} from 'lucide-react';
import { tools, categories } from '../data/tools';
import type { ToolCategory } from '../data/tools';
import ToolCard from '../components/tool/ToolCard';
import Button from '../components/ui/Button';
import EmptyState from '../components/ui/EmptyState';
import { getLucideIcon } from '../components/tool/iconMap';
import { useSEO } from '../lib/seo';
import { SITE_URL } from '../config/seo';

export default function CategoryPage() {
  const { category: categoryParam } = useParams<{ category: string }>();
  const categoryKey = categoryParam as ToolCategory | undefined;
  const category = categoryKey ? categories[categoryKey] : undefined;
  const categoryTools = category && categoryKey ? tools.filter((t) => t.category === categoryKey) : [];

  useSEO({
    title: category
      ? `${category.name} Image Tools – ${categoryTools.length} Free Online Tools`
      : 'Category Not Found',
    description: category
      ? `Free online ${category.name.toLowerCase()} image tools. ${category.description} – ${categoryTools.length} browser-based tools, no sign-up, no watermarks. Includes ${categoryTools
          .slice(0, 5)
          .map((t) => t.name)
          .join(', ')} and more.`
      : "The category you're looking for doesn't exist. Browse all free image tools on PixelTools.",
    keywords: category
      ? [
          `${category.name.toLowerCase()} image tools`,
          `free image ${category.name.toLowerCase()}`,
          `${category.description.toLowerCase()}`,
          ...categoryTools.map((t) => t.name.toLowerCase()),
        ]
      : ['image tools'],
    path: category ? `/category/${categoryKey}` : '/tools',
    jsonLd:
      category && categoryKey
        ? [
            {
              '@context': 'https://schema.org',
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
                { '@type': 'ListItem', position: 2, name: 'Tools', item: `${SITE_URL}/tools` },
                {
                  '@type': 'ListItem',
                  position: 3,
                  name: `${category.name} Tools`,
                  item: `${SITE_URL}/category/${categoryKey}`,
                },
              ],
            },
            {
              '@context': 'https://schema.org',
              '@type': 'ItemList',
              name: `${category.name} Image Tools`,
              numberOfItems: categoryTools.length,
              itemListElement: categoryTools.map((t, i) => ({
                '@type': 'ListItem',
                position: i + 1,
                name: t.name,
                url: `${SITE_URL}${t.route}`,
              })),
            },
          ]
        : undefined,
  });

  if (!category || !categoryKey) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
        <div className="rounded-3xl bg-coal/[0.05] p-8 dark:bg-white/[0.05]">
          <FileImage className="mx-auto h-16 w-16 text-muted dark:text-fog" />
        </div>
        <h1 className="mt-6 font-display text-2xl font-bold text-heading dark:text-snow">
          Category not found
        </h1>
        <p className="mt-2 text-sm text-body dark:text-mist">
          The category you're looking for doesn't exist or has been removed.
        </p>
        <Button asChild className="mt-6">
          <Link to="/tools">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Browse all tools
          </Link>
        </Button>
      </div>
    );
  }

  const Icon = getLucideIcon(category.icon);

  return (
    <div className="min-h-screen py-10 sm:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <motion.nav
          initial={{ opacity: 0, x: -12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3 }}
          className="flex items-center gap-2 text-xs font-bold text-muted dark:text-fog"
        >
          <Link to="/tools" className="hover:text-primary dark:hover:text-primary-light transition-colors">
            Tools
          </Link>
          <span>/</span>
          <span className="text-heading dark:text-snow">{category.name}</span>
        </motion.nav>

        {/* Category Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.05 }}
          className="mt-6"
        >
          <div
            className="relative overflow-hidden rounded-3xl border border-line/80 bg-white/80 p-8 shadow-sm backdrop-blur-xl dark:border-edge/80 dark:bg-onyx/60 sm:p-10"
          >
            <div
              className="pointer-events-none absolute -top-16 -right-16 h-64 w-64 rounded-full blur-3xl opacity-30"
              style={{ backgroundColor: category.color }}
            />
            <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center">
              <div
                className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl shadow-md transition-transform hover:scale-105"
                style={{
                  backgroundColor: `${category.color}20`,
                  boxShadow: `0 8px 24px -4px ${category.color}40, inset 0 0 0 1px ${category.color}40`,
                }}
              >
                <Icon className="h-8 w-8" style={{ color: category.color }} />
              </div>
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="font-display text-2xl font-black tracking-tight text-heading dark:text-snow sm:text-3xl">
                    {category.name}
                  </h1>
                  <span
                    className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-black uppercase tracking-wider"
                    style={{
                      backgroundColor: `${category.color}18`,
                      color: category.color,
                    }}
                  >
                    <Sparkles className="h-3 w-3" />
                    {categoryTools.length} tools
                  </span>
                </div>
                <p className="mt-2 max-w-xl text-sm leading-relaxed text-body dark:text-mist">
                  {category.description}
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-4 text-xs font-semibold text-muted dark:text-fog">
                  <span className="flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    100% Free & Unlimited
                  </span>
                  <span>·</span>
                  <span>No Registration Required</span>
                  <span>·</span>
                  <span>Client-Side & Private</span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Tools Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mt-8"
        >
          {categoryTools.length === 0 ? (
            <EmptyState
              title="No tools in this category yet"
              description="We're working on adding tools to this category. Check back soon!"
              icon={<ImageIcon className="h-12 w-12" />}
              action={
                <Button asChild variant="outline">
                  <Link to="/tools">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Browse all tools
                  </Link>
                </Button>
              }
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {categoryTools.map((tool, i) => (
                <motion.div
                  key={tool.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.1 + i * 0.03 }}
                >
                  <ToolCard tool={tool} />
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
