import { useState } from 'react';
import { Choice, Range } from './Controls';
import { MathBlock } from './MathBlock';
import { seq, show } from './Plot';
import { ActionButton } from './ui/ActionButton';
import { Surface } from './ui/Surface';

export function sampleCoins(n: number, p: number, repetitions: number, random = Math.random) {
  const counts = Array<number>(n + 1).fill(0);
  let coverage = 0;
  for (let i = 0; i < repetitions; i++) {
    let heads = 0;
    for (let j = 0; j < n; j++) if (random() < p) heads++;
    counts[heads]++;
    const z = 1.96;
    const rate = heads / n;
    const middle = (rate + (z * z) / (2 * n)) / (1 + (z * z) / n);
    const width =
      (z * Math.sqrt((rate * (1 - rate)) / n + (z * z) / (4 * n * n))) / (1 + (z * z) / n);
    if (Math.abs(middle - p) <= width) coverage++;
  }
  return { counts, coverage };
}

function Conditional() {
  const [share, setShare] = useState(40);
  const [a, setA] = useState(75);
  const [b, setB] = useState(20);
  const yes = share * a;
  const other = (100 - share) * b;
  const posterior = yes / (yes + other);

  return (
    <div className="ds-lab-grid">
      <div className="space-y-4">
        <Range label="Tickets from box A" value={share} min={1} max={99} unit="%" onChange={setShare} />
        <Range label="Gold in box A" value={a} min={1} max={100} unit="%" onChange={setA} />
        <Range label="Gold in box B" value={b} min={1} max={100} unit="%" onChange={setB} />
        <Surface variant="formula" className="py-3">
          <MathBlock display expression="P(A\mid G)=\frac{P(G\mid A)P(A)}{P(G)}" />
        </Surface>
        <p className="text-sm ds-ink tabular-nums">
          Given a gold ticket, the chance it came from A is{' '}
          <strong>{show(100 * posterior)}%</strong>.
        </p>
      </div>
      <div className="ds-lab-visual space-y-2">
        <svg
          className="ds-plot"
          viewBox="0 0 100 70"
          role="img"
          aria-label="Ticket probabilities by box. Gold area represents gold tickets."
        >
          <rect width={share} height="70" fill="#46baff" />
          <rect x={share} width={100 - share} height="70" fill="#2bd3c0" />
          <rect width={share} height={a * 0.7} fill="#ffd269" />
          <rect x={share} width={100 - share} height={b * 0.7} fill="#ed9e21" />
          <path d={`M${share} 0v70`} stroke="white" strokeWidth=".65" />
        </svg>
        <p className="text-xs ds-muted">Box A (left) vs Box B (right). Compare the gold areas.</p>
      </div>
    </div>
  );
}

export function Probability() {
  const [mode, setMode] = useState<'Sampling' | 'Conditional'>('Sampling');
  const [n, setN] = useState(20);
  const [percent, setPercent] = useState(50);
  const [run, setRun] = useState<ReturnType<typeof sampleCoins>>();
  const p = percent / 100;
  const theoretical = [Math.pow(1 - p, n)];
  for (let k = 1; k <= n; k++) {
    theoretical.push((((theoretical[k - 1] * (n - k + 1)) / k) * p) / (1 - p));
  }
  const counts = run?.counts ?? theoretical;
  const total = counts.reduce((sum, count) => sum + count, 0);
  const max = Math.max(...counts);
  const mean = counts.reduce((sum, c, i) => sum + i * c, 0) / total / n;

  return (
    <div className="space-y-6">
      <Choice
        label="Experiment"
        value={mode}
        items={['Sampling', 'Conditional']}
        onChange={setMode}
      />
      {mode === 'Conditional' ? (
        <Conditional />
      ) : (
        <div className="ds-lab-grid">
          <div className="space-y-4">
            <Range
              label="Coin flips per sample"
              value={n}
              min={1}
              max={100}
              onChange={(x) => {
                setRun(undefined);
                setN(x);
              }}
            />
            <Range
              label="Chance of heads"
              unit="%"
              value={percent}
              min={5}
              max={95}
              onChange={(x) => {
                setRun(undefined);
                setPercent(x);
              }}
            />
            <div className="flex flex-wrap gap-2">
              {[100, 10000].map((r) => (
                <ActionButton
                  key={r}
                  variant="primary"
                  size="sm"
                  onClick={() => setRun(sampleCoins(n, p, r))}
                >
                  Run {r.toLocaleString()} samples
                </ActionButton>
              ))}
            </div>
            <p className="text-sm ds-ink tabular-nums">
              Mean fraction of heads <strong>{show(mean)}</strong> · Standard error{' '}
              {show(Math.sqrt((p * (1 - p)) / n))}
            </p>
            {run && (
              <p role="status" className="text-sm ds-success tabular-nums">
                {show((100 * run.coverage) / total)}% of the 95% Wilson intervals contained the true
                probability.
              </p>
            )}
            <p className="text-sm ds-muted">
              Increase sample size to cluster outcomes tighter around the true probability.
            </p>
          </div>
          <div className="ds-lab-visual space-y-2">
            <h3 className="text-sm font-bold ds-ink">
              {run ? 'Simulated' : 'Theoretical'} distribution of the fraction of heads
            </h3>
            <svg
              className="ds-plot"
              viewBox="0 0 600 360"
              role="img"
              aria-label={`Distribution with mean ${show(mean)}`}
            >
              {counts.map((count, i) => (
                <rect
                  key={i}
                  fill={i === Math.round(n * p) ? '#eea118' : 'var(--ds-graph)'}
                  rx="2"
                  x={16 + (i * 568) / counts.length}
                  y={310 - (290 * count) / max}
                  width={(568 / counts.length) * 0.89}
                  height={(290 * count) / max}
                >
                  <title>
                    {i} heads · {show((100 * count) / total)}%
                  </title>
                </rect>
              ))}
              {seq(3).map((i) => (
                <text key={i} x={30 + 270 * i} y="340" textAnchor="middle" fill="var(--ds-ink)">
                  {i * 50}%
                </text>
              ))}
            </svg>
          </div>
        </div>
      )}
    </div>
  );
}
