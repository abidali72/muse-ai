import { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Grid3X3,
  List,
  SlidersHorizontal,
  Star,
  Clock,
  Heart,
  X,
} from 'lucide-react';
import { cn } from '../lib/utils';
import { tools, categories, searchTools } from '../data/tools';
import type { ToolCategory } from '../data/tools';
import ToolCard from '../components/tool/ToolCard';
import Button from '../components/ui/Button';
import EmptyState from '../components/ui/EmptyState';
import { useSEO } from '../lib/seo';
import { SITE_URL } from '../config/seo';

type SortOption = 'az' | 'popular' | 'newest';
type FilterOption = 'all' | 'popular' | 'new' | 'favorites';

const sortLabels: Record<SortOption, string> = {
  az: 'A → Z',
  popular: 'Most Popular',
  newest: 'Recently Added',
};

const filterTabs: { value: FilterOption; label: string; icon: typeof Star }[] = [
  { value: 'all', label: 'All', icon: Grid3X3 },
  { value: 'popular', label: 'Popular', icon: Star },
  { value: 'new', label: 'New', icon: Clock },
  { value: 'favorites', label: 'Favorites', icon: Heart },
];

const categoryKeys = Object.keys(categories) as ToolCategory[];

const favoritesFromStorage = () => {
  try {
    const favs = localStorage.getItem('favorites');
    return favs ? JSON.parse(favs) : [];
  } catch {
    return [];
  }
};

