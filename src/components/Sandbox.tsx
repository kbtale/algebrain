import { useRef, useState } from 'react';
import { z } from 'zod';
import { Button } from '@ui-sdk/react/button';
import { Input } from '@ui-sdk/react/input';
import { Move, Plus, X } from 'lucide-react';
import { evaluateMathExpression } from '../lib/mathEval';
import { Plot, seq, show } from './Plot';
import { MathBlock } from './MathBlock';

const card = z.object({
  id: z.number(),
  kind: z.enum(['Graph', 'Note', 'Equation', 'Calculation']),
  text: z.string().max(1000),
  left: z.number().min(0).max(100000),
  top: z.number().min(0).max(100000),
});
type Card = z.infer<typeof card>;
const key = 'algebrain:canvas:v1';
const examples = { Graph: 'x^2 - 2', Equation: 'y=x^2-2', Calculation: 'sqrt(2)', Note: '' };
function loadBoard(): Card[] {
  try {
    const data = localStorage.getItem(key);
    if (data) return z.array(card).parse(JSON.parse(data));
  } catch {
    return [];
  }
  return [{ id: 1, kind: 'Graph', text: examples.Graph, left: 12, top: 12 }];
}

function Output({ kind, text }: Pick<Card, 'kind' | 'text'>) {
  if (kind === 'Note' || !text) return null;
  if (kind === 'Equation') return <MathBlock expression={text} display />;
  if (kind === 'Calculation') {
    let result;
    try {
      result = show(evaluateMathExpression(text));
    } catch {
      return <p role="status">Enter an expression such as sqrt(2) or 6/7.</p>;
    }
    return <output className="lab-equation">= {result}</output>;
  }
  const graph = (x: number) => {
    try {
      return evaluateMathExpression(text, { x });
    } catch {
      return NaN;
    }
  };
  if (!seq(41).some((i) => Number.isFinite(graph(i * 0.4 - 8))))
    return <p role="status">No values found here. Use x, for example sin(x).</p>;
  return <Plot label={'Graph of ' + text} curves={[graph]} />;
}

export function Sandbox() {
  const [items, setItems] = useState(loadBoard);
  const [warning, setWarning] = useState(false);
  const drag = useRef<number[] | null>(null);
  const region = useRef<HTMLDivElement>(null);
  function save(next: Card[]) {
    setItems(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
      setWarning(false);
    } catch {
      setWarning(true);
    }
  }
  function update(item: Card) {
    save(items.map((i) => (i.id === item.id ? item : i)));
  }
  function add(kind: Card['kind']) {
    const id = 1 + Math.max(0, ...items.map((i) => i.id));
    const cols = Math.max(1, Math.floor((region.current?.clientWidth ?? 330) / 338));
    const left = 12 + (items.length % cols) * 338;
    const top = Math.max(
      12,
      ...items
        .filter((i) => Math.abs(i.left - left) < 328)
        .map((i) => i.top + (i.kind === 'Graph' ? 365 : 242)),
    );
    save([...items, { id, kind, text: examples[kind], left, top }]);
    requestAnimationFrame(() => region.current?.scrollTo?.(left - 12, top - 12));
  }
  function move(item: Card, left: number, top: number) {
    const bound = (n: number) => Math.max(0, Math.min(100000, n));
    update({ ...item, left: bound(left), top: bound(top) });
  }
  return (
    <section className="stack">
      <div className="row split">
        <h2 className="text-xl font-bold">Mathematical sandbox</h2>
        <div className="row">
          {card.shape.kind.options.map((kind) => (
            <Button className="secondary" key={kind} onClick={() => add(kind)}>
              <Plus size={17} />
              {kind}
            </Button>
          ))}
        </div>
      </div>
      <p className="muted" role="status">
        {warning
          ? 'Local storage is unavailable. Changes are temporary.'
          : 'Drag a handle or use its arrow keys to move an item. This board saves on this device.'}
      </p>
      <div ref={region} className="sandbox" aria-label="Canvas" tabIndex={0}>
        {!items.length && (
          <p className="p-5">Add a graph, equation, calculation or note to begin.</p>
        )}
        {items.map((item, i) => (
          <article key={item.id} className="board-card" style={{ left: item.left, top: item.top }}>
            <header className="row split">
              <button
                className="row handle"
                aria-label={'Move ' + item.kind + ' ' + (i + 1)}
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId);
                  drag.current = [e.clientX - item.left, e.clientY - item.top];
                }}
                onPointerMove={(e) => {
                  const d = drag.current;
                  if (d) move(item, e.clientX - d[0], e.clientY - d[1]);
                }}
                onLostPointerCapture={() => {
                  drag.current = null;
                }}
                onKeyDown={(e) => {
                  if (!e.key.startsWith('Arrow')) return;
                  e.preventDefault();
                  move(
                    item,
                    item.left + (e.key === 'ArrowLeft' ? -16 : e.key === 'ArrowRight' ? 16 : 0),
                    item.top + (e.key === 'ArrowUp' ? -16 : e.key === 'ArrowDown' ? 16 : 0),
                  );
                }}
              >
                <Move size={18} />
                {item.kind}
              </button>
              <Button
                className="icon"
                aria-label={'Remove ' + item.kind + ' ' + (i + 1)}
                onClick={() => save(items.filter((v) => v.id !== item.id))}
              >
                <X size={16} />
              </Button>
            </header>
            {item.kind === 'Note' ? (
              <textarea
                maxLength={1000}
                className="field"
                aria-label={'Note ' + (i + 1)}
                rows={4}
                value={item.text}
                onChange={(e) => update({ ...item, text: e.target.value })}
                placeholder="Write an observation…"
              />
            ) : (
              <Input
                maxLength={160}
                className="field"
                aria-label={item.kind + ' ' + (i + 1)}
                value={item.text}
                onValueChange={(text) => update({ ...item, text })}
                placeholder={item.kind === 'Equation' ? 'Enter LaTeX…' : examples[item.kind]}
              />
            )}
            <Output kind={item.kind} text={item.text} />
          </article>
        ))}
      </div>
    </section>
  );
}
