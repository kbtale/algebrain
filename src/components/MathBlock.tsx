import { useMemo } from 'react';
import katex from 'katex';

interface MathBlockProps {
  expression: string;
  display?: boolean;
  className?: string;
}

export function MathBlock({ expression, display = false, className = '' }: MathBlockProps) {
  const html = useMemo(() => {
    return katex.renderToString(expression, {
      displayMode: display,
      throwOnError: false,
      strict: 'ignore',
      trust: false,
    });
  }, [expression, display]);

  if (display) {
    return (
      <div
        className={`katex-block ${className}`.trim()}
        aria-label={expression}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }

  return (
    <span
      className={className}
      aria-label={expression}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
