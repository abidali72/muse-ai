import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Upload,
  Search,
  ArrowRight,
  Sparkles,
  Wand2,
  Flame,
  Star,
} from 'lucide-react';
import { tools, categories } from '../data/tools';
import type { ToolCategory, Tool } from '../data/tools';
import { getLucideIcon } from '../components/tool/iconMap';
import Button from '../components/ui/Button';
import { useSEO } from '../lib/seo';
import { SITE_URL } from '../config/seo';

const stats = [
  { value: '155+', label: 'Tools' },
  { value: '13', label: 'Categories' },
  { value: '100%', label: 'Free' },
  { value: '0', label: 'Sign-ups' },
];

const stagger = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.04 } },
};

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: 'easeOut' as const } },
};

/* ── Compact tool chip ─────────────────────────── */
function ToolChip({ tool }: { tool: Tool }) {
  const Icon = getLucideIcon(tool.icon);
  const color = categories[tool.category].color;

  return (
    <Link
      to={tool.route}
      className={cnChip}
      style={{ '--chip-color': color } as React.CSSProperties}
    >
      <span
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition-all duration-300 group-hover:scale-110 group-hover:shadow-[0_4px_12px_-2px_var(--chip-color)]"
        style={{
          backgroundColor: `${color}18`,
          boxShadow: `inset 0 0 0 1px ${color}30`,
        }}
      >
        <Icon className="h-4 w-4 transition-transform duration-300" style={{ color }} />
      </span>
      <span className="min-w-0 flex-1 truncate text-xs font-bold text-heading group-hover:text-primary dark:text-snow dark:group-hover:text-primary-light transition-colors">
        {tool.name}
      </span>
      {tool.popular && (
        <span className="inline-flex items-center gap-0.5 rounded-md bg-amber-500/10 px-1.5 py-0.5 text-[10px] font-extrabold text-amber-500 dark:bg-amber-500/15">
          <Flame className="h-3 w-3 shrink-0 text-amber-500" fill="currentColor" />
        </span>
      )}
      {tool.isNew && (
        <span className="inline-flex items-center gap-0.5 rounded-md bg-accent/10 px-1.5 py-0.5 text-[10px] font-extrabold text-accent dark:bg-accent/15">
          <Star className="h-3 w-3 shrink-0 text-accent" fill="currentColor" />
        </span>
      )}
      <ArrowRight className="chip-arrow h-3.5 w-3.5 shrink-0" />
    </Link>
  );
}

const cnChip =
  'group relative flex items-center gap-3 rounded-2xl border border-line/80 bg-white/70 p-2.5 backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:bg-white hover:shadow-[0_12px_28px_-8px_rgb(124_58_237/0.25)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:border-edge/70 dark:bg-onyx/40 dark:hover:border-primary-light/40 dark:hover:bg-onyx/80 dark:hover:shadow-[0_12px_28px_-8px_rgb(124_58_237/0.35)]';

