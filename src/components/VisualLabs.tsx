import { useMemo, useState } from 'react';
import { Button } from '@ui-sdk/react/button';
import { Input } from '@ui-sdk/react/input';
import { Tabs, TabsList, TabsPanel, TabsTab } from '@ui-sdk/react/tabs';
import { Activity, BarChart3, Compass, FlaskConical, Grid3X3 } from 'lucide-react';
import {
  analyzeFunctionAtPoint,
  analyzeMatrix2x2,
  computeRiemannSum,
  describeUnitCircleAngle,
  normalIntervalProbability,
  normalPdf,
  sampleFunctionPoints,
  solveGame2x2,
  type PayoffMatrix2x2,
} from '../lib/visualLabsMath';
import { MathBlock } from './MathBlock';

export type VisualLabId = 'calculus' | 'unit-circle' | 'matrix' | 'probability';

interface VisualLabsProps {
  initialLab?: VisualLabId;
}

const FUNCTION_PRESETS = [
  { label: 'Parabola', expr: '0.35*x^2 - 1' },
  { label: 'Sine Wave', expr: 'sin(x)' },
  { label: 'Cubic', expr: '0.15*x^3 - x' },
  { label: 'Exponential', expr: '0.4*e^(0.5*x) - 1' },
];

const SPECIAL_ANGLES = [0, 30, 45, 60, 90, 120, 135, 180, 225, 270, 315];

const MATRIX_PRESETS: Array<{ label: string; values: [number, number, number, number] }> = [
  { label: 'Identity', values: [1, 0, 0, 1] },
  { label: 'Stretch + Shear', values: [1.5, 0.8, 0, 1.2] },
  { label: 'Rotation 45 deg', values: [0.71, -0.71, 0.71, 0.71] },
  { label: 'Reflection X', values: [1, 0, 0, -1] },
  { label: 'Eigen (6, 1)', values: [2, 1, 1, 2] },
  { label: 'Singular Collapse', values: [1.5, 1.5, 1, 1] },
];

const GAME_PRESETS: Array<{
  label: string;
  rows: [string, string];
  cols: [string, string];
  matrix: PayoffMatrix2x2;
}> = [
  {
    label: 'Prisoner Dilemma',
    rows: ['Cooperate', 'Defect'],
    cols: ['Cooperate', 'Defect'],
    matrix: [
      [[-1, -1], [-3, 0]],
      [[0, -3], [-2, -2]],
    ],
  },
  {
    label: 'Stag Hunt',
    rows: ['Stag', 'Hare'],
    cols: ['Stag', 'Hare'],
    matrix: [
      [[4, 4], [0, 3]],
      [[3, 0], [2, 2]],
    ],
  },
  {
    label: 'Matching Pennies',
    rows: ['Heads', 'Tails'],
    cols: ['Heads', 'Tails'],
    matrix: [
      [[1, -1], [-1, 1]],
      [[-1, 1], [1, -1]],
    ],
  },
];

