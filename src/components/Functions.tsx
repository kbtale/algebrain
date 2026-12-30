import { useState, useRef, useEffect } from 'react';
import { Button } from '@ui-sdk/react/button';
import { Choice, Range } from './Controls';
import { Plot, show, type Coordinates } from './Plot';
import { MathBlock } from './MathBlock';

const types = ['Line', 'Parabola', 'Reciprocal', 'Sine'] as const;
type Family = (typeof types)[number];

function zeros(family: Family, a: number, h: number, k: number) {
  if (!a) return [];
  if (family === 'Line') return [h - k / a];
  if (family === 'Reciprocal') return k ? [h - a / k] : [];
  if (family === 'Parabola') {
    const d = -k / a;
    return d < 0 ? [] : d === 0 ? [h] : [h - Math.sqrt(d), h + Math.sqrt(d)];
  }
  if (Math.abs(k / a) > 1) return [];
  const angle = Math.asin(-k / a);
  return [-2, -1, 0, 1, 2]
    .flatMap((n) => [angle, Math.PI - angle].map((x) => h + n * 2 * Math.PI + x))
    .filter((x) => Math.abs(x) <= 8.61);
}

export function Functions({ initial = 'Parabola' }: { initial?: Family }) {
  const [family, setFamily] = useState<Family>(initial);
  const [a, setA] = useState(1);
  const [h, setH] = useState(0);
  const [k, setK] = useState(initial === 'Parabola' ? -2 : 0);
  const [compare, setCompare] = useState(false);
  const [level, setLevel] = useState(1);
  const [stage, setStage] = useState(3);
  const animation = useRef(0);
  const [frame, setFrame] = useState(3);
  useEffect(() => () => cancelAnimationFrame(animation.current), []);
  function transition(target: number, animate = false) {
    cancelAnimationFrame(animation.current);
    setStage(target);
    if (
      !animate ||
      document.documentElement.dataset.reducedMotion === 'true' ||
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      setFrame(target);
      return;
    }
    const start = performance.now();
    function tick(now: number) {
      const t = Math.min(1, (now - start) / 245);
      setFrame(frame + (target - frame) * (1 - (1 - t) ** 3));
      if (t < 1) animation.current = requestAnimationFrame(tick);
    }
    animation.current = requestAnimationFrame(tick);
  }
  const interpolate = (step: number) => Math.max(0, Math.min(1, frame - step));
  const gain = +(1 + (a - 1) * interpolate(0)).toFixed(3),
    shift = +(h * interpolate(1)).toFixed(3),
    offset = +(k * interpolate(2)).toFixed(3);
  const f = (x: number) => {
    const t = x - shift;
    return (
      gain *
        (family === 'Line'
          ? t
          : family === 'Sine'
            ? Math.sin(t)
            : family === 'Reciprocal'
              ? 1 / t
              : t * t) +
      offset
    );
  };
  const roots = zeros(family, gain, shift, offset);
  const intersections = zeros(family, gain, shift, offset - level);
  const points: Coordinates[] = roots.map((x) => [x, 0]);
  if (compare) intersections.forEach((x) => points.push([x, level]));
  const variable = shift ? '(x' + (shift < 0 ? '+' : '-') + Math.abs(shift) + ')' : 'x';
  const body =
    family === 'Line'
      ? variable
      : family === 'Sine'
        ? '\\sin ' + variable
        : family === 'Reciprocal'
          ? '\\frac{1}{' + variable + '}'
          : variable + '^2';
  const expression =
    'y=' +
    (gain === 1 ? '' : gain === -1 ? '-' : gain) +
    body +
    (offset > 0 ? '+' : '') +
    (offset || '');
  function describe(values: number[], y: number) {
    if (gain === 0) return y === offset ? 'Every point in the domain' : 'None';
    return [...new Set(values.map(show))].join(', ') || 'None';
  }
  return (
    <div className="pair lab">
      <div className="stack">
        <Choice
          items={types}
          value={family}
          onChange={(v) => {
            setFamily(v);
            transition(3);
          }}
          label="Function family"
        />
        <MathBlock display expression={expression} className="lab-equation" />
        <Range
          label="a · vertical scale"
          value={a}
          min={-3}
          max={3}
          step={0.25}
          onChange={(x) => {
            setA(x);
            transition(3);
          }}
        />
        <Range
          label="h · horizontal shift"
          value={h}
          min={-5}
          max={5}
          step={0.25}
          onChange={(x) => {
            setH(x);
            transition(3);
          }}
        />
        <Range
          label="k · vertical shift"
          value={k}
          min={-5}
          max={5}
          step={0.25}
          onChange={(x) => {
            setK(x);
            transition(3);
          }}
        />
        <div className="row">
          <Button
            className="secondary"
            onClick={(event) => transition((stage + 1) % 4, event.detail > 0)}
          >
            {
              ['Apply scale', 'Shift horizontally', 'Shift vertically', 'Replay transformations'][
                stage
              ]
            }
          </Button>
          <Button className="secondary" aria-pressed={compare} onClick={() => setCompare(!compare)}>
            Compare
          </Button>
        </div>
        {compare && (
          <Range
            label="Comparison line y"
            min={-5}
            max={5}
            step={0.25}
            value={level}
            onChange={setLevel}
          />
        )}
      </div>
      <div className="stack">
        <Plot
          curves={compare ? [f, () => level] : [f]}
          label={family + ' graph, ' + expression}
          marks={points}
        >
          {family === 'Reciprocal' && gain !== 0 && (
            <path
              d={'M' + shift + ' -7v14 M-10 ' + offset + 'h20'}
              stroke="var(--trace)"
              strokeWidth=".06"
              strokeDasharray=".2 .2"
            />
          )}
        </Plot>
        <div aria-live="polite">
          <p>
            <strong>{family === 'Sine' ? 'Visible roots' : 'Roots'}</strong> · {describe(roots, 0)}
          </p>
          {family === 'Line' && (
            <p>
              Slope {gain} · Vertical intercept {show(f(0))}
            </p>
          )}
          {family === 'Parabola' && gain !== 0 && (
            <p>
              Vertex ({shift}, {offset})
            </p>
          )}
          {family === 'Reciprocal' && (
            <p>
              {gain
                ? 'Asymptotes x = ' + shift + ' and y = ' + offset
                : 'Undefined at x = ' + shift}
            </p>
          )}
          {compare && (
            <p>
              Intersections with y = {level} · {describe(intersections, level)}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
