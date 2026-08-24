import { Link } from 'react-router-dom';
import { Heart, ArrowUpRight } from 'lucide-react';
import { cn } from '../../lib/utils';
import { categories, type Tool } from '../../data/tools';
import { getLucideIcon } from './iconMap';

interface ToolCardProps {
  tool: Tool;
  onToggleFavorite?: (id: string) => void;
  isFavorite?: boolean;
}

export default function ToolCard({ tool, onToggleFavorite, isFavorite }: ToolCardProps) {
  const Icon = getLucideIcon(tool.icon);
  const category = categories[tool.category];

  return (
    <Link
      to={tool.route}
      className={cn(
        'group relative flex flex-col gap-4 rounded-2xl border border-line/80 bg-white/80 p-5 shadow-xs backdrop-blur-md transition-all duration-300',
        'hover:-translate-y-1 hover:border-primary/45 hover:bg-white hover:shadow-[0_16px_36px_-10px_rgb(124_58_237/0.25)]',
        'dark:border-edge/80 dark:bg-onyx/50 dark:hover:border-primary-light/45 dark:hover:bg-onyx/90 dark:hover:shadow-[0_16px_36px_-10px_rgb(124_58_237/0.35)]',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary'
      )}
    >
      {/* Badges */}
      <div className="absolute right-3.5 top-3.5 flex items-center gap-1.5">
        {tool.popular && (
          <span className="badge-popular">
            Popular
          </span>
        )}
        {tool.isNew && (
          <span className="badge-new">
            New
          </span>
        )}
      </div>

      {/* Favorite button */}
      {onToggleFavorite && (
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onToggleFavorite(tool.id);
          }}
          aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
          className={cn(
            'absolute bottom-3 right-3 z-10 rounded-full p-2 transition-all duration-200',
            'hover:bg-coal/[0.06] hover:scale-110 active:scale-95 dark:hover:bg-white/[0.08]',
            isFavorite
              ? 'text-rose-500'
              : 'text-muted opacity-0 group-hover:opacity-100 dark:text-fog'
          )}
        >
          <Heart
            className="h-4 w-4"
            fill={isFavorite ? 'currentColor' : 'none'}
          />
        </button>
      )}

      {/* Icon */}
      <div
        className="flex h-12 w-12 items-center justify-center rounded-2xl transition-all duration-300 group-hover:scale-110 group-hover:shadow-md"
        style={{
          backgroundColor: `${category?.color}18`,
          boxShadow: `0 4px 12px -2px ${category?.color}25, inset 0 0 0 1px ${category?.color}35`,
        }}
      >
        <Icon className="h-5 w-5 transition-transform duration-300" style={{ color: category?.color }} />
      </div>

      {/* Content */}
      <div className="flex flex-col gap-1.5">
        <h3 className="font-display text-[15px] font-extrabold leading-snug text-heading transition-colors group-hover:text-primary dark:text-snow dark:group-hover:text-primary-light">
          {tool.name}
        </h3>
        <p className="line-clamp-2 text-xs leading-relaxed text-body dark:text-mist">
          {tool.description}
        </p>
      </div>

      {/* Footer */}
      <div className="mt-auto flex items-center justify-between pt-2">
        <span
          className="inline-flex items-center rounded-lg px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider"
          style={{
            backgroundColor: `${category?.color}18`,
            color: category?.color,
          }}
        >
          {category?.name}
        </span>
        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-transparent transition-all duration-200 group-hover:bg-primary/10 group-hover:text-primary dark:group-hover:bg-primary-light/10 dark:group-hover:text-primary-light">
          <ArrowUpRight className="h-4 w-4 -translate-x-0.5 translate-y-0.5 opacity-0 transition-all duration-200 group-hover:translate-x-0 group-hover:translate-y-0 group-hover:opacity-100" />
        </div>
      </div>
    </Link>
  );
}
