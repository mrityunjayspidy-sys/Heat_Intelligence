import { ChevronDown, ChevronUp } from 'lucide-react';

interface ArrowNumberInputProps {
  value: number | '';
  onChange: (value: number) => void;
  onRawChange?: (raw: string) => void;
  step?: number;
  min?: number;
  max?: number;
  placeholder?: string;
  className?: string;
  ariaLabel?: string;
}

function decimalsOf(step: number): number {
  const s = String(step);
  const idx = s.indexOf('.');
  return idx >= 0 ? s.length - idx - 1 : 0;
}

export function ArrowNumberInput({
  value,
  onChange,
  onRawChange,
  step = 1,
  min,
  max,
  placeholder,
  className = '',
  ariaLabel,
}: ArrowNumberInputProps) {
  const adjust = (dir: 1 | -1) => {
    const base = typeof value === 'number' && !Number.isNaN(value) ? value : 0;
    const prec = decimalsOf(step);
    let next = Number((base + dir * step).toFixed(Math.max(prec, 5)));
    if (min !== undefined && next < min) next = min;
    if (max !== undefined && next > max) next = max;
    onChange(next);
    onRawChange?.(String(next));
  };

  return (
    <div className="relative flex w-full items-center">
      <input
        type="number"
        step={step}
        min={min}
        max={max}
        value={value}
        placeholder={placeholder}
        aria-label={ariaLabel}
        onChange={(e) => {
          onRawChange?.(e.target.value);
          if (e.target.value !== '') {
            onChange(Number(e.target.value));
          }
        }}
        className={`w-full pr-7 ${className}`}
      />
      <div className="absolute right-1.5 flex flex-col items-center justify-center leading-none">
        <button
          type="button"
          tabIndex={-1}
          aria-label="Increase value"
          onClick={() => adjust(1)}
          className="text-zinc-400 transition hover:text-white active:scale-90"
        >
          <ChevronUp className="h-3 w-3" strokeWidth={2.5} />
        </button>
        <button
          type="button"
          tabIndex={-1}
          aria-label="Decrease value"
          onClick={() => adjust(-1)}
          className="text-zinc-400 transition hover:text-white active:scale-90"
        >
          <ChevronDown className="h-3 w-3" strokeWidth={2.5} />
        </button>
      </div>
    </div>
  );
}
