import { forwardRef, type HTMLAttributes } from 'react';
import { motion, type MotionProps } from 'framer-motion';
import { cn } from '../../lib/utils';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  hover?: boolean;
  glass?: boolean;
}

const MotionDiv = motion.create('div');

const Card = forwardRef<HTMLDivElement, CardProps & MotionProps>(
  ({ className, hover = false, glass = false, children, ...props }, ref) => {
    return (
      <MotionDiv
        ref={ref}
        whileHover={hover ? { y: -2, scale: 1.005 } : undefined}
        transition={{ type: 'spring', stiffness: 400, damping: 25 }}
        className={cn(
          'rounded-2xl border border-zinc-200 bg-white p-6',
          'dark:border-zinc-800 dark:bg-zinc-900',
          glass &&
            'bg-white/60 backdrop-blur-xl dark:bg-zinc-900/60 dark:backdrop-blur-xl',
          hover && 'cursor-pointer transition-shadow hover:shadow-lg hover:shadow-zinc-200/50 dark:hover:shadow-zinc-800/50',
          className
        )}
        {...props}
      >
        {children}
      </MotionDiv>
    );
  }
);

Card.displayName = 'Card';

export default Card;
