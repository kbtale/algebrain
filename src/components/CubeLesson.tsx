import { useState } from 'react';
import { ArrowRight, Lightbulb, Orbit, RotateCcw } from 'lucide-react';
import { recordMistake } from '../lib/journal';
import { Range } from './Controls';
import { Crystal } from './Crystal';
import { MathBlock } from './MathBlock';
import { ActionButton } from './ui/ActionButton';
import { Surface } from './ui/Surface';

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
      reason: `${area} per layer × ${size} layers = ${size ** 3} unit cubes.`,
    },
    {
      title: 'Look inside a slice',
      prompt: 'How many blue cubes remain in the stack?',
      formula: 'V = s^2 h',
      answer: area * layers,
      options: [area, 2 * area, 3 * area],
      hint: `Each layer has ${area} cubes. Count only the layers that remain.`,
      reason: `${area} cubes in each of ${layers} layers.`,
    },
    {
      title: 'Unfold the surface',
      prompt: 'What is the total surface area in square units?',
      formula: 'A = 6s^2',
      answer: 6 * area,
      options: [area, 4 * area, 6 * area],
      hint: 'A cube has six identical square faces.',
      reason: `Six faces × ${area} square units = ${6 * area}.`,
    },
    {
      title: 'Scale up once more',
      prompt: 'If you double the current edge length, what is the new volume?',
      formula: 'V = (2s)^3',
      answer: 8 * size ** 3,
      options: [2 * size ** 3, 4 * size ** 3, 8 * size ** 3],
      hint: 'The length, width, and height all double.',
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
  const [step, setStep] = useState(1);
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

  function jump(nextStep: number) {
    clear();
    setStep(nextStep);
    setFlat(true);
    if (nextStep === 3) {
      setSize(3);
      setLayers(1);
    }
  }

  function check() {
    if (complete) {
      if (step === 5) onFinish();
      else jump(step + 1);
      return;
    }
    if (choice === undefined) {
      setMessage('Choose an answer first.');
      return;
    }
    if (choice === task.answer) {
      setComplete(true);
      setMessage(`Correct. ${task.reason}`);
      if (!credited.includes(step)) {
        onRecord('success');
        setCredited([...credited, step]);
      }
      return;
    }
    const tip =
      step === 2 && choice === size ** 2
        ? 'That counts one face. How many layers are behind it?'
        : task.hint;
    recordMistake({
      topic: 'Scaling a cube',
      sectionId: 'geo-1-2',
      question: `${task.prompt} Edge length ${size}${step === 3 ? `, layers ${layers}` : ''}`,
      submitted: String(choice),
      expected: String(task.answer),
      guidance: tip,
    });
    setMessage(tip);
    if (!missed && !credited.includes(step)) {
      onRecord('needs-review');
    }
    setMissed(true);
  }

  const net = step === 4 && flat;

  return (
    <div className="space-y-6">
      <div className="ds-cube-layout">
        <div className="space-y-5">
          <div className="space-y-2">
            <h2 className="text-2xl font-extrabold ds-ink">{task.title}</h2>
            <p className="text-sm ds-muted">
              {step === 3
                ? 'Move the slider to slice the 3 × 3 × 3 cube.'
                : 'Drag the slider to change the edge length.'}
            </p>
          </div>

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

          <div className="space-y-4 border-t ds-divider pt-5">
            <Surface variant="formula" className="py-3">
              <MathBlock expression={task.formula} display className="text-xl" />
            </Surface>

            <p className="text-sm font-semibold ds-ink">{task.prompt}</p>

            <div className="ds-cube-options">
              {task.options.map((n) => (
                <button
                  key={n}
                  type="button"
                  disabled={complete}
                  aria-pressed={choice === n}
                  onClick={() => {
                    setChoice(n);
                    setMessage('');
                  }}
                  className="ds-cube-option"
                >
                  {n}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <ActionButton variant="ghost" size="sm" aria-expanded={hint} onClick={() => setHint(!hint)}>
                <Lightbulb className="h-4 w-4" aria-hidden="true" />
                {hint ? 'Hide hint' : 'Show hint'}
              </ActionButton>
            </div>

            {(message || hint) && (
              <Surface
                variant={complete ? 'success' : missed ? 'warning' : 'tinted'}
                role="status"
                aria-live="polite"
                className="p-3.5 text-sm font-medium"
              >
                {message || task.hint}
              </Surface>
            )}
          </div>
        </div>

        <div className="ds-cube-stage">
          <Crystal
            size={size}
            yaw={yaw}
            pitch={pitch}
            rotate={(x, y) => setAngle([x, y])}
            slice={step === 3 ? layers : undefined}
            unfold={net}
          />
          <div className="ds-cube-tools">
            {step === 4 && (
              <ActionButton variant="secondary" size="sm" onClick={() => setFlat(!flat)}>
                {flat ? 'Fold' : 'Unfold'}
              </ActionButton>
            )}
            {!net && (
              <>
                <ActionButton
                  variant="secondary"
                  size="sm"
                  aria-label="Reset view"
                  onClick={() => setAngle([45, 31])}
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                </ActionButton>
                <ActionButton
                  variant="secondary"
                  size="sm"
                  aria-label="Rotate cube"
                  onClick={() => setAngle([yaw + 25, pitch])}
                >
                  <Orbit className="h-4 w-4" aria-hidden="true" />
                </ActionButton>
              </>
            )}
          </div>
        </div>
      </div>

      <footer className="flex flex-wrap items-center justify-between gap-4 border-t ds-divider pt-5">
        <div className="flex items-center gap-2">
          <span className="mr-2 text-xs font-bold ds-muted tabular-nums">Step {step} of 5</span>
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              aria-label={`Go to step ${n}`}
              aria-current={n === step ? 'step' : undefined}
              onClick={() => jump(n)}
              className={`h-2.5 w-8 rounded-full transition-colors ${
                n <= step ? 'bg-[#0058d6]' : 'bg-[var(--ds-track-bg)]'
              }`}
            />
          ))}
        </div>

        <ActionButton variant="primary" onClick={check}>
          {complete ? (step === 5 ? 'Read lesson' : 'Next step') : 'Check answer'}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </ActionButton>
      </footer>
    </div>
  );
}
