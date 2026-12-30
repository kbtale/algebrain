import { useState } from 'react';
import { Choice, Range } from './Controls';
import { Plot, seq, show, type Coordinates } from './Plot';
import { MathBlock } from './MathBlock';

const modes = ['Matrix', 'Rotation', 'Projection', 'Eigenvectors'] as const;
const entries = ['a', 'b', 'c', 'd'];
export function LinearAlgebra() {
  const [mode, setMode] = useState<(typeof modes)[number]>('Matrix');
  const [values, setValues] = useState([2, 1, 0, 1]);
  const [angle, setAngle] = useState(45);
  const [progress, setProgress] = useState(100);
  const radians = (angle * Math.PI) / 180;
  const x = Math.cos(radians),
    y = Math.sin(radians);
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
    <div className="stack">
      <Choice label="Transformation" value={mode} items={modes} onChange={setMode} />
      <div className="pair lab">
        <div className="stack">
          <MathBlock
            display
            className="lab-equation"
            expression={
              'A=\\begin{pmatrix}' +
              show(a) +
              '&' +
              show(b) +
              '\\\\' +
              show(c) +
              '&' +
              show(d) +
              '\\end{pmatrix}'
            }
          />
          {mode === 'Matrix' ? (
            <div className="grid grid-cols-2 gap-x-6">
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
          <p>
            det(A) = <strong>{show(det)}</strong> · Current area {show(Math.abs(area))}
          </p>
          <p>
            ({show(u)}, {show(v)}) → ({show(p)}, {show(q)})
          </p>
          <p className="muted">
            {mode === 'Eigenvectors'
              ? 'The vector stays on the same line as its length doubles. The perpendicular direction keeps its length.'
              : mode === 'Projection'
                ? 'At 100%, the whole plane collapses onto one line. Its area becomes zero.'
                : 'The shaded square begins with area one. Move the progress slider to see the grid transform.'}
          </p>
        </div>
        <Plot
          curves={[]}
          extent={6}
          marks={[[p, q]]}
          label="Transformed coordinate grid, unit square and vector"
        >
          {seq(21).map((i) => (
            <path
              key={i}
              d={
                'M' +
                apply(i - 10, -10) +
                'L' +
                apply(i - 10, 10) +
                'M' +
                apply(-10, i - 10) +
                'L' +
                apply(10, i - 10)
              }
              stroke="var(--graph)"
              opacity=".48"
              strokeWidth=".023"
            />
          ))}
          <polygon
            points={unit}
            fill="var(--graph)"
            fillOpacity=".26"
            stroke="var(--graph)"
            strokeWidth=".06"
          />
          <path
            d={'M0 0L' + [u, v]}
            stroke="var(--aero-ink)"
            strokeWidth=".065"
            strokeDasharray=".14 .1"
          />
          <path d={'M0 0L' + [p, q]} stroke="var(--trace)" strokeWidth=".1" />
        </Plot>
      </div>
    </div>
  );
}