function CalculusPlotterLab() {
  const [expr, setExpr] = useState('0.35*x^2 - 1');
  const [x0, setX0] = useState(1.5);
  const [boundA, setBoundA] = useState(-1);
  const [boundB, setBoundB] = useState(3);
  const [slices, setSlices] = useState(12);

  const xMin = -5;
  const xMax = 5;
  const yMin = -4;
  const yMax = 5;
  const width = 560;
  const height = 320;

  const toSvgX = (x: number) => ((x - xMin) / (xMax - xMin)) * width;
  const toSvgY = (y: number) => height - ((y - yMin) / (yMax - yMin)) * height;

  const curvePath = useMemo(() => {
    const mapX = (x: number) => ((x - xMin) / (xMax - xMin)) * width;
    const mapY = (y: number) => height - ((y - yMin) / (yMax - yMin)) * height;
    const pts = sampleFunctionPoints(expr, xMin, xMax, 180);
    let d = '';
    let drawing = false;
    for (const pt of pts) {
      if (pt.y === null || pt.y < yMin - 4 || pt.y > yMax + 4) {
        drawing = false;
        continue;
      }
      const sx = mapX(pt.x).toFixed(1);
      const sy = mapY(pt.y).toFixed(1);
      d += drawing ? ` L ${sx} ${sy}` : ` M ${sx} ${sy}`;
      drawing = true;
    }
    return d;
  }, [expr, xMin, xMax, yMin, yMax, width, height]);

  const pointAnalysis = useMemo(() => analyzeFunctionAtPoint(expr, x0), [expr, x0]);
  const riemann = useMemo(
    () => computeRiemannSum(expr, boundA, boundB, slices),
    [expr, boundA, boundB, slices],
  );

  return (
    <div className="grid gap-6 lg:grid-cols-[1.35fr_0.9fr] lg:items-start">
      <div className="min-w-0 space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          {FUNCTION_PRESETS.map((p) => (
            <Button
              key={p.label}
              onClick={() => setExpr(p.expr)}
              className={`min-h-9 rounded-xl px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                expr === p.expr ? 'aero-btn-primary' : 'aero-btn-glass'
              }`}
            >
              {p.label}
            </Button>
          ))}
        </div>

        <div className="overflow-hidden rounded-2xl border border-sky-900/15 bg-white/95 p-3 shadow-inner">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="h-auto w-full"
            role="img"
            aria-label="Interactive function, tangent line, and Riemann integral plot"
          >
            {[-4, -3, -2, -1, 1, 2, 3, 4].map((gx) => (
              <line
                key={`gx-${gx}`}
                x1={toSvgX(gx)}
                y1={0}
                x2={toSvgX(gx)}
                y2={height}
                stroke="#cbd5e1"
                strokeWidth="1"
              />
            ))}
            {[-3, -2, -1, 1, 2, 3, 4].map((gy) => (
              <line
                key={`gy-${gy}`}
                x1={0}
                y1={toSvgY(gy)}
                x2={width}
                y2={toSvgY(gy)}
                stroke="#cbd5e1"
                strokeWidth="1"
              />
            ))}

            <line x1={0} y1={toSvgY(0)} x2={width} y2={toSvgY(0)} stroke="#475569" strokeWidth="1.75" />
            <line x1={toSvgX(0)} y1={0} x2={toSvgX(0)} y2={height} stroke="#475569" strokeWidth="1.75" />

            {riemann.ok &&
              riemann.rectangles.map((rect, idx) => {
                const top = rect.height >= 0 ? toSvgY(rect.height) : toSvgY(0);
                const h = Math.abs(toSvgY(rect.height) - toSvgY(0));
                const xPos = toSvgX(rect.xLeft);
                const w = Math.max(1, toSvgX(rect.xLeft + rect.width) - xPos);
                return (
                  <rect
                    key={idx}
                    x={xPos}
                    y={top}
                    width={w}
                    height={h}
                    fill={rect.height >= 0 ? 'rgba(15, 118, 110, 0.25)' : 'rgba(225, 29, 72, 0.22)'}
                    stroke={rect.height >= 0 ? 'rgba(15, 118, 110, 0.65)' : 'rgba(225, 29, 72, 0.65)'}
                    strokeWidth="1"
                  />
                );
              })}

            {curvePath && (
              <path d={curvePath} fill="none" stroke="#0284c7" strokeWidth="2.8" strokeLinecap="round" />
            )}

            {pointAnalysis.ok && (
              <>
                <line
                  x1={toSvgX(x0 - 2.2)}
                  y1={toSvgY(pointAnalysis.value - 2.2 * pointAnalysis.derivative)}
                  x2={toSvgX(x0 + 2.2)}
                  y2={toSvgY(pointAnalysis.value + 2.2 * pointAnalysis.derivative)}
                  stroke="#d97706"
                  strokeWidth="2.2"
                  strokeDasharray="6 4"
                />
                <circle
                  cx={toSvgX(x0)}
                  cy={toSvgY(pointAnalysis.value)}
                  r="6"
                  fill="#d97706"
                  stroke="#ffffff"
                  strokeWidth="2"
                />
              </>
            )}
          </svg>
        </div>
      </div>

      <div className="space-y-4 rounded-2xl border border-sky-900/12 bg-white/92 p-5">
        <label className="block space-y-1">
          <span className="text-xs font-semibold tracking-wide text-[#0369a1] uppercase">
            Function f(x)
          </span>
          <Input
            aria-label="Function expression f(x)"
            value={expr}
            onValueChange={setExpr}
            className="min-h-10 w-full rounded-xl border border-sky-900/20 bg-white px-3.5 py-2 font-mono text-sm font-semibold text-[#0b1f33]"
          />
        </label>

        <div className="space-y-3 text-xs font-semibold text-[#0b1f33]">
          <label className="block">
            <div className="flex justify-between">
              <span>Tangent point x0</span>
              <span className="font-mono text-[#d97706]">{x0.toFixed(1)}</span>
            </div>
            <input
              type="range"
              min={-4}
              max={4}
              step={0.1}
              value={x0}
              onChange={(e) => setX0(Number(e.target.value))}
              className="mt-1 w-full accent-[#0284c7]"
            />
          </label>

          <label className="block">
            <div className="flex justify-between">
              <span>Integral lower bound a</span>
              <span className="font-mono text-[#0f766e]">{boundA.toFixed(1)}</span>
            </div>
            <input
              type="range"
              min={-4}
              max={3.5}
              step={0.5}
              value={boundA}
              onChange={(e) => setBoundA(Number(e.target.value))}
              className="mt-1 w-full accent-[#0f766e]"
            />
          </label>

          <label className="block">
            <div className="flex justify-between">
              <span>Integral upper bound b</span>
              <span className="font-mono text-[#0f766e]">{boundB.toFixed(1)}</span>
            </div>
            <input
              type="range"
              min={-3.5}
              max={4}
              step={0.5}
              value={boundB}
              onChange={(e) => setBoundB(Number(e.target.value))}
              className="mt-1 w-full accent-[#0f766e]"
            />
          </label>

          <label className="block">
            <div className="flex justify-between">
              <span>Riemann slices n</span>
              <span className="font-mono text-[#0369a1]">{slices}</span>
            </div>
            <input
              type="range"
              min={2}
              max={60}
              step={1}
              value={slices}
              onChange={(e) => setSlices(Number(e.target.value))}
              className="mt-1 w-full accent-[#0284c7]"
            />
          </label>
        </div>

        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <div className="rounded-xl border border-amber-500/30 bg-amber-50/85 p-3">
            <div className="text-[11px] font-semibold text-amber-900 uppercase">Derivative f&apos;(x0)</div>
            <div className="mt-1 font-mono text-base font-bold text-[#0b1f33]">
              {pointAnalysis.ok ? pointAnalysis.derivative.toFixed(3) : 'N/A'}
            </div>
          </div>
          <div className="rounded-xl border border-teal-700/25 bg-teal-50/85 p-3">
            <div className="text-[11px] font-semibold text-[#0f766e] uppercase">Riemann Area</div>
            <div className="mt-1 font-mono text-base font-bold text-[#0b1f33]">
              {riemann.ok ? riemann.area.toFixed(3) : 'N/A'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function UnitCircleLab() {
  const [degrees, setDegrees] = useState(60);
  const info = useMemo(() => describeUnitCircleAngle(degrees), [degrees]);

  const cx = 140;
  const cy = 140;
  const r = 104;
  const px = cx + r * info.cosValue;
  const py = cy - r * info.sinValue;

  const waveWidth = 280;
  const waveHeight = 200;
  const sinePath = useMemo(() => {
    let d = '';
    for (let deg = 0; deg <= 360; deg += 4) {
      const x = (deg / 360) * (waveWidth - 20) + 10;
      const y = waveHeight / 2 - Math.sin((deg * Math.PI) / 180) * 72;
      d += deg === 0 ? `M ${x.toFixed(1)} ${y.toFixed(1)}` : ` L ${x.toFixed(1)} ${y.toFixed(1)}`;
    }
    return d;
  }, []);

  const markerX = (info.degrees / 360) * (waveWidth - 20) + 10;
  const markerY = waveHeight / 2 - info.sinValue * 72;

  return (
    <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr] lg:items-start">
      <div className="space-y-4">
        <div className="flex flex-wrap gap-1.5">
          {SPECIAL_ANGLES.map((ang) => (
            <Button
              key={ang}
              onClick={() => setDegrees(ang)}
              className={`min-h-8 rounded-lg px-2.5 py-1 font-mono text-xs font-semibold cursor-pointer ${
                info.degrees === ang ? 'aero-btn-primary' : 'aero-btn-glass'
              }`}
            >
              {ang}°
            </Button>
          ))}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-sky-900/15 bg-white/95 p-3 shadow-inner">
            <svg
              viewBox="0 0 280 280"
              className="mx-auto h-auto w-full max-w-72"
              role="img"
              aria-label="Interactive unit circle showing sine and cosine projections"
            >
              <line x1={16} y1={cy} x2={264} y2={cy} stroke="#94a3b8" strokeWidth="1.4" />
              <line x1={cx} y1={16} x2={cx} y2={264} stroke="#94a3b8" strokeWidth="1.4" />
              <circle cx={cx} cy={cy} r={r} fill="rgba(224, 242, 254, 0.35)" stroke="#0284c7" strokeWidth="2.2" />

              <polygon
                points={`${cx},${cy} ${px},${cy} ${px},${py}`}
                fill="rgba(14, 165, 233, 0.16)"
              />
              <line x1={cx} y1={cy} x2={px} y2={cy} stroke="#0284c7" strokeWidth="3.2" />
              <line x1={px} y1={cy} x2={px} y2={py} stroke="#0f766e" strokeWidth="3.2" />
              <line x1={cx} y1={cy} x2={px} y2={py} stroke="#0b1f33" strokeWidth="2.2" />
              <circle cx={px} cy={py} r="6.5" fill="#d97706" stroke="#ffffff" strokeWidth="2" />
            </svg>
          </div>

          <div className="flex flex-col justify-center rounded-2xl border border-sky-900/15 bg-white/95 p-3 shadow-inner">
            <div className="mb-1 text-center text-xs font-semibold text-[#0f766e]">
              Synchronized Sine Wave y = sin(theta)
            </div>
            <svg
              viewBox={`0 0 ${waveWidth} ${waveHeight}`}
              className="h-auto w-full"
              role="img"
              aria-label="Synchronized sine waveform"
            >
              <line x1={10} y1={waveHeight / 2} x2={waveWidth - 10} y2={waveHeight / 2} stroke="#94a3b8" strokeWidth="1.3" />
              <path d={sinePath} fill="none" stroke="#0f766e" strokeWidth="2.5" />
              <line x1={markerX} y1={waveHeight / 2} x2={markerX} y2={markerY} stroke="#d97706" strokeWidth="2" strokeDasharray="4 3" />
              <circle cx={markerX} cy={markerY} r="5.5" fill="#d97706" stroke="#ffffff" strokeWidth="2" />
            </svg>
          </div>
        </div>
      </div>

      <div className="space-y-4 rounded-2xl border border-sky-900/12 bg-white/92 p-5">
        <label className="block text-xs font-semibold text-[#0b1f33]">
          <div className="flex justify-between">
            <span>Angle theta</span>
            <span className="font-mono text-[#0369a1]">{info.degrees}°</span>
          </div>
          <input
            type="range"
            min={0}
            max={360}
            step={1}
            value={degrees}
            onChange={(e) => setDegrees(Number(e.target.value))}
            className="mt-1.5 w-full accent-[#0284c7]"
          />
        </label>

        <div className="rounded-xl bg-sky-50/85 px-3.5 py-2 text-xs font-semibold text-[#0369a1]">
          {info.quadrant}
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-xl border border-sky-900/12 bg-white p-3 text-center">
            <div className="text-[11px] font-semibold text-[#2d4a66] uppercase">Radians</div>
            <MathBlock expression={info.radianLatex} className="mt-1 text-base text-[#0b1f33]" />
          </div>
          <div className="rounded-xl border border-sky-900/12 bg-white p-3 text-center">
            <div className="text-[11px] font-semibold text-[#0284c7] uppercase">cos(theta)</div>
            <MathBlock expression={info.cosExact} className="mt-1 text-base text-[#0b1f33]" />
          </div>
          <div className="rounded-xl border border-teal-700/20 bg-teal-50/70 p-3 text-center">
            <div className="text-[11px] font-semibold text-[#0f766e] uppercase">sin(theta)</div>
            <MathBlock expression={info.sinExact} className="mt-1 text-base text-[#0b1f33]" />
          </div>
          <div className="rounded-xl border border-sky-900/12 bg-white p-3 text-center">
            <div className="text-[11px] font-semibold text-[#2d4a66] uppercase">tan(theta)</div>
            <MathBlock expression={info.tanExact} className="mt-1 text-base text-[#0b1f33]" />
          </div>
        </div>
      </div>
    </div>
  );
}

