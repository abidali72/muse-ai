import { useRef, useCallback, type PointerEvent as ReactPointerEvent } from 'react';
import { cn } from '../../lib/utils';

interface SliderProps {
  value?: number;
  onChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  label?: string;
  showValue?: boolean;
  className?: string;
}

export default function Slider({
  value: controlledValue,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  label,
  showValue = true,
  className,
}: SliderProps) {
  const trackRef = useRef<HTMLDivElement>(null);

  const clamp = (v: number) => Math.round(Math.min(Math.max(v, min), max) / step) * step;

  const getValueFromPosition = useCallback(
    (clientX: number) => {
      const track = trackRef.current;
      if (!track) return 0;
      const rect = track.getBoundingClientRect();
      const pct = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      return clamp(min + pct * (max - min));
    },
    [min, max, step]
  );

  const handlePointerDown = (e: ReactPointerEvent) => {
    e.preventDefault();
    const track = trackRef.current;
    if (!track) return;
    track.setPointerCapture(e.pointerId);

    const update = (ev: PointerEvent) => {
      onChange?.(getValueFromPosition(ev.clientX));
    };

    const onUp = () => {
      track.removeEventListener('pointermove', update);
      track.removeEventListener('pointerup', onUp);
    };

    onChange?.(getValueFromPosition(e.clientX));
    track.addEventListener('pointermove', update);
    track.addEventListener('pointerup', onUp);
  };

  const percentage = controlledValue !== undefined
    ? ((controlledValue - min) / (max - min)) * 100
    : 0;

  return (
    <div className={cn('w-full', className)}>
      {(label || showValue) && (
        <div className="mb-2 flex items-center justify-between">
          {label && (
            <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
              {label}
            </span>
          )}
          {showValue && controlledValue !== undefined && (
            <span className="text-sm tabular-nums text-zinc-500 dark:text-zinc-400">
              {controlledValue}
            </span>
          )}
        </div>
      )}
      <div
        ref={trackRef}
        onPointerDown={handlePointerDown}
        className="relative h-2 cursor-pointer select-none rounded-full bg-zinc-200 dark:bg-zinc-800"
      >
        <div
          className="absolute left-0 top-0 h-full rounded-full bg-violet-600"
          style={{ width: `${percentage}%` }}
        />
        <div
          className="absolute top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-violet-600 shadow-md transition-shadow hover:shadow-lg"
          style={{ left: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
