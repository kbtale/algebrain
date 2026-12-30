import { recordMistake } from '../lib/journal';
import { useState } from 'react';
import { Button } from '@ui-sdk/react/button';
import { ArrowRight, Lightbulb, Orbit, RotateCcw } from 'lucide-react';
import { MathBlock } from './MathBlock';
import { Crystal } from './Crystal';
import { Range } from './Controls';

function cubeTasks(size: number, layers: number) {
  const area = size ** 2;
  const title = [
    'How big is a unit cube?',
    'What happens when you double a cube?',
    'What happens when you triple a cube?',
  ][size - 1];
  return [
    {
      title: 'Start with one edge',
      prompt: 'How many unit lengths span one edge?',
      formula: 'L = s',
      answer: size,
      options: [1, 2, 3],
      hint: 'Count along just one direction.',
      reason: 'Each edge has the same length as the scale factor.',
    },
    {
      title,
      prompt: 'How many unit cubes fit inside?',
      formula: 'V = s^3',
      answer: size ** 3,
      options: [
        [1, 2, 3],
        [4, 8, 16],
        [9, 18, 27],
      ][size - 1],
      hint: 'Count one layer, then multiply by the number of layers.',
      reason: area + ' per layer × ' + size + ' layers = ' + size ** 3 + ' unit cubes.',
    },
    {
      title: 'Look inside a slice',
      prompt: 'How many blue cubes remain in the stack?',
      formula: 'V = s^2 h',
      answer: area * layers,
      options: [area, 2 * area, 3 * area],
      hint: 'Each layer has ' + area + ' cubes. Count only the layers that remain.',
      reason: area + ' cubes in each of ' + layers + ' layers.',
    },
    {
      title: 'Unfold the surface',
      prompt: 'What is the total surface area in square units?',
      formula: 'A = 6s^2',
      answer: 6 * area,
      options: [area, 4 * area, 6 * area],
      hint: 'A cube has six identical square faces.',
      reason: 'Six faces × ' + area + ' square units = ' + 6 * area + '.',
    },
    {
      title: 'Scale up once more',
      prompt: 'If you double the current edge length, what is the new volume?',
      formula: 'V = (2s)^3',
      answer: 8 * size ** 3,
      options: [2 * size ** 3, 4 * size ** 3, 8 * size ** 3],
      hint: 'The length, width and height all double.',
      reason: 'Doubling three dimensions multiplies volume by eight.',
    },
  ];
}

interface CubeProps {
  onFinish: () => void;
  onRecord: (outcome: 'success' | 'needs-review') => void;
}

export function CubeLesson({ onFinish, onRecord }: CubeProps) {
  const [size, setSize] = useState(2);
  const [step, setStep] = useState(2);
  const [layers, setLayers] = useState(1);
  const [[yaw, pitch], setAngle] = useState([45, 31]);
  const [choice, setChoice] = useState<number>();
  const [message, setMessage] = useState('');
  const [hint, setHint] = useState(false);
  const [complete, setComplete] = useState(false);
  const [credited, setCredited] = useState<number[]>([]);
  const [missed, setMissed] = useState(false);
  const [flat, setFlat] = useState(true);
  const task = cubeTasks(size, layers)[step - 1];
  function clear() {
    setChoice(undefined);
    setComplete(false);
    setMessage('');
    setMissed(false);
    setHint(false);
  }
  function jump(n: number) {
    clear();
    setStep(n);
    setFlat(true);
    if (n === 3) {
      setSize(3);
      setLayers(1);
    }
  }
  function check() {
    if (complete) {
      if (step === 5) onFinish();
      else jump(step + 1);
    } else if (choice === undefined) setMessage('Choose an answer first.');
    else if (choice === task.answer) {
      setComplete(true);
      setMessage('Correct! ' + task.reason);
      if (!credited.includes(step)) {
        onRecord('success');
        setCredited([...credited, step]);
      }
    } else {
      const tip =
        step === 2 && choice === size ** 2
          ? 'That counts one face. How many layers are behind it?'
          : task.hint;
      recordMistake({
        topic: 'Scaling a cube',
        sectionId: 'geo-1-2',
        question: task.prompt + ' Edge length ' + size + (step === 3 ? ', layers ' + layers : ''),
        submitted: String(choice),
        expected: String(task.answer),
        guidance: tip,
      });
      setMessage(tip);
      if (!missed && !credited.includes(step)) onRecord('needs-review');
      setMissed(true);
    }
  }
  const net = step === 4 && flat;
  return (
    <div className="cube-lesson">
      <div className="cube-main" key={step}>
        <div className="cube-copy">
          <h1>{task.title}</h1>
          <p className="muted">
            {step === 3
              ? 'Move the slider to slice the 3 × 3 × 3 cube.'
              : 'Drag the slider to change the side length.'}
          </p>
          <Range
            label={step === 3 ? 'Layers' : 'Scale factor'}
            min={1}
            max={3}
            value={step === 3 ? layers : size}
            ticks
            onChange={(v) => {
              if (v === (step === 3 ? layers : size)) return;
              clear();
              if (step === 3) setLayers(v);
              else setSize(v);
            }}
          />
        </div>
        <div className="model">
          <Crystal
            size={size}
            yaw={yaw}
            pitch={pitch}
            rotate={(x, y) => setAngle([x, y])}
            slice={step === 3 ? layers : undefined}
            unfold={net}
          />
          <div className="model-tools row">
            {step === 4 && (
              <Button className="secondary" onClick={() => setFlat(!flat)}>
                {flat ? 'Fold' : 'Unfold'}
              </Button>
            )}
            {!net && (
              <>
                <Button
                  className="icon"
                  title="Reset view"
                  aria-label="Reset view"
                  onClick={() => setAngle([45, 31])}
                >
                  <RotateCcw />
                </Button>
                <Button
                  className="icon"
                  title="Rotate cube"
                  aria-label="Rotate cube"
                  onClick={() => setAngle([yaw + 25, pitch])}
                >
                  <Orbit />
                </Button>
              </>
            )}
          </div>
        </div>
        <div className="cube-question">
          <MathBlock expression={task.formula} className="identity" />
          <p>{task.prompt}</p>
          <div className="answers">
            {task.options.map((n) => (
              <Button
                key={n}
                disabled={complete}
                aria-pressed={choice === n}
                onClick={() => {
                  setChoice(n);
                  setMessage('');
                }}
              >
                {n}
              </Button>
            ))}
          </div>
          <Button className="text-action" aria-expanded={hint} onClick={() => setHint(!hint)}>
            <Lightbulb />
            {hint ? 'Hide hint' : 'Show hint'}
          </Button>
          <div role="status" className={complete ? 'aero-emerald' : 'muted'}>
            {message || (hint ? task.hint : '')}
          </div>
        </div>
      </div>
      <footer className="lesson-footer row split">
        <div className="progress-steps row">
          <span>{step} of 5</span>
          {[1, 2, 3, 4, 5].map((n) => (
            <Button
              key={n}
              aria-label={'Go to step ' + n}
              aria-current={n === step ? 'step' : undefined}
              data-filled={n <= step}
              onClick={() => jump(n)}
            />
          ))}
        </div>
        <Button className="primary" onClick={check}>
          {complete ? (step === 5 ? 'Review lesson' : 'Next step') : 'Check answer'}
          <ArrowRight />
        </Button>
      </footer>
    </div>
  );
}
