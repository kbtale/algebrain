import type { ReactNode } from 'react';

interface EmptyStateProps {
  title: string;
  detail?: string;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({ title, detail, action, className = '' }: EmptyStateProps) {
  return (
    <div className={`ds-empty ${className}`.trim()}>
      <p className="text-base font-bold ds-ink">{title}</p>
      {detail && <p className="max-w-sm text-sm ds-muted">{detail}</p>}
      {action && <div className="mt-1">{action}</div>}
    </div>
  );
}
