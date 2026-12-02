import { useMemo, useState, type FormEvent } from 'react';
import { Button } from '@ui-sdk/react/button';
import { Input } from '@ui-sdk/react/input';
import { Calculator, Delete, History, Sparkles, Trash2 } from 'lucide-react';
import {
  evaluateCalculatorInput,
  type AngleMode,
} from '../lib/calculator';
import { MathBlock } from './MathBlock';

interface HistoryItem {
  id: string;
  expression: string;
  decimal: string;
  fraction: string | null;
}

const KEYPAD_BUTTONS = [
  'sin(', 'cos(', 'tan(', 'sqrt(', '(', ')',
  '7', '8', '9', '/', 'ln(', 'log(',
  '4', '5', '6', '*', 'pi', 'e',
  '1', '2', '3', '-', '^', 'abs(',
  '0', '.', 'ans', '+', 'x', 'a',
];

const FORMULA_TEMPLATES: Array<{ label: string; expr: string; note: string }> = [
  { label: 'Difference of Squares', expr: '50^2 - 3^2', note: '47 x 53' },
  { label: 'Pythagorean Hypotenuse', expr: 'sqrt(5^2 + 12^2)', note: '5-12-13' },
  { label: 'Unit Circle sin(pi/3)', expr: 'sin(pi / 3)', note: 'sqrt(3)/2' },
  { label: 'Compound Growth', expr: '1000 * (1 + 0.08)^9', note: 'Rule of 72 check' },
  { label: '2x2 Determinant', expr: '5 * 4 - 2 * 3', note: 'ad - bc' },
  { label: 'Exact Fraction Sum', expr: '1/3 + 1/6 + 1/4', note: '3/4' },
];

