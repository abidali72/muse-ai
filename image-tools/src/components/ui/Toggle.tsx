import { useState } from 'react';
import { cn } from '../../lib/utils';

interface ToggleProps {
  checked?: boolean;
  onChange?: (checked: boolean) => void;
  disabled?: boolean;
  label?: string;
  className?: string;
}

export default function Toggle({
  checked,
  onChange,
  disabled = false,
  label,
  className,
}: ToggleProps) {
  const [internalChecked, setInternalChecked] = useState(false);
  const isOn = checked ?? internalChecked;

  const handleToggle = () => {
    if (disabled) return;
    const next = !isOn;
    setInternalChecked(next);
    onChange?.(next);
  };

  return (
    <label
      className={cn(
        'inline-flex items-center gap-3',
        disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer',
        className
      )}
    >
      <button
        role="switch"
        type="button"
        aria-checked={isOn}
        onClick={handleToggle}
        disabled={disabled}
        className={cn(
          'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-200',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2',
          isOn
            ? 'bg-violet-600'
            : 'bg-zinc-300 dark:bg-zinc-700'
        )}
      >
        <span
          className={cn(
            'inline-block h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-200',
            isOn ? 'translate-x-6' : 'translate-x-1'
          )}
        />
      </button>
      {label && (
        <span className="text-sm text-zinc-700 dark:text-zinc-300">{label}</span>
      )}
    </label>
  );
}
