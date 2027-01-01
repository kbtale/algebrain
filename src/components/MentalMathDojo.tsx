import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Input } from '@ui-sdk/react/input';
import { Tabs, TabsPanel } from '@ui-sdk/react/tabs';
import { CheckCircle2, Play, RefreshCw, XCircle } from 'lucide-react';
import { recordMistake } from '../lib/journal';
import { areAnswersEquivalent } from '../lib/mathEval';
import {
  MENTAL_TRICKS,
  MNEMONIC_CARDS,
  generateMentalDrill,
  type MentalDrill,
  type TrickCategory,
} from '../lib/mentalTricks';
import { MathBlock } from './MathBlock';
import { ActionButton } from './ui/ActionButton';
import { FilterChips } from './ui/FilterChips';
import { SegmentedTabs } from './ui/SegmentedControl';
import { Surface } from './ui/Surface';

const CATEGORY_OPTIONS: Array<{ value: 'All' | TrickCategory; label: string }> = [
  { value: 'All', label: 'All' },
  { value: 'Arithmetic Speed', label: 'Arithmetic' },
  { value: 'Algebraic Structure', label: 'Algebra' },
  { value: 'Higher Math', label: 'Higher math' },
];

const DOJO_TABS = [
  { value: 'studio', label: `Techniques (${MENTAL_TRICKS.length})` },
  { value: 'sprint', label: '60s sprint' },
  { value: 'mnemonics', label: `Mnemonics (${MNEMONIC_CARDS.length})` },
] as const;

interface MentalMathDojoProps {
  initialMode?: 'studio' | 'sprint' | 'mnemonics';
}

