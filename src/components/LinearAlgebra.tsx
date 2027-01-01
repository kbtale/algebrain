import { useState } from 'react';
import { Choice, Range } from './Controls';
import { MathBlock } from './MathBlock';
import { Plot, seq, show, type Coordinates } from './Plot';
import { Surface } from './ui/Surface';

const modes = ['Matrix', 'Rotation', 'Projection', 'Eigenvectors'] as const;
const entries = ['a', 'b', 'c', 'd'];

export function LinearAlgebra() {
  const [mode, setMode] = useState<(typeof modes)[number]>('Matrix');
  const [values, setValues] = useState([2, 1, 0, 1]);
  const [angle, setAngle] = useState(45);
  const [progress, setProgress] = useState(100);
  const radians = (angle * Math.PI) / 180;
  const x = Math.cos(radians);
  const y = Math.sin(radians);
  const [a, b, c, d] =
    mode === 'Rotation'
      ? [x, -y, y, x]
      : mode === 'Projection'
        ? [x * x, x * y, x * y, y * y]
        : mode === 'Eigenvectors'
          ? [1 + x * x, x * y, x * y, 1 + y * y]
          : values;

  const apply = (u: number, v: number): Coordinates => {
    const t = progress / 100;
    return [u * (1 - t) + t * (a * u + b * v), v * (1 - t) + t * (c * u + d * v)];
  };

  const det = a * d - b * c;
  const [u, v] = mode === 'Eigenvectors' ? [x * 2, y * 2] : [2, 1];
  const [p, q] = apply(u, v);
  const unit = [
    [0, 0],
    [1, 0],
    [1, 1],
    [0, 1],
  ]
    .map(([i, j]) => apply(i, j))
    .join(' ');
  const area =
    (1 - progress / 100) ** 2 +
    (a + d) * (progress / 100) * (1 - progress / 100) +
    det * (progress / 100) ** 2;

  return (
    <div className="space-y-6">
      <Choice label="Transformation" value={mode} items={modes} onChange={setMode} />
      <div className="ds-lab-grid">
        <div className="space-y-4">
          <Surface variant="formula" className="py-3">
            <MathBlock
              display
              className="ds-lab-equation"
              expression={`A=\\begin{pmatrix}${show(a)}&${show(b)}\\\\${show(c)}&${show(d)}\\end{pmatrix}`}
            />
          </Surface>
          {mode === 'Matrix' ? (
            <div className="grid grid-cols-2 gap-x-6 gap-y-2">
              {values.map((value, i) => (
                <Range
                  key={i}
                  label={entries[i]}
                  value={value}
                  min={-3}
                  max={3}
                  step={0.25}
                  onChange={(n) => setValues(values.map((old, j) => (j === i ? n : old)))}
                />
              ))}
            </div>
          ) : (
            <Range label="Angle" min={0} max={360} unit="°" value={angle} onChange={setAngle} />
          )}
          <Range
            label="Transformation progress"
            min={0}
            max={100}
            unit="%"
            value={progress}
            onChange={setProgress}
          />
          <p className="text-sm ds-ink tabular-nums">
            det(A) = <strong>{show(det)}</strong> · Current area {show(Math.abs(area))}
          </p>
          <p className="text-sm ds-muted tabular-nums">
            ({show(u)}, {show(v)}) → ({show(p)}, {show(q)})
          </p>
          <p className="text-sm ds-muted">
            {mode === 'Eigenvectors'
              ? 'The vector stays on the same line as its length doubles. The perpendicular direction keeps its length.'
              : mode === 'Projection'
                ? 'At 100%, the plane collapses onto one line and its area becomes zero.'
                : 'Drag transformation progress to watch the unit square and coordinate grid deform.'}
          </p>
        </div>
        <div className="ds-lab-visual">
          <Plot
            curves={[]}
            extent={6}
            marks={[[p, q]]}
            label="Transformed coordinate grid, unit square and vector"
          >
            {seq(21).map((i) => (
              <path
                key={i}
                d={`M${apply(i - 10, -10)}L${apply(i - 10, 10)}M${apply(-10, i - 10)}L${apply(10, i - 10)}`}
                stroke="var(--ds-graph)"
                opacity=".48"
                strokeWidth=".023"
              />
            ))}
            <polygon
              points={unit}
              fill="var(--ds-graph)"
              fillOpacity=".26"
              stroke="var(--ds-graph)"
              strokeWidth=".06"
            />
            <path
              d={`M0 0L${[u, v]}`}
              stroke="var(--ds-ink)"
              strokeWidth=".065"
              strokeDasharray=".14 .1"
            />
            <path d={`M0 0L${[p, q]}`} stroke="var(--ds-trace)" strokeWidth=".1" />
          </Plot>
        </div>
      </div>
    </div>
  );
}