function MatrixTransformLab() {
  const [a, setA] = useState(1.5);
  const [b, setB] = useState(0.8);
  const [c, setC] = useState(0);
  const [d, setD] = useState(1.2);

  const analysis = useMemo(() => analyzeMatrix2x2(a, b, c, d), [a, b, c, d]);

  const size = 340;
  const center = size / 2;
  const scale = 38;
  const mapPoint = (x: number, y: number): [number, number] => [
    center + (a * x + b * y) * scale,
    center - (c * x + d * y) * scale,
  ];

  const [oX, oY] = mapPoint(0, 0);
  const [iX, iY] = mapPoint(1, 0);
  const [jX, jY] = mapPoint(0, 1);
  const [ijX, ijY] = mapPoint(1, 1);

  return (
    <div className="grid gap-6 lg:grid-cols-[1.15fr_1fr] lg:items-start">
      <div className="space-y-4">
        <div className="flex flex-wrap gap-1.5">
          {MATRIX_PRESETS.map((p) => (
            <Button
              key={p.label}
              onClick={() => {
                setA(p.values[0]);
                setB(p.values[1]);
                setC(p.values[2]);
                setD(p.values[3]);
              }}
              className="aero-btn-glass min-h-8 rounded-lg px-3 py-1 text-xs font-semibold cursor-pointer"
            >
              {p.label}
            </Button>
          ))}
        </div>

        <div className="rounded-2xl border border-sky-900/15 bg-white/95 p-3 shadow-inner">
          <svg
            viewBox={`0 0 ${size} ${size}`}
            className="mx-auto h-auto w-full max-w-96"
            role="img"
            aria-label="2x2 linear transformation grid and basis vectors"
          >
            {[-3, -2, -1, 0, 1, 2, 3].map((k) => {
              const [vx1, vy1] = mapPoint(k, -3);
              const [vx2, vy2] = mapPoint(k, 3);
              const [hx1, hy1] = mapPoint(-3, k);
              const [hx2, hy2] = mapPoint(3, k);
              return (
                <g key={k}>
                  <line x1={vx1} y1={vy1} x2={vx2} y2={vy2} stroke={k === 0 ? '#64748b' : '#bae6fd'} strokeWidth={k === 0 ? 1.6 : 1} />
                  <line x1={hx1} y1={hy1} x2={hx2} y2={hy2} stroke={k === 0 ? '#64748b' : '#bae6fd'} strokeWidth={k === 0 ? 1.6 : 1} />
                </g>
              );
            })}

            <polygon
              points={`${oX},${oY} ${iX},${iY} ${ijX},${ijY} ${jX},${jY}`}
              fill={analysis.determinant >= 0 ? 'rgba(2, 132, 199, 0.22)' : 'rgba(225, 29, 72, 0.22)'}
              stroke="#0369a1"
              strokeWidth="1.5"
            />
            <line x1={oX} y1={oY} x2={iX} y2={iY} stroke="#0284c7" strokeWidth="3.5" strokeLinecap="round" />
            <circle cx={iX} cy={iY} r="4.5" fill="#0284c7" />
            <line x1={oX} y1={oY} x2={jX} y2={jY} stroke="#0f766e" strokeWidth="3.5" strokeLinecap="round" />
            <circle cx={jX} cy={jY} r="4.5" fill="#0f766e" />
          </svg>
        </div>
      </div>

      <div className="space-y-4 rounded-2xl border border-sky-900/12 bg-white/92 p-5">
        <div className="text-xs font-semibold tracking-wide text-[#0369a1] uppercase">
          Matrix Entries A = [[a, b], [c, d]]
        </div>

        <div className="grid grid-cols-2 gap-3 text-xs font-semibold text-[#0b1f33]">
          {[
            { label: 'a (i_x)', value: a, set: setA },
            { label: 'b (j_x)', value: b, set: setB },
            { label: 'c (i_y)', value: c, set: setC },
            { label: 'd (j_y)', value: d, set: setD },
          ].map((entry) => (
            <label key={entry.label} className="rounded-xl border border-sky-900/12 bg-sky-50/70 p-2.5">
              <div className="flex justify-between">
                <span>{entry.label}</span>
                <span className="font-mono text-[#0369a1]">{entry.value.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={-2.5}
                max={2.5}
                step={0.1}
                value={entry.value}
                onChange={(e) => entry.set(Number(e.target.value))}
                className="mt-1 w-full accent-[#0284c7]"
              />
            </label>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-xl border border-sky-900/12 bg-white p-3">
            <div className="text-[11px] font-semibold text-[#2d4a66] uppercase">Determinant (Area)</div>
            <div className="mt-1 font-mono text-base font-bold text-[#0b1f33]">
              {analysis.determinant.toFixed(2)}
            </div>
          </div>
          <div className="rounded-xl border border-sky-900/12 bg-white p-3">
            <div className="text-[11px] font-semibold text-[#2d4a66] uppercase">Trace (a + d)</div>
            <div className="mt-1 font-mono text-base font-bold text-[#0b1f33]">
              {analysis.trace.toFixed(2)}
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-teal-800/20 bg-teal-50/80 p-3.5 text-xs text-[#0b1f33]">
          <div className="font-bold text-[#0f766e]">Real Eigenvalues</div>
          <div className="mt-1 font-mono">
            {analysis.realEigenvalues
              ? `lambda_1 = ${analysis.realEigenvalues[0].toFixed(2)}, lambda_2 = ${analysis.realEigenvalues[1].toFixed(2)}`
              : 'Complex conjugate pair (pure rotation component)'}
          </div>
        </div>
      </div>
    </div>
  );
}

function ProbabilityAndGameLab() {
  const [mean, setMean] = useState(0);
  const [sd, setSd] = useState(1);
  const [lowZ, setLowZ] = useState(-1);
  const [highZ, setHighZ] = useState(1);
  const [gameIndex, setGameIndex] = useState(0);

  const prob = useMemo(
    () => normalIntervalProbability(mean, sd, mean + lowZ * sd, mean + highZ * sd),
    [mean, sd, lowZ, highZ],
  );

  const width = 460;
  const height = 200;
  const xMin = mean - 4 * sd;
  const xMax = mean + 4 * sd;
  const maxY = normalPdf(mean, mean, sd) * 1.15;
  const toY = (y: number) => height - 20 - (y / maxY) * (height - 32);

  const { curvePath, shadePath } = useMemo(() => {
    const mapX = (x: number) => ((x - xMin) / (xMax - xMin)) * width;
    const mapY = (y: number) => height - 20 - (y / maxY) * (height - 32);
    const a = mean + Math.min(lowZ, highZ) * sd;
    const b = mean + Math.max(lowZ, highZ) * sd;
    let curve = '';
    const steps = 120;
    for (let i = 0; i <= steps; i += 1) {
      const x = xMin + (i / steps) * (xMax - xMin);
      const sx = mapX(x).toFixed(1);
      const sy = mapY(normalPdf(x, mean, sd)).toFixed(1);
      curve += i === 0 ? `M ${sx} ${sy}` : ` L ${sx} ${sy}`;
    }
    const shadeSteps = 60;
    let shade = `M ${mapX(a).toFixed(1)} ${mapY(0).toFixed(1)}`;
    for (let i = 0; i <= shadeSteps; i += 1) {
      const x = a + (i / shadeSteps) * (b - a);
      shade += ` L ${mapX(x).toFixed(1)} ${mapY(normalPdf(x, mean, sd)).toFixed(1)}`;
    }
    shade += ` L ${mapX(b).toFixed(1)} ${mapY(0).toFixed(1)} Z`;
    return { curvePath: curve, shadePath: shade };
  }, [mean, sd, lowZ, highZ, xMin, xMax, maxY, width, height]);

  const activeGame = GAME_PRESETS[gameIndex];
  const gameSolution = useMemo(() => solveGame2x2(activeGame.matrix), [activeGame]);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="space-y-4 rounded-2xl border border-sky-900/12 bg-white/92 p-5">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold tracking-wide text-[#0369a1] uppercase">
              Normal Distribution & Empirical Rule
            </div>
            <h3 className="mt-0.5 text-base font-bold text-[#0b1f33]">
              Shaded Interval Probability
            </h3>
          </div>
          <span className="rounded-xl bg-teal-50 px-3 py-1.5 font-mono text-sm font-bold text-[#0f766e]">
            P = {(prob * 100).toFixed(2)}%
          </span>
        </div>

        <div className="rounded-xl border border-sky-900/12 bg-white p-2">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="h-auto w-full"
            role="img"
            aria-label="Normal bell curve with shaded probability interval"
          >
            <line x1={0} y1={toY(0)} x2={width} y2={toY(0)} stroke="#64748b" strokeWidth="1.4" />
            <path d={shadePath} fill="rgba(15, 118, 110, 0.28)" />
            <path d={curvePath} fill="none" stroke="#0284c7" strokeWidth="2.6" />
          </svg>
        </div>

        <div className="grid grid-cols-2 gap-3 text-xs font-semibold text-[#0b1f33]">
          <label>
            <div className="flex justify-between">
              <span>Lower z</span>
              <span className="font-mono text-[#0369a1]">{lowZ.toFixed(1)} SD</span>
            </div>
            <input
              type="range"
              min={-3.5}
              max={3}
              step={0.5}
              value={lowZ}
              onChange={(e) => setLowZ(Number(e.target.value))}
              className="mt-1 w-full accent-[#0284c7]"
            />
          </label>
          <label>
            <div className="flex justify-between">
              <span>Upper z</span>
              <span className="font-mono text-[#0369a1]">{highZ.toFixed(1)} SD</span>
            </div>
            <input
              type="range"
              min={-3}
              max={3.5}
              step={0.5}
              value={highZ}
              onChange={(e) => setHighZ(Number(e.target.value))}
              className="mt-1 w-full accent-[#0284c7]"
            />
          </label>
          <label>
            <div className="flex justify-between">
              <span>Mean (mu)</span>
              <span className="font-mono">{mean}</span>
            </div>
            <input
              type="range"
              min={-10}
              max={10}
              step={1}
              value={mean}
              onChange={(e) => setMean(Number(e.target.value))}
              className="mt-1 w-full accent-[#0f766e]"
            />
          </label>
          <label>
            <div className="flex justify-between">
              <span>Std Dev (sigma)</span>
              <span className="font-mono">{sd.toFixed(1)}</span>
            </div>
            <input
              type="range"
              min={0.5}
              max={3}
              step={0.5}
              value={sd}
              onChange={(e) => setSd(Number(e.target.value))}
              className="mt-1 w-full accent-[#0f766e]"
            />
          </label>
        </div>
      </div>

      <div className="space-y-4 rounded-2xl border border-sky-900/12 bg-white/92 p-5">
        <div>
          <div className="text-xs font-semibold tracking-wide text-[#0f766e] uppercase">
            Game Theory Payoff Analyzer
          </div>
          <h3 className="mt-0.5 text-base font-bold text-[#0b1f33]">
            2x2 Strategic Nash Equilibrium Explorer
          </h3>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {GAME_PRESETS.map((g, idx) => (
            <Button
              key={g.label}
              onClick={() => setGameIndex(idx)}
              className={`min-h-8 rounded-lg px-3 py-1 text-xs font-semibold cursor-pointer ${
                idx === gameIndex ? 'aero-btn-primary' : 'aero-btn-glass'
              }`}
            >
              {g.label}
            </Button>
          ))}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-center text-xs">
            <thead>
              <tr>
                <th className="p-2 text-left text-[#2d4a66]">Row \ Col</th>
                {activeGame.cols.map((col) => (
                  <th key={col} className="p-2 font-bold text-[#0369a1]">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {activeGame.rows.map((rowName, r) => (
                <tr key={rowName}>
                  <td className="p-2 text-left font-bold text-[#0b1f33]">{rowName}</td>
                  {[0, 1].map((c) => {
                    const isNash = gameSolution.pureNash.some(([nr, nc]) => nr === r && nc === c);
                    const [u, v] = activeGame.matrix[r][c];
                    return (
                      <td
                        key={c}
                        className={`rounded-xl border p-3 font-mono text-sm font-bold ${
                          isNash
                            ? 'border-teal-600 bg-teal-50 text-[#0f766e]'
                            : 'border-sky-900/12 bg-white text-[#0b1f33]'
                        }`}
                      >
                        ({u}, {v})
                        {isNash && (
                          <div className="mt-0.5 font-sans text-[10px] font-bold uppercase text-[#0f766e]">
                            Nash Equilibrium
                          </div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="rounded-xl border border-sky-900/12 bg-sky-50/85 p-3.5 text-xs text-[#0b1f33]">
          {gameSolution.pureNash.length > 0 ? (
            <div>
              <strong>Pure Nash Equilibria: </strong>
              {gameSolution.pureNash
                .map(([r, c]) => `(${activeGame.rows[r]}, ${activeGame.cols[c]})`)
                .join(', ')}
            </div>
          ) : (
            <div>No pure-strategy Nash equilibrium exists.</div>
          )}
          {gameSolution.mixedNash && (
            <div className="mt-1 text-[#0f766e] font-semibold">
              Mixed Equilibrium: Row plays {activeGame.rows[0]} with p ={' '}
              {(gameSolution.mixedNash.pRow0 * 100).toFixed(0)}%, Col plays {activeGame.cols[0]}{' '}
              with q = {(gameSolution.mixedNash.qCol0 * 100).toFixed(0)}%.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function VisualLabs({ initialLab = 'calculus' }: VisualLabsProps) {
  const [activeLab, setActiveLab] = useState<VisualLabId>(initialLab);

  return (
    <section className="aero-pane space-y-5 rounded-2xl p-5 sm:p-6">
      <div>
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-[#0369a1] uppercase">
          <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
          Interactive Visual Intuition
        </div>
        <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#0b1f33]">
          Visual Math Labs
        </h2>
        <p className="mt-1 text-sm text-[#2d4a66]">
          Manipulate tangents, integrals, unit circle angles, 2x2 matrices, Normal curves, and
          strategic payoff matrices in real time.
        </p>
      </div>

      <Tabs
        value={activeLab}
        onValueChange={(val) => {
          if (val) setActiveLab(val as VisualLabId);
        }}
      >
        <TabsList
          aria-label="Visual math sandboxes"
          className="flex flex-wrap gap-1.5 rounded-xl border border-sky-900/12 bg-sky-50/70 p-1"
        >
          <TabsTab
            value="calculus"
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold text-[#2d4a66] cursor-pointer data-selected:bg-[#0284c7] data-selected:text-white"
          >
            <Activity className="h-3.5 w-3.5" aria-hidden="true" />
            Calculus Plotter
          </TabsTab>
          <TabsTab
            value="unit-circle"
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold text-[#2d4a66] cursor-pointer data-selected:bg-[#0284c7] data-selected:text-white"
          >
            <Compass className="h-3.5 w-3.5" aria-hidden="true" />
            Unit Circle & Trig
          </TabsTab>
          <TabsTab
            value="matrix"
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold text-[#2d4a66] cursor-pointer data-selected:bg-[#0284c7] data-selected:text-white"
          >
            <Grid3X3 className="h-3.5 w-3.5" aria-hidden="true" />
            2x2 Matrix Space
          </TabsTab>
          <TabsTab
            value="probability"
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold text-[#2d4a66] cursor-pointer data-selected:bg-[#0284c7] data-selected:text-white"
          >
            <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
            Probability & Game Theory
          </TabsTab>
        </TabsList>

        <TabsPanel value="calculus" className="mt-5">
          <CalculusPlotterLab />
        </TabsPanel>
        <TabsPanel value="unit-circle" className="mt-5">
          <UnitCircleLab />
        </TabsPanel>
        <TabsPanel value="matrix" className="mt-5">
          <MatrixTransformLab />
        </TabsPanel>
        <TabsPanel value="probability" className="mt-5">
          <ProbabilityAndGameLab />
        </TabsPanel>
      </Tabs>
    </section>
  );
}
