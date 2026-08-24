import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Aperture, Search, Sun, Moon, Menu, X } from 'lucide-react';
import { cn } from '../../lib/utils';
import { useTheme } from '../../hooks/useTheme';
import SearchModal from '../ui/SearchModal';
import { tools } from '../../data/tools';
import { useMemo } from 'react';

const navLinks = [
  { label: 'Tools', href: '/tools' },
  { label: 'Favorites', href: '/favorites' },
  { label: 'History', href: '/history' },
  { label: 'Dashboard', href: '/dashboard' },
  { label: 'Pricing', href: '/pricing' },
  { label: 'About', href: '/about' },
];

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  const searchResults = useMemo(
    () =>
      tools.map((t) => ({
        id: t.id,
        name: t.name,
        description: t.description,
        category: t.category,
        icon: null as unknown as React.ReactNode,
      })),
    []
  );

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [mobileOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const isActive = (href: string) => {
    if (href === '/tools') return location.pathname.startsWith('/tools') || location.pathname.startsWith('/category');
    return location.pathname === href || location.pathname.startsWith(href + '/');
  };

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4">
        <div
          className={cn(
            'mx-auto flex h-14 max-w-6xl items-center justify-between rounded-2xl px-3 transition-all duration-500 sm:px-4',
            scrolled
              ? 'border border-line/60 bg-white/80 shadow-[0_4px_24px_-8px_rgb(9_9_11/0.12),0_0_0_1px_rgb(9_9_11/0.04)] backdrop-blur-2xl dark:border-edge/70 dark:bg-coal/85 dark:shadow-[0_4px_24px_-8px_rgb(0_0_0/0.5),0_0_0_1px_rgb(255_255_255/0.05)]'
              : 'border border-transparent bg-transparent'
          )}
        >
          {/* Logo */}
          <Link to="/" className="group flex shrink-0 items-center gap-2.5">
            <div className="relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-[10px] bg-gradient-to-br from-primary via-primary-glow to-accent shadow-[0_4px_20px_-4px_rgb(124_58_237/0.65),inset_0_1px_0_rgb(255_255_255/0.25)] transition-all duration-300 group-hover:shadow-[0_6px_24px_-4px_rgb(124_58_237/0.8)] group-hover:rotate-90">
              <Aperture className="h-[18px] w-[18px] text-white" strokeWidth={2.2} />
            </div>
            <span className="font-display text-[17px] font-extrabold tracking-tight text-heading dark:text-snow">
              Pixel<span className="text-prism">Tools</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden items-center gap-0.5 lg:flex">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                to={link.href}
                className={cn(
                  'relative rounded-lg px-3.5 py-1.5 text-[13px] font-bold tracking-tight transition-all duration-200',
                  isActive(link.href)
                    ? 'text-primary dark:text-primary-light'
                    : 'text-body hover:text-heading hover:bg-coal/[0.04] dark:text-mist dark:hover:text-snow dark:hover:bg-white/[0.06]'
                )}
              >
                {link.label}
                {isActive(link.href) && (
                  <motion.div
                    layoutId="activeNav"
                    className="absolute inset-x-2.5 -bottom-px h-0.5 rounded-full bg-gradient-to-r from-primary via-primary-glow to-accent shadow-[0_0_6px_rgb(124_58_237/0.5)]"
                    transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                  />
                )}
              </Link>
            ))}
          </nav>

          {/* Desktop Actions */}
          <div className="hidden items-center gap-1.5 lg:flex">
            <button
              onClick={() => setSearchOpen(true)}
              className="flex h-9 items-center gap-2 rounded-xl border border-line bg-white/70 px-3.5 text-[13px] font-semibold text-muted transition-all duration-200 hover:border-primary/45 hover:bg-white hover:text-body hover:shadow-[0_2px_12px_-4px_rgb(124_58_237/0.2)] dark:border-edge dark:bg-white/[0.05] dark:hover:border-primary-light/45 dark:hover:bg-white/[0.09] backdrop-blur-sm"
            >
              <Search className="h-3.5 w-3.5" />
              <span>Search</span>
              <kbd className="ml-1 hidden h-5 items-center rounded-md border border-line bg-paper px-1.5 font-mono text-[10px] font-bold text-muted dark:border-edge dark:bg-ink xl:inline-flex">
                ⌘K
              </kbd>
            </button>

            <button
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="flex h-9 w-9 items-center justify-center rounded-xl text-body transition-all duration-200 hover:bg-coal/[0.06] hover:text-heading dark:text-mist dark:hover:bg-white/[0.09] dark:hover:text-snow"
            >
              <AnimatePresence mode="wait" initial={false}>
                {theme === 'dark' ? (
                  <motion.div key="sun" initial={{ rotate: -90, opacity: 0, scale: 0.7 }} animate={{ rotate: 0, opacity: 1, scale: 1 }} exit={{ rotate: 90, opacity: 0, scale: 0.7 }} transition={{ duration: 0.18 }}>
                    <Sun className="h-[18px] w-[18px]" />
                  </motion.div>
                ) : (
                  <motion.div key="moon" initial={{ rotate: 90, opacity: 0, scale: 0.7 }} animate={{ rotate: 0, opacity: 1, scale: 1 }} exit={{ rotate: -90, opacity: 0, scale: 0.7 }} transition={{ duration: 0.18 }}>
                    <Moon className="h-[18px] w-[18px]" />
                  </motion.div>
                )}
              </AnimatePresence>
            </button>

            <Link
              to="/tools"
              className="flex h-9 items-center rounded-xl bg-gradient-to-r from-primary via-primary-glow to-primary-deep px-5 text-[13px] font-bold text-white shadow-[0_4px_20px_-4px_rgb(124_58_237/0.65),inset_0_1px_0_rgb(255_255_255/0.18)] transition-all duration-200 hover:shadow-[0_6px_28px_-4px_rgb(124_58_237/0.8)] hover:brightness-110 active:scale-[0.97]"
            >
              Get Started
            </Link>
          </div>

          {/* Mobile Actions */}
          <div className="flex items-center gap-1 lg:hidden">
            <button
              onClick={() => setSearchOpen(true)}
              aria-label="Search"
              className="flex h-9 w-9 items-center justify-center rounded-xl text-body hover:bg-coal/[0.06] dark:text-mist dark:hover:bg-white/[0.08]"
            >
              <Search className="h-[18px] w-[18px]" />
            </button>
            <button
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="flex h-9 w-9 items-center justify-center rounded-xl text-body hover:bg-coal/[0.06] dark:text-mist dark:hover:bg-white/[0.08]"
            >
              {theme === 'dark' ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
            </button>
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle menu"
              className="flex h-9 w-9 items-center justify-center rounded-xl text-body hover:bg-coal/[0.06] dark:text-mist dark:hover:bg-white/[0.08]"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-40 bg-ink/50 backdrop-blur-sm lg:hidden"
              onClick={() => setMobileOpen(false)}
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              className="fixed top-0 right-0 bottom-0 z-50 w-72 border-l border-line bg-paper p-5 dark:border-edge dark:bg-coal lg:hidden"
            >
              <div className="flex items-center justify-between">
                <span className="font-display text-base font-extrabold text-heading dark:text-snow">Menu</span>
                <button
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close menu"
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-body hover:bg-coal/[0.06] dark:hover:bg-white/[0.08]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav className="mt-6 flex flex-col gap-1">
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    to={link.href}
                    className={cn(
                      'rounded-xl px-4 py-3 text-sm font-semibold transition-colors',
                      isActive(link.href)
                        ? 'bg-primary/[0.09] text-primary dark:bg-primary/[0.14] dark:text-primary-light'
                        : 'text-body hover:bg-coal/[0.05] dark:text-mist dark:hover:bg-white/[0.06]'
                    )}
                  >
                    {link.label}
                  </Link>
                ))}
                <Link
                  to="/tools"
                  className="mt-3 flex h-11 items-center justify-center rounded-xl bg-gradient-to-r from-primary to-primary-deep text-sm font-bold text-white shadow-[0_4px_20px_-6px_rgb(108_71_255/0.7)]"
                >
                  Get Started
                </Link>
              </nav>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Search Modal */}
      <SearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        results={searchResults}
        onSelect={(result) => {
          setSearchOpen(false);
          navigate(`/tools/${result.id}`);
        }}
      />
    </>
  );
}