export function MentalMathDojo({ initialMode = 'studio' }: MentalMathDojoProps) {
  const [dojoMode, setDojoMode] = useState<'studio' | 'sprint' | 'mnemonics'>(initialMode);
  const [category, setCategory] = useState<'All' | TrickCategory>('All');
  const [selectedTrickId, setSelectedTrickId] = useState<string>(MENTAL_TRICKS[0].id);
  const [seedCounter, setSeedCounter] = useState(1);
  const [drill, setDrill] = useState<MentalDrill>(() =>
    generateMentalDrill(MENTAL_TRICKS[0].id, 101),
  );
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'incorrect'>('idle');
  const [showBreakdown, setShowBreakdown] = useState(false);
  const [studioStreak, setStudioStreak] = useState(0);

  const [records, setRecords] = useState<Record<string, number>>(() => {
    try {
      return JSON.parse(localStorage.getItem('algebrain:sprint') ?? '{}') ?? {};
    } catch {
      return {};
    }
  });
  const [raceTarget, setRaceTarget] = useState(0);
  const [adaptive, setAdaptive] = useState(true);
  const [single, setSingle] = useState(false);
  const responseStart = useRef(0);
  const [elapsed, setElapsed] = useState(0);
  const [sprintRunning, setSprintRunning] = useState(false);
  const [sprintFinished, setSprintFinished] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(60);
  const [sprintDrill, setSprintDrill] = useState<MentalDrill>(() =>
    generateMentalDrill(MENTAL_TRICKS[0].id, 303),
  );
  const [sprintInput, setSprintInput] = useState('');
  const [sprintStats, setSprintStats] = useState({
    correct: 0,
    attempts: 0,
    streak: 0,
    bestStreak: 0,
    lastBreakdown: null as { ok: boolean; answer: string; steps: string[] } | null,
  });

  const sprintInputRef = useRef<HTMLInputElement | null>(null);

  const filteredTricks =
    category === 'All' ? MENTAL_TRICKS : MENTAL_TRICKS.filter((t) => t.category === category);

  const activeTrick = MENTAL_TRICKS.find((t) => t.id === selectedTrickId) ?? MENTAL_TRICKS[0];

  const eventKey = (single ? activeTrick.id : category) + (adaptive ? '-adaptive' : '-mixed');
  const best = records[eventKey] ?? 0;

  useEffect(() => {
    if (!sprintRunning) return;
    if (typeof window !== 'undefined' && window.matchMedia?.('(pointer: fine)').matches) {
      sprintInputRef.current?.focus();
    }
    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setSprintRunning(false);
          setSprintFinished(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [sprintRunning]);

  function selectTrick(trickId: string) {
    setSelectedTrickId(trickId);
    const nextSeed = seedCounter + 1;
    setSeedCounter(nextSeed);
    setDrill(generateMentalDrill(trickId, nextSeed * 97 + 19));
    setAnswer('');
    setFeedback('idle');
    setShowBreakdown(false);
  }

  function nextStudioDrill() {
    const nextSeed = seedCounter + 1;
    setSeedCounter(nextSeed);
    setDrill(generateMentalDrill(activeTrick.id, nextSeed * 131 + 29));
    setAnswer('');
    setFeedback('idle');
    setShowBreakdown(false);
  }

  function handleStudioSubmit(event: FormEvent) {
    event.preventDefault();
    if (!answer.trim()) return;
    const ok = areAnswersEquivalent(answer, drill.expectedAnswer, 'numeric', drill.tolerance);
    if (ok) {
      if (feedback !== 'correct') {
        setStudioStreak((s) => s + 1);
      }
      setFeedback('correct');
      setShowBreakdown(true);
    } else {
      recordMistake({
        question: drill.promptText,
        topic: drill.trickName,
        formula: drill.promptLatex,
        submitted: answer,
        expected: drill.displayAnswer,
        guidance: drill.breakdown[0],
      });
      setFeedback('incorrect');
      setStudioStreak(0);
      setShowBreakdown(true);
    }
  }

  function nextSprintProblem(step: number, baseSeed: number) {
    const pool = filteredTricks.length > 0 ? filteredTricks : MENTAL_TRICKS;
    const trick = single ? activeTrick : pool[step % pool.length];
    return generateMentalDrill(trick.id, baseSeed + step * 73);
  }

  function startSprint(event: { timeStamp: number }) {
    const nextSeed = seedCounter + 1;
    setSeedCounter(nextSeed);
    setRaceTarget(best);
    setElapsed(0);
    responseStart.current = event.timeStamp;
    setSecondsLeft(60);
    setSprintFinished(false);
    setSprintRunning(true);
    setSprintInput('');
    setSprintStats({
      correct: 0,
      attempts: 0,
      streak: 0,
      bestStreak: 0,
      lastBreakdown: null,
    });
    setSprintDrill(nextSprintProblem(1, nextSeed * 199));
  }

  function handleSprintSubmit(event: FormEvent) {
    event.preventDefault();
    if (!sprintRunning || !sprintInput.trim()) return;
    const ok = areAnswersEquivalent(
      sprintInput,
      sprintDrill.expectedAnswer,
      'numeric',
      sprintDrill.tolerance,
    );
    const now = event.timeStamp;
    const duration = now - responseStart.current;
    setElapsed((t) => t + duration);
    responseStart.current = now;
    if (!ok) {
      recordMistake({
        topic: sprintDrill.trickName,
        question: sprintDrill.promptText,
        formula: sprintDrill.promptLatex,
        submitted: sprintInput,
        expected: sprintDrill.displayAnswer,
        guidance: sprintDrill.breakdown[0],
      });
    }
    const nextAttempts = sprintStats.attempts + 1;
    const nextCorrect = sprintStats.correct + (ok ? 1 : 0);
    const nextStreak = ok ? sprintStats.streak + 1 : 0;
    const nextBest = Math.max(sprintStats.bestStreak, nextStreak);
    setSprintStats({
      correct: nextCorrect,
      attempts: nextAttempts,
      streak: nextStreak,
      bestStreak: nextBest,
      lastBreakdown: {
        ok,
        answer: sprintDrill.displayAnswer,
        steps: sprintDrill.breakdown,
      },
    });
    setSprintInput('');
    if (nextCorrect > best) {
      const updated = { ...records, [eventKey]: nextCorrect };
      setRecords(updated);
      try {
        localStorage.setItem('algebrain:sprint', JSON.stringify(updated));
      } catch {
        setRecords(updated);
      }
    }
    setSprintDrill(
      adaptive && (!ok || duration > 8000)
        ? generateMentalDrill(sprintDrill.trickId, seedCounter * 251 + nextAttempts * 89)
        : nextSprintProblem(nextAttempts + 1, seedCounter * 199),
    );
  }

  return (
    <Tabs
      value={dojoMode}
      onValueChange={(val) => {
        if (val === 'studio' || val === 'sprint' || val === 'mnemonics') {
          setDojoMode(val);
        }
      }}
      className="space-y-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SegmentedTabs ariaLabel="Mental math modes" options={DOJO_TABS} />
        {(dojoMode === 'studio' || dojoMode === 'sprint') && (
          <FilterChips
            ariaLabel="Technique category"
            options={CATEGORY_OPTIONS}
            value={category}
            onChange={setCategory}
            disabled={dojoMode === 'sprint' && (sprintRunning || single)}
          />
        )}
      </div>

      <TabsPanel value="studio" className="space-y-5">
        <div className="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)] lg:items-start">
          <div className="space-y-1">
            {filteredTricks.map((trick) => {
              const active = trick.id === activeTrick.id;
              return (
                <button
                  key={trick.id}
                  type="button"
                  aria-current={active ? 'true' : undefined}
                  onClick={() => selectTrick(trick.id)}
                  className={`flex min-h-11 w-full flex-col justify-center rounded-xl px-3.5 py-2.5 text-left transition-colors ${
                    active ? 'ds-btn-primary' : 'ds-syllabus-item'
                  }`}
                >
                  <span className="text-xs font-bold">{trick.name}</span>
                  <span className={`mt-0.5 text-[11px] ${active ? 'text-sky-100' : 'ds-muted'}`}>
                    {trick.category}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="min-w-0 space-y-6 border-t ds-divider pt-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-7">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b ds-divider pb-4">
              <div>
                <h2 className="text-xl font-extrabold ds-ink">{activeTrick.name}</h2>
                <p className="mt-1 text-sm ds-muted">{activeTrick.tagline}</p>
              </div>
              <span className="text-xs font-semibold ds-muted tabular-nums">
                Streak <strong className="ds-ink">{studioStreak}</strong>
              </span>
            </div>

            <Surface variant="tinted" className="overflow-x-auto p-5 text-center">
              <div className="text-xs font-bold ds-accent">Algebraic proof</div>
              <MathBlock expression={activeTrick.proofLatex} display className="mt-2 text-base" />
              <p className="mt-2 text-xs leading-relaxed ds-muted">{activeTrick.whyItWorks}</p>
            </Surface>

            <div className="space-y-1.5">
              <h3 className="text-sm font-bold ds-success">Mental hook</h3>
              <p className="text-sm font-medium ds-ink">{activeTrick.mnemonic}</p>
              <p className="font-mono text-xs ds-success">{activeTrick.example}</p>
            </div>

            <div className="space-y-4 border-t ds-divider pt-5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold ds-ink">Live drill</h3>
                <ActionButton variant="secondary" size="sm" onClick={nextStudioDrill}>
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  New drill
                </ActionButton>
              </div>

              <p className="text-sm font-medium ds-ink">{drill.promptText}</p>
              <Surface variant="formula" className="py-4">
                <MathBlock expression={drill.promptLatex} display className="text-xl" />
              </Surface>

              <form onSubmit={handleStudioSubmit} className="flex flex-wrap gap-2.5">
                <Input
                  aria-label="Mental drill answer"
                  value={answer}
                  onValueChange={(v) => {
                    setAnswer(v);
                    if (feedback !== 'idle') setFeedback('idle');
                  }}
                  placeholder="Enter result…"
                  autoComplete="off"
                  spellCheck={false}
                  className="ds-input min-w-44 flex-1"
                />
                <ActionButton type="submit" variant="primary">
                  Check answer
                </ActionButton>
                <ActionButton
                  type="button"
                  variant="secondary"
                  onClick={() => setShowBreakdown((b) => !b)}
                >
                  {showBreakdown ? 'Hide steps' : 'Show steps'}
                </ActionButton>
              </form>

              {feedback === 'correct' && (
                <Surface
                  variant="success"
                  role="status"
                  aria-live="polite"
                  className="flex flex-wrap items-center justify-between gap-2 p-3.5 text-sm font-semibold"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 ds-success" aria-hidden="true" />
                    Correct. Answer: {drill.displayAnswer}
                  </span>
                  <ActionButton variant="primary" size="sm" onClick={nextStudioDrill}>
                    Next drill
                  </ActionButton>
                </Surface>
              )}

              {feedback === 'incorrect' && (
                <Surface
                  variant="danger"
                  role="alert"
                  aria-live="polite"
                  className="flex items-center gap-2 p-3.5 text-sm font-medium"
                >
                  <XCircle className="h-4 w-4 shrink-0 ds-danger" aria-hidden="true" />
                  Expected {drill.displayAnswer}. Review the steps below and retry.
                </Surface>
              )}

              {showBreakdown && (
                <ol key={drill.id} className="ds-trick-steps space-y-2 pt-1 text-sm ds-ink">
                  {drill.breakdown.map((step, idx) => (
                    <li
                      key={step}
                      style={{ animationDelay: `${idx * 80}ms` }}
                      className="flex items-start gap-2"
                    >
                      <span className="font-bold ds-accent tabular-nums">{idx + 1}.</span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </div>
        </div>
      </TabsPanel>

      <TabsPanel value="sprint" className="space-y-6">
        <div className="flex flex-wrap items-center gap-2">
          <ActionButton
            variant="secondary"
            size="sm"
            disabled={sprintRunning}
            aria-pressed={adaptive}
            onClick={() => setAdaptive(!adaptive)}
          >
            Adapt to mistakes
          </ActionButton>
          <ActionButton
            variant="secondary"
            size="sm"
            disabled={sprintRunning}
            aria-pressed={single}
            onClick={() => setSingle(!single)}
          >
            Train only {activeTrick.name}
          </ActionButton>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-b ds-divider pb-4">
          <div>
            <h2 className="text-lg font-extrabold ds-ink">60-second sprint</h2>
            <p className="text-xs font-medium ds-muted tabular-nums">
              {single
                ? activeTrick.name
                : `${filteredTricks.length} tricks in ${category}`}{' '}
              · Best {best}
              {sprintRunning && ` · Target ${raceTarget + 1}`}
              {sprintStats.attempts > 0 &&
                ` · Avg ${(elapsed / 1000 / sprintStats.attempts).toFixed(1)}s`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs font-semibold tabular-nums ds-muted">
            <span>
              Time <strong className="ds-ink">{secondsLeft}s</strong>
            </span>
            <span>
              Score{' '}
              <strong className="ds-success">
                {sprintStats.correct}/{sprintStats.attempts}
              </strong>
            </span>
            <span>
              Best streak <strong className="ds-ink">{sprintStats.bestStreak}</strong>
            </span>
          </div>
        </div>

        {!sprintRunning && !sprintFinished && (
          <div className="py-10 text-center">
            <ActionButton variant="primary" onClick={startSprint}>
              <Play className="h-4 w-4" aria-hidden="true" />
              Start 60s sprint
            </ActionButton>
          </div>
        )}

        {sprintRunning && (
          <div className="space-y-4">
            <Surface variant="tinted" className="p-6 text-center">
              <div className="text-xs font-bold ds-accent">{sprintDrill.trickName}</div>
              <MathBlock expression={sprintDrill.promptLatex} display className="mt-2 text-2xl" />
            </Surface>

            <form onSubmit={handleSprintSubmit} className="flex flex-wrap gap-2.5">
              <Input
                ref={sprintInputRef}
                aria-label="Sprint answer"
                value={sprintInput}
                onValueChange={setSprintInput}
                placeholder="Enter answer…"
                autoComplete="off"
                spellCheck={false}
                className="ds-input min-w-44 flex-1"
              />
              <ActionButton type="submit" variant="primary">
                Submit answer
              </ActionButton>
            </form>

            {sprintStats.lastBreakdown && (
              <Surface
                variant={sprintStats.lastBreakdown.ok ? 'success' : 'warning'}
                role="status"
                aria-live="polite"
                className="p-3.5 text-xs"
              >
                <div className="font-bold">
                  {sprintStats.lastBreakdown.ok
                    ? `Correct (${sprintStats.lastBreakdown.answer})`
                    : `Previous expected: ${sprintStats.lastBreakdown.answer}`}
                </div>
                <div className="mt-1">{sprintStats.lastBreakdown.steps.join(' -> ')}</div>
              </Surface>
            )}
          </div>
        )}

        {sprintFinished && (
          <Surface variant="subtle" className="space-y-4 p-8 text-center">
            <div className="text-2xl font-extrabold ds-ink tabular-nums">
              Sprint complete: {sprintStats.correct} correct
              {sprintStats.correct > raceTarget ? ' · New best' : ''}
            </div>
            <p className="text-sm ds-muted tabular-nums">
              Accuracy:{' '}
              <strong className="ds-ink">
                {sprintStats.attempts > 0
                  ? `${Math.round((sprintStats.correct / sprintStats.attempts) * 100)}%`
                  : '0%'}
              </strong>{' '}
              · Best streak: <strong className="ds-ink">{sprintStats.bestStreak}</strong>
            </p>
            <ActionButton variant="primary" onClick={startSprint}>
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Start again
            </ActionButton>
          </Surface>
        )}
      </TabsPanel>

      <TabsPanel value="mnemonics">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {MNEMONIC_CARDS.map((card) => (
            <Surface key={card.id} variant="card" className="flex min-w-0 flex-col gap-3 p-4">
              <span className="text-xs font-semibold ds-muted">{card.branch}</span>
              <h3 className="text-base font-bold ds-ink">{card.title}</h3>
              <p className="text-xs font-semibold ds-success">{card.hook}</p>
              <Surface variant="formula" className="py-2.5">
                <MathBlock expression={card.formula} className="text-sm" />
              </Surface>
              <p className="text-xs leading-relaxed ds-muted">{card.meaning}</p>
            </Surface>
          ))}
        </div>
      </TabsPanel>
    </Tabs>
  );
}