export default function Tools() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState(searchParams.get('search') ?? '');
  const [activeCategory, setActiveCategory] = useState<ToolCategory | 'all'>(
    (searchParams.get('category') as ToolCategory | 'all') ?? 'all'
  );
  const [activeFilter, setActiveFilter] = useState<FilterOption>(
    (searchParams.get('filter') as FilterOption) ?? 'all'
  );
  const [sort, setSort] = useState<SortOption>(
    (searchParams.get('sort') as SortOption) ?? 'popular'
  );
  const [viewMode, setViewMode] = useState<'grid' | 'list'>(
    (searchParams.get('view') as 'grid' | 'list') ?? 'grid'
  );
  const [favorites, setFavorites] = useState<string[]>(() => favoritesFromStorage());

  useSEO({
    title: `All ${tools.length} Image Tools – Free Online Photo Editing & Conversion`,
    description: `Browse all ${tools.length} free PixelTools image tools: compressors, resizers, converters, croppers, background removers, AI upscalers, OCR scanners and social media size makers. Search, filter and edit images instantly in your browser.`,
    keywords: [
      'all image tools',
      'free photo editing tools',
      'image conversion tools',
      'online image utilities',
      'photo compressor online',
      'image toolkit',
      ...Object.values(categories).map((c) => `${c.name.toLowerCase()} image tools`),
    ],
    path: '/tools',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'All Image Tools',
      url: `${SITE_URL}/tools`,
      mainEntity: {
        '@type': 'ItemList',
        numberOfItems: tools.length,
        itemListElement: tools.map((t, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: t.name,
          description: t.description,
          url: `${SITE_URL}${t.route}`,
        })),
      },
    },
  });

  // Sync state to URL
  useEffect(() => {
    const params = new URLSearchParams();
    if (query) params.set('search', query);
    if (activeCategory !== 'all') params.set('category', activeCategory);
    if (activeFilter !== 'all') params.set('filter', activeFilter);
    if (sort !== 'popular') params.set('sort', sort);
    if (viewMode !== 'grid') params.set('view', viewMode);
    setSearchParams(params, { replace: true });
  }, [query, activeCategory, activeFilter, sort, viewMode, setSearchParams]);

  // Listen for favorites changes in localStorage
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === 'favorites') {
        setFavorites(e.newValue ? JSON.parse(e.newValue) : []);
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const filteredTools = useMemo(() => {
    let result = query ? searchTools(query) : [...tools];

    if (activeCategory !== 'all') {
      result = result.filter((t) => t.category === activeCategory);
    }

    if (activeFilter === 'popular') {
      result = result.filter((t) => t.popular);
    } else if (activeFilter === 'new') {
      result = result.filter((t) => t.isNew);
    } else if (activeFilter === 'favorites') {
      result = result.filter((t) => favorites.includes(t.id));
    }

    switch (sort) {
      case 'az':
        result.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'popular':
        result.sort((a, b) => (b.popular ? 1 : 0) - (a.popular ? 1 : 0));
        break;
      case 'newest':
        result.sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0));
        break;
    }

    return result;
  }, [query, activeCategory, activeFilter, sort, favorites]);

  const hasActiveFilters = query || activeCategory !== 'all' || activeFilter !== 'all' || sort !== 'popular';

  const clearFilters = () => {
    setQuery('');
    setActiveCategory('all');
    setActiveFilter('all');
    setSort('popular');
  };

  return (
    <div className="min-h-screen py-8 sm:py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="max-w-2xl"
        >
          <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-line/80 bg-white/80 px-3 py-1 text-xs font-bold text-primary shadow-xs backdrop-blur-md dark:border-edge dark:bg-white/[0.05] dark:text-primary-light">
            <Grid3X3 className="h-3.5 w-3.5" />
            Tool Directory
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-black text-heading dark:text-snow tracking-tight">
            All Creative Tools
          </h1>
          <p className="mt-2 text-sm sm:text-base text-body dark:text-mist">
            Browse our complete collection of {tools.length} image processing utilities across {categoryKeys.length} specialized categories.
          </p>
        </motion.div>

        {/* Search + Controls */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="mt-8 space-y-4"
        >
          {/* Search bar */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted dark:text-fog" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search tools by name, action or category..."
                className="w-full rounded-2xl border border-line/80 bg-white/80 py-3 pl-10 pr-10 text-sm font-medium text-heading shadow-xs backdrop-blur-md transition-all placeholder:text-muted focus:border-primary/50 focus:outline-none focus:ring-4 focus:ring-primary/10 dark:border-edge/80 dark:bg-onyx/70 dark:text-snow dark:placeholder:text-fog dark:focus:border-primary-light/50"
              />
              {query && (
                <button
                  onClick={() => setQuery('')}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted hover:bg-coal/[0.06] hover:text-heading dark:text-fog dark:hover:bg-white/[0.08] dark:hover:text-snow"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              {/* Sort */}
              <div className="relative">
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value as SortOption)}
                  className="appearance-none rounded-xl border border-line/80 bg-white/80 py-2.5 pl-3.5 pr-9 text-xs font-bold text-body shadow-xs backdrop-blur-md transition-all focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/10 dark:border-edge/80 dark:bg-onyx/70 dark:text-mist"
                >
                  {Object.entries(sortLabels).map(([val, label]) => (
                    <option key={val} value={val}>
                      {label}
                    </option>
                  ))}
                </select>
                <SlidersHorizontal className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted dark:text-fog" />
              </div>

              {/* View toggle */}
              <div className="flex rounded-xl border border-line/80 bg-white/80 p-1 shadow-xs backdrop-blur-md dark:border-edge/80 dark:bg-onyx/70">
                <button
                  onClick={() => setViewMode('grid')}
                  className={cn(
                    'rounded-lg p-2 transition-all duration-200',
                    viewMode === 'grid'
                      ? 'bg-primary text-white shadow-xs'
                      : 'text-muted hover:text-heading dark:text-fog dark:hover:text-snow'
                  )}
                >
                  <Grid3X3 className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={cn(
                    'rounded-lg p-2 transition-all duration-200',
                    viewMode === 'list'
                      ? 'bg-primary text-white shadow-xs'
                      : 'text-muted hover:text-heading dark:text-fog dark:hover:text-snow'
                  )}
                >
                  <List className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Filter tabs */}
          <div className="flex flex-wrap items-center gap-2">
            {filterTabs.map(({ value, label, icon: Icon }) => (
              <button
                key={value}
                onClick={() => setActiveFilter(value)}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-1.5 text-xs font-bold transition-all duration-200',
                  activeFilter === value
                    ? 'border-primary/50 bg-primary/10 text-primary shadow-xs dark:border-primary-light/40 dark:bg-primary-light/15 dark:text-primary-light'
                    : 'border-line/80 bg-white/70 text-body hover:border-primary/30 hover:bg-white hover:text-heading dark:border-edge/80 dark:bg-white/[0.03] dark:text-mist dark:hover:bg-white/[0.06] dark:hover:text-snow'
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </button>
            ))}

            {hasActiveFilters && (
              <Button
                variant="ghost"
                size="sm"
                onClick={clearFilters}
                className="ml-1 text-muted hover:text-heading dark:text-fog dark:hover:text-snow text-xs"
              >
                <X className="mr-1 h-3.5 w-3.5" />
                Clear filters
              </Button>
            )}
          </div>

          {/* Category pills */}
          <div className="flex flex-wrap gap-1.5">
            <button
              onClick={() => setActiveCategory('all')}
              className={cn(
                'rounded-xl border px-3 py-1.5 text-xs font-bold transition-all duration-200',
                activeCategory === 'all'
                  ? 'border-primary/50 bg-primary text-white shadow-xs'
                  : 'border-line/70 bg-white/60 text-body hover:border-primary/30 hover:text-heading dark:border-edge/70 dark:bg-white/[0.03] dark:text-mist dark:hover:text-snow'
              )}
            >
              All Categories
            </button>
            {categoryKeys.map((key) => {
              const cat = categories[key];
              const isSelected = activeCategory === key;
              return (
                <button
                  key={key}
                  onClick={() => setActiveCategory(key)}
                  className={cn(
                    'rounded-xl border px-3 py-1.5 text-xs font-bold transition-all duration-200',
                    isSelected
                      ? 'border-primary/50 bg-primary/15 text-primary shadow-xs dark:bg-primary-light/20 dark:text-primary-light dark:border-primary-light/40'
                      : 'border-line/70 bg-white/60 text-body hover:border-primary/30 hover:text-heading dark:border-edge/70 dark:bg-white/[0.03] dark:text-mist dark:hover:text-snow'
                  )}
                >
                  <span className="inline-block mr-1.5 h-2 w-2 rounded-full" style={{ backgroundColor: cat.color }} />
                  {cat.name}
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* Results count */}
        <div className="mt-6 flex items-center justify-between">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {filteredTools.length} tool{filteredTools.length !== 1 ? 's' : ''} found
          </p>
        </div>

        {/* Tools grid / list */}
        {filteredTools.length === 0 ? (
          <EmptyState
            title="No tools found"
            description="Try adjusting your search or filter criteria."
            icon={<Search className="h-12 w-12" />}
            action={
              <Button variant="outline" onClick={clearFilters}>
                Clear all filters
              </Button>
            }
          />
        ) : (
          <motion.div
            layout
            className={cn(
              'mt-4 gap-4',
              viewMode === 'grid'
                ? 'grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
                : 'flex flex-col'
            )}
          >
            <AnimatePresence mode="popLayout">
              {filteredTools.map((tool) => (
                <motion.div
                  key={tool.id}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                >
                  <ToolCard tool={tool} />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>
    </div>
  );
}
