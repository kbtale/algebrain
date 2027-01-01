import { useState } from 'react';
import { Choice, Range } from './Controls';
import { MathBlock } from './MathBlock';
import { Plot, seq, show } from './Plot';
import { ActionButton } from './ui/ActionButton';
import { Surface } from './ui/Surface';

const modes = ['Tangent', 'Integral', 'Taylor', 'Surface'] as const;

function series(x: number, terms: number) {
  let sum = x;
  let term = x;
  for (let i = 1; i < terms; i++) {
    term *= (-x * x) / (2 * i * (2 * i + 1));
    sum += term;
  }
  return sum;
}

function SaddleSurface() {
  const [x, setX] = useState(1);
  const [y, setY] = useState(-1);
  const [angle, setAngle] = useState(32);
  const t = (angle * Math.PI) / 180;
  const height = (u: number, v: number) => (u * u - v * v) / 2;
  const project = (u: number, v: number) => [
    300 + 68 * (Math.cos(t) * u - Math.sin(t) * v),
    220 + 34 * (Math.sin(t) * u + Math.cos(t) * v) - 42 * height(u, v),
  ];
  const cells = seq(16 * 16)
    .map((i) => {
      const u = (i % 16) / 4 - 2;
      const v = Math.floor(i / 16) / 4 - 2;
      return { u, v, depth: Math.sin(t) * u + Math.cos(t) * v };
    })
    .sort((a, b) => a.depth - b.depth);
  return (
    <div className="ds-lab-grid">
      <div className="space-y-4">
        <Surface variant="formula" className="py-3">
          <MathBlock className="ds-lab-equation" expression="z=\frac{x^2-y^2}{2}" display />
        </Surface>
        <Range label="x" min={-2} max={2} step={0.1} value={x} onChange={setX} />
        <Range label="y" min={-2} max={2} step={0.1} value={y} onChange={setY} />
        <Range label="Orbit" unit="°" min={0} max={360} value={angle} onChange={setAngle} />
        <p className="text-sm font-bold ds-ink tabular-nums">
          Height {show(height(x, y))} · Gradient ({show(x)}, {show(-y)})
        </p>
        <p className="text-sm ds-muted">
          Follow the arrows uphill. At the center the gradient vanishes, while the surface rises
          along x and falls along y.
        </p>
      </div>
      <div className="ds-lab-visual">
        <svg
          role="img"
          aria-label="Saddle surface and gradient field"
          className="ds-plot"
          viewBox="0 0 600 440"
        >
          <defs>
            <marker id="ds-tip" markerWidth="5" markerHeight="5" refX="4" refY="2" orient="auto">
              <path fill="#083a6c" d="M0 0L4 2L0 4Z" />
            </marker>
          </defs>
          {cells.map(({ u, v }) => (
            <polygon
              key={`${u},${v}`}
              points={[
                project(u, v),
                project(u + 0.25, v),
                project(u + 0.25, v + 0.25),
                project(u, v + 0.25),
              ].join(' ')}
              fill={`hsl(${190 - height(u, v) * 18} 88% ${59 + u * 6}%)`}
              fillOpacity=".79"
              stroke="white"
              strokeWidth=".8"
            />
          ))}
          {seq(49).map((i) => {
            const u = ((i % 7) - 3) / 2;
            const v = (Math.floor(i / 7) - 3) / 2;
            return (
              <path
                key={i}
                d={`M${project(u, v)}L${project(u * 1.19, v * 0.81)}`}
                stroke="#083a6c"
                strokeWidth="1.8"
                markerEnd="url(#ds-tip)"
              />
            );
          })}
          <circle
            cx={project(x, y)[0]}
            cy={project(x, y)[1]}
            r="8"
            fill="#ffb009"
            stroke="white"
            strokeWidth="3"
          />
        </svg>
      </div>
    </div>
  );
}

