import type { ComponentProps } from 'react';
import { Button } from '@ui-sdk/react/button';

export type ActionButtonVariant = 'primary' | 'secondary' | 'ghost' | 'icon';
export type ActionButtonSize = 'sm' | 'md';

interface ActionButtonProps extends ComponentProps<typeof Button> {
  variant?: ActionButtonVariant;
  size?: ActionButtonSize;
}

export function ActionButton({
  variant = 'secondary',
  size = 'md',
  className = '',
  ...props
}: ActionButtonProps) {
  const variantClass =
    variant === 'primary'
      ? 'ds-btn-primary'
      : variant === 'ghost'
        ? 'ds-btn-ghost'
        : variant === 'icon'
          ? 'ds-btn-icon'
          : 'ds-btn-secondary';
  const sizeClass = variant !== 'icon' && size === 'sm' ? 'ds-btn-sm' : '';
  return (
    <Button
      {...props}
      className={`ds-btn ${variantClass} ${sizeClass} ${className}`.replace(/\s+/g, ' ').trim()}
    />
  );
}
