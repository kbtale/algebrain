import { useState } from 'react';
import { Button } from '@ui-sdk/react/button';
import { Choice, Range } from './Controls';
import { Plot, seq, show } from './Plot';
import { MathBlock } from './MathBlock';

const modes = ['Tangent', 'Integral', 'Taylor', 'Surface'] as const;

function series(x: number, terms: number) {
  let sum = x,
    term = x;
  for (let i = 1; i < terms; i++) {
    term *= (-x * x) / (2 * i * (2 * i + 1));
    sum += term;
  }
  return sum;
}

function Surface() {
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
      const u = (i % 16) / 4 - 2,
        v = Math.floor(i / 16) / 4 - 2;
      return { u, v, depth: Math.sin(t) * u + Math.cos(t) * v };
    })
    .sort((a, b) => a.depth - b.depth);
  return (
    <div className="pair lab">
      <div className="stack">
        <MathBlock className="lab-equation" expression="z=\frac{x^2-y^2}{2}" display />
        <Range label="x" min={-2} max={2} step={0.1} value={x} onChange={setX} />
        <Range label="y" min={-2} max={2} step={0.1} value={y} onChange={setY} />
        <Range label="Orbit" unit="°" min={0} max={360} value={angle} onChange={setAngle} />
        <strong>
          Height {show(height(x, y))} · Gradient ({show(x)}, {show(-y)})
        </strong>
        <p>
          Follow the arrows uphill. At the center the gradient vanishes, but the surface rises along
          x and falls along y.
        </p>
      </div>
      <svg
        role="img"
        aria-label="Saddle surface and gradient field"
        className="plot"
        viewBox="0 0 600 440"
      >
        <defs>
          <marker id="tip" markerWidth="5" markerHeight="5" refX="4" refY="2" orient="auto">
            <path fill="#083a6c" d="M0 0L4 2L0 4Z" />
          </marker>
        </defs>
        {cells.map(({ u, v }) => (
          <polygon
            key={u + ',' + v}
            points={[
              project(u, v),
              project(u + 0.25, v),
              project(u + 0.25, v + 0.25),
              project(u, v + 0.25),
            ].join(' ')}
            fill={'hsl(' + (190 - height(u, v) * 18) + ' 88% ' + (59 + u * 6) + '%)'}
            fillOpacity=".79"
            stroke="white"
            strokeWidth=".8"
          />
        ))}
        {seq(49).map((i) => {
          const u = ((i % 7) - 3) / 2,
            v = (Math.floor(i / 7) - 3) / 2;
          return (
            <path
              key={i}
              d={'M' + project(u, v) + 'L' + project(u * 1.19, v * 0.81)}
              stroke="#083a6c"
              strokeWidth="1.8"
              markerEnd="url(#tip)"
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
    <div className="stack">
      <Choice items={modes} value={mode} onChange={setMode} label="Calculus experiment" />
      {mode === 'Tangent' && (
        <div className="pair lab">
          <div className="stack">
            <MathBlock display className="lab-equation" expression="f(x)=x^2/2,\quad f'(x)=x" />
            <Range label="Point x" min={-2} max={2} step={0.1} value={point} onChange={setPoint} />
            <Range label="Separation h" min={0} max={2} step={0.01} value={h} onChange={setH} />
            <Range label="Zoom" unit="×" min={1} max={20} value={zoom} onChange={setZoom} />
            <Button className="secondary" onClick={() => setH(h ? +(h / 2).toFixed(2) : 1.5)}>
              {h ? 'Halve the separation' : 'Reset separation'}
            </Button>
            <p>
              {h ? 'Secant' : 'Tangent'} slope <strong>{show(slope)}</strong> · Derivative{' '}
              {show(point)}
            </p>
            <p className="muted">
              The axes show displacement from ({point}, {show((point * point) / 2)}). As h
              approaches zero, the dashed line becomes tangent.
            </p>
          </div>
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
      )}
      {mode === 'Integral' && (
        <div className="pair lab">
          <div className="stack">
            <MathBlock display className="lab-equation" expression="\int_0^3 x^2/2\,dx=4.5" />
            <Range label="Rectangles" min={1} max={160} value={n} onChange={setN} />
            <Button
              className="secondary"
              onClick={() => setN(n === 160 ? 1 : Math.min(n * 2, 160))}
            >
              {n === 160 ? 'Restart' : 'Double the resolution'}
            </Button>
            <p>
              Left sum <strong>{show(riemann)}</strong> · Missing area {show(4.5 - riemann)}
            </p>
            <p className="muted">
              Each height comes from the left endpoint. The rectangles underestimate this increasing
              function.
            </p>
          </div>
          <Plot curves={[(x) => (x * x) / 2]} label="Riemann sum under the parabola">
            {seq(n).map((i) => (
              <rect
                key={i}
                x={dx * i}
                y={0}
                className="sum-bar"
                width={dx}
                height={(i * dx) ** 2 / 2}
                fill="var(--trace)"
                fillOpacity=".35"
                stroke="var(--trace)"
                strokeWidth=".01"
              />
            ))}
          </Plot>
        </div>
      )}
      {mode === 'Taylor' && (
        <div className="pair lab">
          <div className="stack">
            <MathBlock
              display
              className="lab-equation"
              expression="\sin x=x-\frac{x^3}{3!}+\frac{x^5}{5!}-\cdots"
            />
            <Range label="Terms" min={1} max={9} value={terms} onChange={setTerms} />
            <Range
              label="Test at x"
              min={-6}
              max={6}
              step={0.1}
              value={test}
              onChange={(v) => setTest(v)}
            />
            <p>
              Sine {show(Math.sin(test))} · Polynomial {show(series(test, terms))}
            </p>
            <p>Absolute error {show(Math.abs(series(test, terms) - Math.sin(test)))}</p>
          </div>
          <Plot
            curves={[Math.sin, (x) => series(x, terms)]}
            label="Sine and its Taylor polynomial"
            marks={[
              [test, Math.sin(test)],
              [test, series(test, terms)],
            ]}
          />
        </div>
      )}
      {mode === 'Surface' && <Surface />}
    </div>
  );
}
