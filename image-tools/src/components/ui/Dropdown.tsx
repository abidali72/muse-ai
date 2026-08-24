import { useState, useRef, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '../../lib/utils';

interface DropdownOption {
  value: string;
  label: string;
}

interface DropdownProps {
  options: DropdownOption[];
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export default function Dropdown({
  options,
  value,
  onChange,
  placeholder = 'Select...',
  className,
}: DropdownProps) {
  const [open, setOpen] = useState(false);
  const [internalValue, setInternalValue] = useState<string | undefined>(value);
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedValue = value ?? internalValue;
  const selectedLabel = options.find((o) => o.value === selectedValue)?.label;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (optionValue: string) => {
    setInternalValue(optionValue);
    onChange?.(optionValue);
    setOpen(false);
  };

  return (
    <div ref={containerRef} className={cn('relative', className)}>
      <button
        onClick={() => setOpen(!open)}
        className={cn(
          'flex h-10 w-full items-center justify-between gap-2 rounded-xl border px-3 py-2 text-sm transition-colors',
          'border-zinc-300 bg-white text-zinc-900',
          'dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100',
          'focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-offset-2',
          open && 'ring-2 ring-violet-500 ring-offset-2'
        )}
      >
        <span className={cn(!selectedLabel && 'text-zinc-400 dark:text-zinc-500')}>
          {selectedLabel ?? placeholder}
        </span>
        <ChevronDown
          className={cn(
            'h-4 w-4 shrink-0 text-zinc-400 transition-transform',
            open && 'rotate-180'
          )}
        />
      </button>

      {open && (
        <div
          className={cn(
            'absolute z-50 mt-1 w-full overflow-hidden rounded-xl border py-1 shadow-lg',
            'border-zinc-200 bg-white',
            'dark:border-zinc-800 dark:bg-zinc-900'
          )}
        >
          {options.map((option) => (
            <button
              key={option.value}
              onClick={() => handleSelect(option.value)}
              className={cn(
                'flex w-full items-center px-3 py-2 text-left text-sm transition-colors',
                option.value === selectedValue
                  ? 'bg-violet-50 text-violet-700 dark:bg-violet-900/20 dark:text-violet-300'
                  : 'text-zinc-700 hover:bg-zinc-50 dark:text-zinc-300 dark:hover:bg-zinc-800/50'
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
