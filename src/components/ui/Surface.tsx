import type { HTMLAttributes, ReactNode } from 'react';

export type SurfaceVariant =
  | 'card'
  | 'subtle'
  | 'tinted'
  | 'formula'
  | 'success'
  | 'warning'
  | 'danger';

interface SurfaceProps extends HTMLAttributes<HTMLDivElement> {
  variant?: SurfaceVariant;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<SurfaceVariant, string> = {
  card: 'ds-card',
  subtle: 'ds-subtle',
  tinted: 'ds-tinted',
  formula: 'ds-formula-box',
  success: 'ds-callout-success',
  warning: 'ds-callout-warning',
  danger: 'ds-callout-danger',
};

export function Surface({ variant = 'card', className = '', children, ...props }: SurfaceProps) {
  return (
    <div {...props} className={`${VARIANT_CLASSES[variant]} ${className}`.trim()}>
      {children}
    </div>
  );
}