export function Calculus({ surface = false }: { surface?: boolean }) {
  const [mode, setMode] = useState<(typeof modes)[number]>(surface ? 'Surface' : 'Tangent');
  const [point, setPoint] = useState(1);
  const [h, setH] = useState(1.5);
  const [zoom, setZoom] = useState(1);
  const [n, setN] = useState(6);
  const [test, setTest] = useState(2);
  const [terms, setTerms] = useState(2);
  const slope = point + h / 2;
  const dx = 3 / n;
  const riemann = seq(n).reduce((sum, i) => sum + (dx * (i * dx) ** 2) / 2, 0);

  return (
    <div className="space-y-6">
      <Choice items={modes} value={mode} onChange={setMode} label="Calculus experiment" />

      {mode === 'Tangent' && (
        <div className="ds-lab-grid">
          <div className="space-y-4">
            <Surface variant="formula" className="py-3">
              <MathBlock display className="ds-lab-equation" expression="f(x)=x^2/2,\quad f'(x)=x" />
            </Surface>
            <Range label="Point x" min={-2} max={2} step={0.1} value={point} onChange={setPoint} />
            <Range label="Separation h" min={0} max={2} step={0.01} value={h} onChange={setH} />
            <Range label="Zoom" unit="×" min={1} max={20} value={zoom} onChange={setZoom} />
            <ActionButton
              variant="secondary"
              size="sm"
              onClick={() => setH(h ? +(h / 2).toFixed(2) : 1.5)}
            >
              {h ? 'Halve the separation' : 'Reset separation'}
            </ActionButton>
            <p className="text-sm ds-ink tabular-nums">
              {h ? 'Secant' : 'Tangent'} slope <strong>{show(slope)}</strong> · Derivative{' '}
              {show(point)}
            </p>
            <p className="text-sm ds-muted">
              Axes show displacement from ({point}, {show((point * point) / 2)}). As h approaches
              zero, the dashed line becomes tangent.
            </p>
          </div>
          <div className="ds-lab-visual">
            <Plot
              label="Local parabola and secant"
              extent={6 / zoom}
              curves={[(x) => point * x + (x * x) / 2, (x) => slope * x]}
              marks={[
                [0, 0],
                [h, h * slope],
              ]}
            />
          </div>
        </div>
      )}

      {mode === 'Integral' && (
        <div className="ds-lab-grid">
          <div className="space-y-4">
            <Surface variant="formula" className="py-3">
              <MathBlock display className="ds-lab-equation" expression="\int_0^3 x^2/2\,dx=4.5" />
            </Surface>
            <Range label="Rectangles" min={1} max={160} value={n} onChange={setN} />
            <ActionButton
              variant="secondary"
              size="sm"
              onClick={() => setN(n === 160 ? 1 : Math.min(n * 2, 160))}
            >
              {n === 160 ? 'Restart' : 'Double the resolution'}
            </ActionButton>
            <p className="text-sm ds-ink tabular-nums">
              Left sum <strong>{show(riemann)}</strong> · Missing area {show(4.5 - riemann)}
            </p>
            <p className="text-sm ds-muted">
              Each height comes from the left endpoint, underestimating this increasing curve.
            </p>
          </div>
          <div className="ds-lab-visual">
            <Plot curves={[(x) => (x * x) / 2]} label="Riemann sum under the parabola">
              {seq(n).map((i) => (
                <rect
                  key={i}
                  x={dx * i}
                  y={0}
                  width={dx}
                  height={(i * dx) ** 2 / 2}
                  fill="var(--ds-trace)"
                  fillOpacity=".35"
                  stroke="var(--ds-trace)"
                  strokeWidth=".01"
                />
              ))}
            </Plot>
          </div>
        </div>
      )}

      {mode === 'Taylor' && (
        <div className="ds-lab-grid">
          <div className="space-y-4">
            <Surface variant="formula" className="py-3">
              <MathBlock
                display
                className="ds-lab-equation"
                expression="\sin x=x-\frac{x^3}{3!}+\frac{x^5}{5!}-\cdots"
              />
            </Surface>
            <Range label="Terms" min={1} max={9} value={terms} onChange={setTerms} />
            <Range label="Test at x" min={-6} max={6} step={0.1} value={test} onChange={setTest} />
            <p className="text-sm ds-ink tabular-nums">
              Sine {show(Math.sin(test))} · Polynomial {show(series(test, terms))}
            </p>
            <p className="text-sm ds-muted tabular-nums">
              Absolute error {show(Math.abs(series(test, terms) - Math.sin(test)))}
            </p>
          </div>
          <div className="ds-lab-visual">
            <Plot
              curves={[Math.sin, (x) => series(x, terms)]}
              label="Sine and its Taylor polynomial"
              marks={[
                [test, Math.sin(test)],
                [test, series(test, terms)],
              ]}
            />
          </div>
        </div>
      )}

      {mode === 'Surface' && <SaddleSurface />}
    </div>
  );
}
