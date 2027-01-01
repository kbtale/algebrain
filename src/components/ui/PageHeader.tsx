import type { ReactNode } from 'react';

interface PageHeaderProps {
  title: string;
  meta?: ReactNode;
  actions?: ReactNode;
  className?: string;
}

export function PageHeader({ title, meta, actions, className = '' }: PageHeaderProps) {
  return (
    <header className={`ds-page-header ${className}`.trim()}>
      <div className="min-w-0">
        <h1 className="ds-page-title">{title}</h1>
        {meta && <p className="ds-page-meta">{meta}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}
