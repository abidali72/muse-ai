import { type HTMLAttributes } from 'react';
import { cn } from '../../lib/utils';

type BadgeVariant = 'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'danger';

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

const variantStyles: Record<BadgeVariant, string> = {
  default:
    'bg-coal/[0.06] text-body dark:bg-white/[0.08] dark:text-mist',
  primary:
    'bg-primary/[0.09] text-primary-dark dark:bg-primary/[0.16] dark:text-primary-light',
  secondary:
    'bg-accent/[0.1] text-accent-deep dark:bg-accent/[0.14] dark:text-accent',
  success:
    'bg-emerald-500/[0.12] text-emerald-700 dark:bg-emerald-400/[0.14] dark:text-emerald-300',
  warning:
    'bg-amber-500/[0.13] text-amber-700 dark:bg-amber-400/[0.14] dark:text-amber-300',
  danger:
    'bg-red-500/[0.11] text-red-700 dark:bg-red-400/[0.14] dark:text-red-300',
};

export default function Badge({
  className,
  variant = 'default',
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold tracking-tight transition-colors',
        variantStyles[variant],
        className
      )}
      {...props}
    />
  );
}
