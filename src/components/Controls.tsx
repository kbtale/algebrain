import {
  Slider,
  SliderControl,
  SliderIndicator,
  SliderThumb,
  SliderTrack,
} from '@ui-sdk/react/slider';
import { ActionButton } from './ui/ActionButton';
import { SegmentedGroup } from './ui/SegmentedControl';

interface RangeProps {
  label: string;
  min: number;
  max: number;
  value: number;
  step?: number;
  unit?: string;
  onChange: (value: number) => void;
  ticks?: boolean;
}

export function Range({
  label,
  min,
  max,
  step = 1,
  value,
  onChange,
  unit = '',
  ticks,
}: RangeProps) {
  return (
    <div className="space-y-1">
      <div className="flex items-baseline justify-between gap-2 text-sm">
        <strong className="font-bold ds-ink">{label}</strong>
        {!ticks && (
          <output className="font-bold ds-accent tabular-nums">
            {value}
            {unit}
          </output>
        )}
      </div>
      <Slider
        value={value}
        min={min}
        max={max}
        step={step}
        onValueChange={(v) => onChange(Number(v))}
        aria-label={label}
      >
        <SliderControl className="ds-slider-zone">
          <SliderTrack className="ds-slider-track">
            <SliderIndicator className="ds-slider-fill" />
            <SliderThumb aria-label={label} className="ds-slider-knob" />
          </SliderTrack>
        </SliderControl>
        {ticks && (
          <div className="ds-slider-ticks">
            {[1, 2, 3].map((n) => (
              <ActionButton
                key={n}
                variant={n === value ? 'primary' : 'ghost'}
                size="sm"
                aria-pressed={n === value}
                onClick={() => onChange(n)}
              >
                {n}×
              </ActionButton>
            ))}
          </div>
        )}
      </Slider>
    </div>
  );
}

export function Choice<T extends string>({
  items,
  value,
  onChange,
  label,
}: {
  items: readonly T[];
  value: T;
  onChange: (item: T) => void;
  label: string;
}) {
  return (
    <SegmentedGroup
      ariaLabel={label}
      value={value}
      onChange={onChange}
      options={items.map((item) => ({ value: item, label: item }))}
    />
  );
}
