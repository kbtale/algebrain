import { Button } from '@ui-sdk/react/button';
import { TabsList, TabsTab } from '@ui-sdk/react/tabs';

export interface SegmentOption<T extends string> {
  value: T;
  label: string;
}

interface SegmentedGroupProps<T extends string> {
  ariaLabel: string;
  options: readonly SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}

export function SegmentedGroup<T extends string>({
  ariaLabel,
  options,
  value,
  onChange,
  className = '',
}: SegmentedGroupProps<T>) {
  return (
    <div role="group" aria-label={ariaLabel} className={`ds-segmented ${className}`.trim()}>
      {options.map((opt) => (
        <Button
          key={opt.value}
          aria-pressed={value === opt.value}
          onClick={() => onChange(opt.value)}
          className="ds-segmented-item"
        >
          {opt.label}
        </Button>
      ))}
    </div>
  );
}

interface SegmentedTabsProps<T extends string> {
  ariaLabel: string;
  options: readonly SegmentOption<T>[];
  className?: string;
}

export function SegmentedTabs<T extends string>({
  ariaLabel,
  options,
  className = '',
}: SegmentedTabsProps<T>) {
  return (
    <TabsList aria-label={ariaLabel} className={`ds-segmented ${className}`.trim()}>
      {options.map((opt) => (
        <TabsTab key={opt.value} value={opt.value} className="ds-segmented-item">
          {opt.label}
        </TabsTab>
      ))}
    </TabsList>
  );
}
