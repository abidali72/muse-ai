import { forwardRef, isValidElement, cloneElement, type ButtonHTMLAttributes, type ReactElement } from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '../../lib/utils';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'outline' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: React.ReactNode;
  loading?: boolean;
  asChild?: boolean;
}

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    'text-white bg-gradient-to-r from-primary via-primary-glow to-primary-deep hover:from-primary-glow hover:via-primary hover:to-primary-deep active:scale-[0.96] shadow-[0_2px_8px_rgb(9_9_11/0.08),0_8px_28px_-6px_rgb(124_58_237/0.6)] hover:shadow-[0_2px_8px_rgb(9_9_11/0.08),0_16px_40px_-6px_rgb(124_58_237/0.7)] transition-all duration-200',
  secondary:
    'bg-coal/[0.06] text-heading hover:bg-coal/[0.1] active:bg-coal/[0.15] dark:bg-white/[0.08] dark:text-snow dark:hover:bg-white/[0.13] shadow-[inset_0_1px_0_rgb(255_255_255/0.08)] dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.06)]',
  ghost:
    'bg-transparent text-body hover:bg-coal/[0.05] hover:text-heading active:bg-coal/[0.09] dark:text-mist dark:hover:bg-white/[0.07] dark:hover:text-snow',
  outline:
    'border border-line bg-white/80 text-heading hover:border-primary/50 hover:text-primary hover:bg-primary/[0.03] active:bg-primary/[0.06] dark:border-edge dark:bg-white/[0.04] dark:text-snow dark:hover:border-primary-light/55 dark:hover:text-primary-light dark:hover:bg-primary/[0.06] backdrop-blur-sm',
  danger:
    'bg-gradient-to-r from-rose-500 to-red-600 text-white hover:from-rose-400 hover:to-red-500 shadow-[0_4px_16px_-4px_rgb(239_68_68/0.5)] hover:shadow-[0_6px_20px_-4px_rgb(239_68_68/0.65)]',
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: 'h-8 gap-1.5 rounded-lg px-3.5 text-xs font-bold tracking-tight',
  md: 'h-10 gap-2 rounded-xl px-5 text-sm font-bold tracking-tight',
  lg: 'h-12 gap-2.5 rounded-xl px-7 text-base font-bold tracking-tight',
};

const iconOnlySizes: Record<ButtonSize, string> = {
  sm: 'h-8 w-8 rounded-lg',
  md: 'h-10 w-10 rounded-xl',
  lg: 'h-12 w-12 rounded-xl',
};

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = 'primary',
      size = 'md',
      icon,
      loading,
      disabled,
      children,
      asChild,
      ...props
    },
    ref
  ) => {
    const isIconOnly = icon && !children;

    const classes = cn(
      'inline-flex items-center justify-center whitespace-nowrap transition-all duration-200 active:scale-[0.97]',
      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-paper dark:focus-visible:ring-offset-ink',
      'disabled:pointer-events-none disabled:opacity-50',
      variantStyles[variant],
      isIconOnly ? iconOnlySizes[size] : sizeStyles[size],
      className
    );

    if (asChild && isValidElement(children)) {
      return cloneElement(children as ReactElement<Record<string, unknown>>, {
        className: cn(classes, (children.props as { className?: string }).className),
        ref,
        ...props,
      });
    }

    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={classes}
        {...props}
      >
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          icon && <span className="shrink-0">{icon}</span>
        )}
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';

export default Button;
