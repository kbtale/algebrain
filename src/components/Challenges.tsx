import { useState } from 'react';
import { Button } from '@ui-sdk/react/button';
import { Input } from '@ui-sdk/react/input';
import { recordMistake } from '../lib/journal';
import { areAnswersEquivalent } from '../lib/mathEval';
import { Choice } from './Controls';
import { MathBlock } from './MathBlock';

const challenges = {
  Architecture: [
    'A glass roof spans 12 m. Its ridge rises 8 m above the midpoint. How long is one sloping beam in meters?',
    'c^2=a^2+b^2',
    'Halve the span. The right triangle has legs 6 and 8.',
    '10',
  ],
  Physics: [
    'A ball leaves the ground at 20 m/s. Using gravity of 10 m/s², how many seconds until it lands?',
    'h(t)=20t-5t^2',
    'Factor out t and look for the positive root.',
    '4',
  ],
  Economics: [
    'A studio spends $360 on equipment. Each item costs $6 to make and sells for $15. How many items cover the cost exactly?',
    'P(q)=(15-6)q-360',
    'Set profit to zero. Each unit contributes $9.',
    '40',
  ],
  Engineering: [
    'A sensor outputs 1 V at 10°C and 4 V at 40°C. Assuming a linear response, what voltage do you expect at 25°C?',
    'V=mt+b',
    '25 is halfway between the two temperatures. Average the voltages.',
    '2.5',
  ],
};

export function Challenges() {
  const [name, setName] = useState<keyof typeof challenges>('Architecture');
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState('');
  const [solved, setSolved] = useState<string[]>([]);
  const [task, formula, hint, expected] = challenges[name];
  return (
    <section className="stack">
      <Choice
        label="Context"
        items={Object.keys(challenges) as (keyof typeof challenges)[]}
        value={name}
        onChange={(n) => {
          setName(n);
          setAnswer('');
          setFeedback('');
        }}
      />
      <strong>Applied challenges · {solved.length} of 4 solved</strong>
      <h2 className="max-w-3xl text-2xl font-semibold">{task}</h2>
      <MathBlock className="lab-equation" expression={formula} display />
      <form
        className="row"
        onSubmit={(e) => {
          e.preventDefault();
          const ok = areAnswersEquivalent(answer, expected);
          if (!ok)
            recordMistake({
              topic: name,
              question: task,
              formula,
              submitted: answer,
              expected,
              guidance: hint,
            });
          else if (!solved.includes(name)) setSolved([...solved, name]);
          setFeedback(ok ? 'Correct! ' + hint : 'Try again. ' + hint);
        }}
      >
        <Input
          aria-label="Answer"
          required
          className="field max-w-xs"
          value={answer}
          onValueChange={(v) => {
            setAnswer(v);
            setFeedback('');
          }}
          placeholder="Enter a number…"
        />
        <Button type="submit" className="primary">
          Check answer
        </Button>
        <Button className="text-action" onClick={() => setFeedback(hint)}>
          Show hint
        </Button>
      </form>
      <p role="status">{feedback}</p>
    </section>
  );
}
