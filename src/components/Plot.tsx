import type { ReactNode } from 'react';

export type Curve = (x: number) => number;
export type Coordinates = [number, number];
export const seq = (length: number) => Array.from({ length }, (_, i) => i);
export const show = (v: number) => (Math.abs(v) < 1e-7 ? '0' : String(+v.toFixed(4)));

export function Plot({
  curves,
  marks = [],
  extent = 6,
  label,
  children,
}: {
  curves: Curve[];
  marks?: Coordinates[];
  extent?: number;
  label: string;
  children?: ReactNode;
}) {
  const scale = 216 / extent;
  function trace(fn: Curve) {
    let path = '';
    let previous = NaN;
    for (let i = -310; i <= 310; i++) {
      const y = -scale * fn(i / scale);
      if (Number.isFinite(y) && Math.abs(y) < 2000) {
        path += (Math.abs(y - previous) < 430 ? 'L' : 'M') + i + ' ' + y.toFixed(2);
      }
      previous = Math.abs(y) > 2000 ? NaN : y;
    }
    return path;
  }
  return (
    <svg role="img" aria-label={label} className="plot" viewBox="-310 -224 620 448">
      {seq(17).map((i) => (
        <g
          key={i}
          stroke={i === 8 ? 'var(--aero-ink-muted)' : 'var(--grid)'}
          strokeWidth={i === 8 ? 1.6 : 0.8}
        >
          <path d={'M' + (i - 8) * 36 + ' -224v448 M-310 ' + (i - 8) * 36 + 'h620'} />
        </g>
      ))}
      {[-4, -2, 2, 4].map((n) => (
        <g fill="var(--aero-ink-muted)" fontSize="16" key={n}>
          <text x={n * 36} y="20" textAnchor="middle">
            {show((n * extent) / 6)}
          </text>
          <text x="-7" y={-n * 36 + 5} textAnchor="end">
            {show((n * extent) / 6)}
          </text>
        </g>
      ))}
      <g transform={'scale(' + scale + ' ' + -scale + ')'}>{children}</g>
      {curves.map((f, i) => (
        <path
          key={i}
          d={trace(f)}
          stroke={['var(--graph)', 'var(--trace)', '#d17700'][i % 3]}
          fill="none"
          strokeWidth={i === 0 ? 4.4 : 3}
          strokeDasharray={i ? '9 5' : undefined}
          strokeLinecap="round"
        />
      ))}
      {marks.map(([x, y], i) => (
        <circle
          key={i}
          cx={x * scale}
          cy={-y * scale}
          r="6"
          fill="var(--aero-ink)"
          stroke="var(--aero-surface)"
          strokeWidth="2.5"
        />
      ))}
    </svg>
  );
}
