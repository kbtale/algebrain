import { Button } from '@ui-sdk/react/button';

export interface FilterChipOption<T extends string> {
  value: T;
  label: string;
}

interface FilterChipsProps<T extends string> {
  ariaLabel: string;
  options: readonly FilterChipOption<T>[];
  value: T;
  onChange: (value: T) => void;
  disabled?: boolean;
  wrapDesktop?: boolean;
  className?: string;
}

export function FilterChips<T extends string>({
  ariaLabel,
  options,
  value,
  onChange,
  disabled = false,
  wrapDesktop = false,
  className = '',
}: FilterChipsProps<T>) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={`ds-chips ${wrapDesktop ? 'lg:flex-wrap lg:overflow-visible' : ''} ${className}`.trim()}
    >
      {options.map((opt) => (
        <Button
          key={opt.value}
          disabled={disabled}
          aria-pressed={value === opt.value}
          data-active={value === opt.value}
          onClick={() => onChange(opt.value)}
          className="ds-chip"
        >
          {opt.label}
        </Button>
      ))}
    </div>
  );
}