export function CalculatorSuite() {
  const [expression, setExpression] = useState('1/3 + 1/6 + 1/4');
  const [angleMode, setAngleMode] = useState<AngleMode>('rad');
  const [variables, setVariables] = useState<Record<string, number>>({
    ans: 0,
    x: 4,
    a: 2,
    b: 5,
  });
  const [history, setHistory] = useState<HistoryItem[]>([]);

  const liveResult = useMemo(
    () => evaluateCalculatorInput(expression, { angleMode, variables }),
    [expression, angleMode, variables],
  );

  function appendToken(token: string) {
    setExpression((prev) => `${prev}${token}`);
  }

  function handleEvaluate(event: FormEvent) {
    event.preventDefault();
    if (!liveResult.ok) return;
    setVariables((prev) => ({ ...prev, ans: liveResult.value }));
    setHistory((prev) => [
      {
        id: `${Date.now()}-${prev.length}`,
        expression: expression.trim(),
        decimal: liveResult.formattedDecimal,
        fraction: liveResult.exactFraction,
      },
      ...prev.slice(0, 14),
    ]);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1.35fr_0.9fr] lg:items-start">
      <section className="aero-pane min-w-0 space-y-5 rounded-2xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sky-900/10 pb-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-[#0369a1] uppercase">
              <Calculator className="h-3.5 w-3.5" aria-hidden="true" />
              Scientific & Exact-Fraction Engine
            </div>
            <h2 className="mt-1 text-xl font-bold text-[#0b1f33]">
              Interactive Calculation Scratchpad
            </h2>
          </div>

          <div className="flex items-center gap-1.5">
            <Button
              onClick={() => setAngleMode('rad')}
              className={`min-h-9 rounded-lg px-3 py-1 text-xs font-bold cursor-pointer ${
                angleMode === 'rad' ? 'aero-btn-primary' : 'aero-btn-glass'
              }`}
            >
              RAD
            </Button>
            <Button
              onClick={() => setAngleMode('deg')}
              className={`min-h-9 rounded-lg px-3 py-1 text-xs font-bold cursor-pointer ${
                angleMode === 'deg' ? 'aero-btn-primary' : 'aero-btn-glass'
              }`}
            >
              DEG
            </Button>
          </div>
        </div>

        <div className="rounded-2xl border border-sky-900/15 bg-gradient-to-br from-sky-50/90 via-white to-teal-50/70 p-4">
          <div className="min-h-10 overflow-x-auto text-right">
            {liveResult.previewLatex ? (
              <MathBlock
                expression={liveResult.previewLatex}
                display
                className="text-base text-[#2d4a66]"
              />
            ) : (
              <span className="text-xs text-[#5c7894]">Live KaTeX preview</span>
            )}
          </div>

          <div className="mt-2 flex flex-wrap items-baseline justify-between gap-3 border-t border-sky-900/10 pt-3">
            {liveResult.ok ? (
              <>
                <div className="text-xs font-semibold text-[#0f766e]">
                  {liveResult.exactFraction && liveResult.exactFraction !== liveResult.formattedDecimal ? (
                    <span>
                      Exact fraction: <strong className="font-mono text-sm">{liveResult.exactFraction}</strong>
                    </span>
                  ) : (
                    <span>Exact value</span>
                  )}
                </div>
                <div
                  data-testid="calculator-output"
                  className="font-mono text-2xl font-bold text-[#0b1f33]"
                >
                  = {liveResult.formattedDecimal}
                </div>
              </>
            ) : (
              <div className="w-full text-right text-xs font-semibold text-rose-700">
                {liveResult.error}
              </div>
            )}
          </div>
        </div>

        <form onSubmit={handleEvaluate} className="flex flex-wrap gap-2">
          <Input
            aria-label="Calculator expression"
            value={expression}
            onValueChange={setExpression}
            placeholder="Type e.g. sqrt(64) + 3/4 or sin(pi/6)"
            autoComplete="off"
            className="min-h-11 flex-1 min-w-48 rounded-xl border border-sky-900/20 bg-white px-4 py-2 font-mono text-sm font-semibold text-[#0b1f33] focus:border-[#0284c7] focus:outline-none"
          />
          <Button
            type="submit"
            className="aero-btn-primary min-h-11 rounded-xl px-5 py-2 text-sm font-semibold cursor-pointer"
          >
            Evaluate & Store
          </Button>
          <Button
            type="button"
            aria-label="Backspace"
            onClick={() => setExpression((prev) => prev.slice(0, -1))}
            className="aero-btn-glass inline-flex min-h-11 items-center justify-center rounded-xl px-3.5 py-2 cursor-pointer"
          >
            <Delete className="h-4 w-4 text-[#0b1f33]" aria-hidden="true" />
          </Button>
          <Button
            type="button"
            onClick={() => setExpression('')}
            className="aero-btn-glass min-h-11 rounded-xl px-3.5 py-2 text-xs font-bold cursor-pointer"
          >
            AC
          </Button>
        </form>

        <div className="grid grid-cols-6 gap-2">
          {KEYPAD_BUTTONS.map((key) => (
            <Button
              key={key}
              type="button"
              onClick={() => appendToken(key)}
              className="aero-btn-glass min-h-11 rounded-xl px-2 py-2 font-mono text-xs font-bold text-[#0b1f33] sm:text-sm cursor-pointer"
            >
              {key}
            </Button>
          ))}
        </div>

        <div className="space-y-2 border-t border-sky-900/10 pt-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-[#0369a1] uppercase">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Quick Formula Templates
          </div>
          <div className="flex flex-wrap gap-2">
            {FORMULA_TEMPLATES.map((tpl) => (
              <Button
                key={tpl.label}
                type="button"
                onClick={() => setExpression(tpl.expr)}
                className="aero-btn-glass rounded-xl px-3 py-1.5 text-xs font-semibold cursor-pointer"
              >
                {tpl.label}
              </Button>
            ))}
          </div>
        </div>
      </section>

      <aside className="space-y-5">
        <section className="aero-pane rounded-2xl p-5">
          <div className="text-xs font-semibold tracking-wide text-[#0369a1] uppercase">
            Variable Memory
          </div>
          <p className="mt-1 text-xs text-[#2d4a66]">
            Use <code className="font-mono font-bold">ans</code>,{' '}
            <code className="font-mono font-bold">x</code>,{' '}
            <code className="font-mono font-bold">a</code>, or{' '}
            <code className="font-mono font-bold">b</code> inside any expression.
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2.5">
            {(['ans', 'x', 'a', 'b'] as const).map((varName) => (
              <label
                key={varName}
                className="flex items-center justify-between gap-2 rounded-xl border border-sky-900/12 bg-white/90 px-3 py-2 text-xs font-semibold text-[#0b1f33]"
              >
                <span className="font-mono text-[#0369a1]">{varName} =</span>
                <input
                  type="number"
                  step="any"
                  aria-label={`Variable ${varName}`}
                  value={variables[varName]}
                  onChange={(e) => {
                    const num = Number(e.target.value);
                    if (Number.isFinite(num)) {
                      setVariables((prev) => ({ ...prev, [varName]: num }));
                    }
                  }}
                  className="w-20 rounded-md border border-sky-900/15 bg-sky-50/70 px-2 py-1 text-right font-mono text-xs text-[#0b1f33]"
                />
              </label>
            ))}
          </div>
        </section>

        <section className="aero-pane rounded-2xl p-5">
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-[#0369a1] uppercase">
              <History className="h-3.5 w-3.5" aria-hidden="true" />
              Calculation Tape
            </div>
            {history.length > 0 && (
              <Button
                type="button"
                onClick={() => setHistory([])}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#2d4a66] hover:text-rose-700 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Clear
              </Button>
            )}
          </div>

          {history.length === 0 ? (
            <p className="mt-3 text-xs text-[#2d4a66]">
              Press <strong>Evaluate & Store</strong> to save results into your scratchpad tape and
              update <code className="font-mono">ans</code>.
            </p>
          ) : (
            <div className="mt-3 space-y-2 max-h-72 overflow-y-auto">
              {history.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setExpression(item.expression)}
                  className="flex w-full items-center justify-between gap-2 rounded-xl border border-sky-900/10 bg-white/90 px-3 py-2 text-left text-xs hover:border-sky-500/40 cursor-pointer"
                >
                  <span className="truncate font-mono text-[#2d4a66]">{item.expression}</span>
                  <span className="shrink-0 font-mono font-bold text-[#0b1f33]">
                    = {item.decimal}
                    {item.fraction && item.fraction !== item.decimal ? ` (${item.fraction})` : ''}
                  </span>
                </button>
              ))}
            </div>
          )}
        </section>
      </aside>
    </div>
  );
}
