import { Button } from '@ui-sdk/react/button';
import {
  Slider,
  SliderControl,
  SliderIndicator,
  SliderThumb,
  SliderTrack,
} from '@ui-sdk/react/slider';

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
    <div className={ticks ? 'scale-line' : 'range-line'}>
      <div className="row split">
        <strong>{label}</strong>
        {!ticks && (
          <output>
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
        <SliderControl className="slider-zone">
          <SliderTrack className="slider-track">
            <SliderIndicator className="slider-fill" />
            <SliderThumb aria-label={label} className="slider-knob" />
          </SliderTrack>
        </SliderControl>
        {ticks && (
          <div className="scale-ticks">
            {[1, 2, 3].map((n) => (
              <Button key={n} aria-pressed={n === value} onClick={() => onChange(n)}>
                {n}×
              </Button>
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
    <div className="row" role="group" aria-label={label}>
      {items.map((item) => (
        <Button
          className="secondary"
          key={item}
          aria-pressed={item === value}
          onClick={() => onChange(item)}
        >
          {item}
        </Button>
      ))}
    </div>
  );
}
