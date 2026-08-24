import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { cn } from '../../lib/utils';
import { getLucideIcon } from './iconMap';
import type { ToolCategory } from '../../data/tools';

interface CategoryCardProps {
  category: ToolCategory;
  name: string;
  description: string;
  icon: string;
  color: string;
  toolCount: number;
}

export default function CategoryCard({
  category,
  name,
  description,
  icon,
  color,
  toolCount,
}: CategoryCardProps) {
  const Icon = getLucideIcon(icon);

  return (
    <Link
      to={`/category/${category}`}
      className={cn(
        'g-border group relative flex items-center gap-4 overflow-hidden p-5',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2',
        'focus-visible:ring-offset-paper dark:focus-visible:ring-offset-ink'
      )}
    >
      {/* Soft color wash on hover */}
      <div
        className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full opacity-0 blur-3xl transition-opacity duration-300 group-hover:opacity-25"
        style={{ backgroundColor: color }}
      />

      {/* Icon */}
      <div
        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6"
        style={{
          backgroundColor: `${color}14`,
          boxShadow: `inset 0 0 0 1px ${color}26`,
        }}
      >
        <Icon className="h-5 w-5" style={{ color }} />
      </div>

      {/* Content */}
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <h3 className="font-display text-sm font-bold text-heading dark:text-snow">
          {name}
        </h3>
        <p className="truncate text-xs text-body dark:text-mist">
          {description}
        </p>
      </div>

      {/* Tool count + arrow */}
      <div className="flex shrink-0 items-center gap-2">
        <span
          className="rounded-md px-2 py-1 text-[11px] font-bold"
          style={{ backgroundColor: `${color}14`, color }}
        >
          {toolCount}
        </span>
        <ArrowRight className="h-4 w-4 -translate-x-1 text-muted opacity-0 transition-all duration-200 group-hover:translate-x-0 group-hover:text-primary group-hover:opacity-100 dark:text-fog" />
      </div>
    </Link>
  );
}
