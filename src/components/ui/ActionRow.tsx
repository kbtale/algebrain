import type { ReactNode } from 'react';
import { ChevronRight } from 'lucide-react';
import { Button } from '@ui-sdk/react/button';

interface ActionRowProps {
  title: string;
  subtitle?: string;
  detail?: string;
  thumbnail?: string;
  leadingIcon?: ReactNode;
  badge?: ReactNode;
  onClick: () => void;
  className?: string;
}

export function ActionRow({
  title,
  subtitle,
  detail,
  thumbnail,
  leadingIcon,
  badge,
  onClick,
  className = '',
}: ActionRowProps) {
  return (
    <Button onClick={onClick} className={`ds-row ${className}`.trim()}>
      {thumbnail && (
        <img
          src={thumbnail}
          alt=""
          width={68}
          height={46}
          loading="eager"
          className="ds-row-thumb"
        />
      )}
      {leadingIcon && <span className="shrink-0 ds-accent">{leadingIcon}</span>}
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-bold ds-ink">{title}</span>
        {subtitle && <span className="mt-0.5 block truncate text-xs font-medium ds-muted">{subtitle}</span>}
        {detail && <span className="mt-1 block line-clamp-2 text-xs ds-muted">{detail}</span>}
      </span>
      {badge && <span className="shrink-0">{badge}</span>}
      <ChevronRight className="h-4 w-4 shrink-0 ds-muted" aria-hidden="true" />
    </Button>
  );
}