/* ── Home ──────────────────────────────────────── */
export default function Home() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const categoryEntries = Object.entries(categories) as [ToolCategory, (typeof categories)[ToolCategory]][];

  useSEO({
    title: 'Free Online Image Tools – Compress, Resize, Convert & Edit Images',
    description:
      'PixelTools offers 155+ free online image tools: compress JPG/PNG/WebP, resize, crop, convert formats, remove backgrounds, upscale with AI, OCR text extraction and more. No sign-up, no watermarks – everything runs in your browser.',
    keywords: [
      'free image tools',
      'online photo editor',
      'image compressor',
      'image resizer',
      'convert jpg to png',
      'webp converter',
      'background remover',
      'ai image upscaler',
      'image cropper online',
      'ocr image to text',
      'photo editing tools free',
      'heic to jpg converter',
      'image tools no watermark',
    ],
    path: '/',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'Free Online Image Tools',
      url: `${SITE_URL}/`,
      description: 'Directory of 155+ free browser-based image tools organized into 13 categories.',
      mainEntity: {
        '@type': 'ItemList',
        itemListElement: (Object.keys(categories) as ToolCategory[]).map((key, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: `${categories[key].name} Tools`,
          url: `${SITE_URL}/category/${key}`,
        })),
      },
    },
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/tools?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const jumpTo = (key: ToolCategory) => {
    document.getElementById(`cat-${key}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="min-h-screen">
      {/* ── Compact Hero ─────────────────────────── */}
      <section className="aurora relative overflow-hidden">
        <div className="grid-pattern absolute inset-0" />

        <div className="relative mx-auto max-w-6xl px-4 pb-12 pt-28 sm:px-6 sm:pt-36 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: 'easeOut' as const }}
            className="mx-auto max-w-3xl text-center"
          >
            <h1 className="font-display text-4xl font-black leading-[1.08] tracking-tight text-heading dark:text-snow sm:text-5xl lg:text-6xl">
              Every Image Tool.
              <br />
              <span className="text-prism">Crafted to Perfection.</span>
            </h1>

            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-body dark:text-mist sm:text-base font-normal">
              The ultimate high-performance directory of {tools.length} creative tools — compress,
              resize, convert, edit, enhance, and generate in milliseconds.
            </p>

            {/* Search */}
            <form onSubmit={handleSearch} className="group relative mx-auto mt-8 max-w-lg">
              <div className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-primary via-primary-glow to-accent opacity-0 blur-lg transition-opacity duration-300 group-focus-within:opacity-75" />
              <div className="relative flex items-center rounded-2xl border border-line/80 bg-white/90 p-1.5 shadow-[var(--shadow-card)] backdrop-blur-xl transition-all focus-within:border-primary/60 dark:border-edge/80 dark:bg-onyx/90">
                <Search className="ml-3.5 h-4 w-4 shrink-0 text-muted dark:text-fog" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={`Search all ${tools.length} creative tools…`}
                  className="w-full bg-transparent px-3 py-2.5 text-sm font-medium text-heading outline-none placeholder:text-muted dark:text-snow dark:placeholder:text-fog"
                />
                <Button type="submit" size="sm" className="shrink-0">
                  Search
                </Button>
              </div>
            </form>

            {/* Actions */}
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5">
              <Button asChild size="md">
                <Link to="/tools">
                  <Wand2 className="mr-1 h-4 w-4" />
                  Explore All Tools
                </Link>
              </Button>
              <Button asChild variant="outline" size="md">
                <label className="cursor-pointer">
                  <Upload className="mr-1 h-4 w-4" />
                  Quick Upload
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={() => navigate('/tools')}
                  />
                </label>
              </Button>
            </div>

            {/* Inline stats cards */}
            <div className="mx-auto mt-10 grid max-w-2xl grid-cols-2 gap-3 sm:grid-cols-4">
              {stats.map((s) => (
                <div
                  key={s.label}
                  className="rounded-2xl border border-line/60 bg-white/60 p-3.5 text-center shadow-sm backdrop-blur-md transition-all hover:border-primary/30 hover:bg-white/90 dark:border-edge/60 dark:bg-white/[0.03] dark:hover:bg-white/[0.06]"
                >
                  <div className="font-display text-2xl font-black tracking-tight stat-number sm:text-3xl">
                    {s.value}
                  </div>
                  <div className="mt-1 text-[11px] font-bold uppercase tracking-wider text-muted dark:text-fog">
                    {s.label}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── Sticky category quick-nav ────────────── */}
      <nav className="sticky top-[4.25rem] z-30 border-y border-line/80 bg-paper/85 backdrop-blur-xl dark:border-edge/80 dark:bg-ink/85 sm:top-[4.75rem]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex gap-2 overflow-x-auto py-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {categoryEntries.map(([key, cat]) => {
              const Icon = getLucideIcon(cat.icon);
              return (
                <button
                  key={key}
                  onClick={() => jumpTo(key)}
                  className="group flex shrink-0 items-center gap-2 rounded-xl border border-line/70 bg-white/80 px-3.5 py-1.5 text-xs font-bold text-body shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/45 hover:bg-white hover:text-primary dark:border-edge/70 dark:bg-white/[0.04] dark:text-mist dark:hover:border-primary-light/50 dark:hover:text-primary-light"
                >
                  <Icon className="h-3.5 w-3.5 transition-transform group-hover:scale-110" style={{ color: cat.color }} />
                  {cat.name}
                  <span className="rounded-md bg-coal/[0.06] px-1.5 py-0.5 text-[10px] font-extrabold text-muted dark:bg-white/[0.08] dark:text-fog">
                    {tools.filter((t) => t.category === key).length}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* ── All tools directory ──────────────────── */}
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {categoryEntries.map(([key, cat]) => {
          const catTools = tools.filter((t) => t.category === key);
          const Icon = getLucideIcon(cat.icon);

          return (
            <section
              key={key}
              id={`cat-${key}`}
              className="scroll-mt-36 border-b border-line/80 py-12 last:border-b-0 dark:border-edge/80 sm:py-14"
            >
              <motion.div
                variants={stagger}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, margin: '-40px' }}
              >
                {/* Section header */}
                <motion.div variants={fadeUp} className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <div
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl shadow-sm transition-transform duration-300 hover:scale-105"
                      style={{
                        backgroundColor: `${cat.color}18`,
                        boxShadow: `0 4px 14px -3px ${cat.color}35, inset 0 0 0 1px ${cat.color}35`,
                      }}
                    >
                      <Icon className="h-5 w-5" style={{ color: cat.color }} />
                    </div>
                    <div>
                      <h2 className="font-display text-xl font-black tracking-tight text-heading dark:text-snow sm:text-2xl">
                        {cat.name}
                      </h2>
                      <p className="text-xs font-medium text-body dark:text-mist">{cat.description}</p>
                    </div>
                    <span
                      className="ml-1 hidden rounded-full px-3 py-1 text-[11px] font-black uppercase tracking-wider sm:inline-block"
                      style={{ backgroundColor: `${cat.color}18`, color: cat.color }}
                    >
                      {catTools.length} tools
                    </span>
                  </div>
                  <Link
                    to={`/category/${key}`}
                    className="group hidden shrink-0 items-center gap-1.5 text-xs font-black uppercase tracking-wider text-primary transition-colors hover:text-primary-deep dark:text-primary-light sm:inline-flex"
                  >
                    View category
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </Link>
                </motion.div>

                {/* Dense chip grid */}
                <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
                  {catTools.map((tool) => (
                    <motion.div key={tool.id} variants={fadeUp}>
                      <ToolChip tool={tool} />
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            </section>
          );
        })}
      </div>

      {/* ── CTA ──────────────────────────────────── */}
      <section className="py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55, ease: 'easeOut' as const }}
            className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-coal via-ink to-onyx px-6 py-14 text-center sm:px-16 sm:py-20 shadow-2xl border border-white/10 dark:border-edge/80"
          >
            <div className="pointer-events-none absolute -top-28 left-1/4 h-72 w-72 rounded-full bg-primary/40 blur-[90px]" />
            <div className="pointer-events-none absolute -bottom-24 right-1/4 h-64 w-64 rounded-full bg-accent/30 blur-[90px]" />
            <div className="grid-pattern absolute inset-0 opacity-40" />

            <div className="relative z-10 max-w-2xl mx-auto">
              <div className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1 text-xs font-bold text-snow backdrop-blur-md">
                <Sparkles className="h-3.5 w-3.5 text-accent" />
                Unlock Full Potential
              </div>
              <h2 className="font-display text-3xl font-black tracking-tight text-white sm:text-4xl">
                Ready to transform your images?
              </h2>
              <p className="mx-auto mt-4 max-w-lg text-sm sm:text-base leading-relaxed text-white/70">
                Explore our full suite of {tools.length} browser-based tools. No registration, no watermarks, completely private and fast.
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
                <Button asChild size="lg" className="shadow-lg">
                  <Link to="/tools">
                    Open Tool Explorer
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="border-white/20 bg-white/5 text-white hover:border-white/40 hover:bg-white/10 hover:text-white dark:border-white/20 dark:bg-white/5 dark:text-white"
                >
                  <Link to="/pricing">View Plans & Pricing</Link>
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
