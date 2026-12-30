import { useState } from 'react';
import { Button } from '@ui-sdk/react/button';
import { Choice } from './Controls';
import { MathBlock } from './MathBlock';

const proofs = {
  'Pythagorean theorem': {
    prompt:
      'Four right triangles with legs a, b and hypotenuse c surround a central square. Prove the area identity.',
    steps: [
      ['(a+b)^2', 'Write the area of the outer square.'],
      ['(a+b)^2=4(ab/2)+c^2', 'Add the four triangles and the central square.'],
      ['a^2+2ab+b^2=2ab+c^2', 'Expand the binomial and combine terms.'],
      ['a^2+b^2=c^2', 'Subtract twice the product of the legs.'],
    ],
  },
  'Odd numbers': {
    prompt: 'Show that the sum of two odd integers is even.',
    steps: [
      ['m=2a+1, \\quad n=2b+1', 'Represent the odd integers using integers a and b.'],
      ['m+n=(2a+1)+(2b+1)', 'Substitute both expressions.'],
      ['m+n=2(a+b+1)', 'Factor out the common two.'],
      ['m+n\\in 2\\mathbb{Z}', 'The quantity inside parentheses is an integer.'],
    ],
  },
  'Difference of squares': {
    prompt: 'Factor the difference of two squares by grouping.',
    steps: [
      ['a^2-b^2', 'Start with the original difference.'],
      ['a^2+ab-ab-b^2', 'Insert two opposite terms.'],
      ['a(a+b)-b(a+b)', 'Factor each pair separately.'],
      ['(a-b)(a+b)', 'Extract the common binomial.'],
    ],
  },
};

export function ProofBuilder() {
  const [name, setName] = useState<keyof typeof proofs>('Pythagorean theorem');
  const [done, setDone] = useState(0);
  const [picked, setPicked] = useState<number>();
  const [error, setError] = useState('');
  const { steps, prompt } = proofs[name];
  function restart() {
    setDone(0);
    setPicked(undefined);
    setError('');
  }
  return (
    <div className="stack">
      <Choice
        items={Object.keys(proofs) as (keyof typeof proofs)[]}
        value={name}
        label="Theorem"
        onChange={(n) => {
          setName(n);
          restart();
        }}
      />
      <h2 className="font-bold text-xl">{prompt}</h2>
      <div className="pair">
        <section className="stack">
          <div className="row split">
            <strong>
              Your proof · {done} of {steps.length}
            </strong>
            <Button className="text-action" onClick={restart}>
              Start over
            </Button>
          </div>
          {steps.slice(0, done).map(([expr, reason]) => (
            <div key={expr} className="division">
              <MathBlock expression={expr} display />
              <p className="muted">{reason}</p>
            </div>
          ))}
          {done === steps.length && (
            <strong role="status" className="aero-emerald">
              Proof complete. Every step is justified.
            </strong>
          )}
        </section>
        {done < steps.length && (
          <section className="stack">
            <strong>
              {picked === undefined ? 'Choose the next statement' : 'Justify the statement'}
            </strong>
            {picked === undefined ? (
              [2, 0, 3, 1]
                .filter((i) => i >= done)
                .map((i) => (
                  <Button
                    key={i}
                    className="secondary"
                    onClick={() => {
                      setPicked(i);
                      setError('');
                    }}
                  >
                    <MathBlock expression={steps[i][0]} />
                  </Button>
                ))
            ) : (
              <>
                <MathBlock expression={steps[picked][0]} display />
                {[1, 3, 0, 2].map((i) => (
                  <Button
                    key={i}
                    className="secondary"
                    onClick={() => {
                      if (picked !== done)
                        setError('That statement skips a step. Choose an earlier statement.');
                      else if (i !== done) setError('Check which operation gives this statement.');
                      else {
                        setDone(done + 1);
                        setPicked(undefined);
                        setError('');
                      }
                    }}
                  >
                    {steps[i][1]}
                  </Button>
                ))}
                <Button
                  className="text-action"
                  onClick={() => {
                    setPicked(undefined);
                    setError('');
                  }}
                >
                  Change statement
                </Button>
              </>
            )}
            <p role="status" className="aero-rose-text">
              {error}
            </p>
          </section>
        )}
      </div>
    </div>
  );
}
