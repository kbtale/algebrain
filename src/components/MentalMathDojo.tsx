import { recordMistake } from '../lib/journal';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Button } from '@ui-sdk/react/button';
import { Input } from '@ui-sdk/react/input';
import { Tabs, TabsList, TabsPanel, TabsTab } from '@ui-sdk/react/tabs';
import { CheckCircle2, Play, RefreshCw, XCircle } from 'lucide-react';
import { areAnswersEquivalent } from '../lib/mathEval';
import {
  MENTAL_TRICKS,
  MNEMONIC_CARDS,
  generateMentalDrill,
  type MentalDrill,
  type TrickCategory,
} from '../lib/mentalTricks';
import { MathBlock } from './MathBlock';

const CATEGORIES: Array<'All' | TrickCategory> = [
  'All',
  'Arithmetic Speed',
  'Algebraic Structure',
  'Higher Math',
];

export function MentalMathDojo() {
  const [dojoMode, setDojoMode] = useState<'studio' | 'sprint' | 'mnemonics'>('studio');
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
    if (!ok)
      recordMistake({
        topic: sprintDrill.trickName,
        question: sprintDrill.promptText,
        formula: sprintDrill.promptLatex,
        submitted: sprintInput,
        expected: sprintDrill.displayAnswer,
        guidance: sprintDrill.breakdown[0],
      });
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
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold aero-ink">Mental math</h1>
        <TabsList
          aria-label="Mental Math modes"
          className="aero-tab-list inline-flex flex-wrap gap-1 rounded-xl p-1"
        >
          <TabsTab
            value="studio"
            className="aero-tab inline-flex min-h-11 items-center rounded-lg px-4 py-2 text-sm font-semibold cursor-pointer"
          >
            Techniques ({MENTAL_TRICKS.length})
          </TabsTab>
          <TabsTab
            value="sprint"
            className="aero-tab inline-flex min-h-11 items-center rounded-lg px-4 py-2 text-sm font-semibold cursor-pointer"
          >
            60s sprint
          </TabsTab>
          <TabsTab
            value="mnemonics"
            className="aero-tab inline-flex min-h-11 items-center rounded-lg px-4 py-2 text-sm font-semibold cursor-pointer"
          >
            Mnemonics ({MNEMONIC_CARDS.length})
          </TabsTab>
        </TabsList>
      </header>

      <TabsPanel value="studio" className="space-y-5">
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              data-active={category === cat}
              onClick={() => setCategory(cat)}
              className="aero-chip min-h-11 rounded-full px-3.5 py-1.5 text-xs font-semibold cursor-pointer"
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-[290px_1fr] lg:items-start">
          <div className="space-y-1">
            {filteredTricks.map((trick) => {
              const active = trick.id === activeTrick.id;
              return (
                <button
                  key={trick.id}
                  type="button"
                  onClick={() => selectTrick(trick.id)}
                  className={`flex min-h-11 w-full flex-col justify-center rounded-xl px-3.5 py-2.5 text-left cursor-pointer ${
                    active ? 'aero-btn-primary' : 'aero-row-btn border border-transparent aero-ink'
                  }`}
                >
                  <div className="text-xs font-bold">{trick.name}</div>
                  <div className={`mt-0.5 text-[11px] ${active ? 'text-sky-100' : 'aero-muted'}`}>
                    {trick.category}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="min-w-0 space-y-5 border-t aero-divider pt-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b aero-divider pb-4">
              <div>
                <h3 className="text-xl font-bold aero-ink">{activeTrick.name}</h3>
                <p className="mt-1 text-sm aero-muted">{activeTrick.tagline}</p>
              </div>
              <span className="text-xs font-semibold aero-muted tabular-nums">
                Streak <strong className="aero-ink">{studioStreak}</strong>
              </span>
            </div>

            <div className="aero-tinted overflow-x-auto rounded-2xl border p-4 text-center aero-ink">
              <div className="text-xs font-semibold aero-accent">Algebraic proof</div>
              <MathBlock expression={activeTrick.proofLatex} display className="mt-1.5 text-base" />
              <p className="mt-2 text-xs leading-relaxed aero-muted">{activeTrick.whyItWorks}</p>
            </div>

            <div className="space-y-1">
              <h4 className="text-sm font-semibold aero-emerald">Mental hook</h4>
              <p className="text-sm font-medium aero-ink">{activeTrick.mnemonic}</p>
              <p className="font-mono text-xs aero-emerald">{activeTrick.example}</p>
            </div>

            <div className="space-y-3 border-t aero-divider pt-5">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-sm font-semibold aero-ink">Live drill</h4>
                <Button
                  onClick={nextStudioDrill}
                  className="aero-btn-glass inline-flex min-h-11 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5 aero-accent" aria-hidden="true" />
                  New drill
                </Button>
              </div>

              <p className="text-sm font-medium aero-ink">{drill.promptText}</p>
              <div className="aero-subtle overflow-x-auto rounded-xl border px-4 py-3 text-center aero-ink">
                <MathBlock expression={drill.promptLatex} display className="text-xl" />
              </div>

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
                  className="aero-input min-h-11 min-w-44 flex-1 rounded-xl px-4 py-2 text-base font-semibold sm:text-sm"
                />
                <Button
                  type="submit"
                  className="aero-btn-primary min-h-11 rounded-xl px-5 py-2 text-sm font-semibold cursor-pointer"
                >
                  Check answer
                </Button>
                <Button
                  type="button"
                  onClick={() => setShowBreakdown((b) => !b)}
                  className="aero-btn-glass min-h-11 rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer"
                >
                  {showBreakdown ? 'Hide steps' : 'Show steps'}
                </Button>
              </form>

              {feedback === 'correct' && (
                <div
                  role="status"
                  aria-live="polite"
                  className="aero-callout-emerald flex flex-wrap items-center justify-between gap-2 rounded-xl border p-3 text-sm font-semibold"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 aero-emerald" aria-hidden="true" />
                    Correct. Answer: {drill.displayAnswer}
                  </span>
                  <Button
                    onClick={nextStudioDrill}
                    className="aero-btn-primary min-h-10 rounded-lg px-3.5 py-1.5 text-xs font-semibold cursor-pointer"
                  >
                    Next drill
                  </Button>
                </div>
              )}

              {feedback === 'incorrect' && (
                <div
                  role="alert"
                  aria-live="polite"
                  className="aero-callout-rose flex items-center gap-2 rounded-xl border p-3 text-sm font-medium"
                >
                  <XCircle className="h-4 w-4 shrink-0 aero-rose-text" aria-hidden="true" />
                  Expected {drill.displayAnswer}. Review the steps below and retry.
                </div>
              )}

              {showBreakdown && (
                <ol key={drill.id} className="trick-steps space-y-1.5 pt-1 text-sm aero-ink">
                  {drill.breakdown.map((step, idx) => (
                    <li
                      key={step}
                      style={{ animationDelay: idx * 85 + 'ms' }}
                      className="flex items-start gap-2"
                    >
                      <span className="font-bold aero-accent tabular-nums">{idx + 1}.</span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </div>
        </div>
      </TabsPanel>

      <TabsPanel value="sprint" className="space-y-5">
        <div className="row">
          <Button
            disabled={sprintRunning}
            className="secondary"
            aria-pressed={adaptive}
            onClick={() => setAdaptive(!adaptive)}
          >
            Adapt to mistakes
          </Button>
          <Button
            disabled={sprintRunning}
            className="secondary"
            aria-pressed={single}
            onClick={() => setSingle(!single)}
          >
            Train only {activeTrick.name}
          </Button>
        </div>
        {adaptive && (
          <p className="muted">
            Missed a question or took over eight seconds? Try that technique again with different
            numbers.
          </p>
        )}
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              disabled={sprintRunning || single}
              key={cat}
              type="button"
              data-active={category === cat}
              onClick={() => setCategory(cat)}
              className="aero-chip min-h-11 rounded-full px-3.5 py-1.5 text-xs font-semibold cursor-pointer"
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b aero-divider pb-4">
            <div>
              <h3 className="text-lg font-bold aero-ink">60-second sprint</h3>
              <p className="text-xs aero-muted tabular-nums">
                {single
                  ? activeTrick.name
                  : filteredTricks.length + ' active tricks in ' + category}{' '}
                · Personal best {best}
                {sprintRunning && ' · Target ' + (raceTarget + 1)}
                {sprintStats.attempts > 0 &&
                  ' · Average ' + (elapsed / 1000 / sprintStats.attempts).toFixed(1) + 's'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-5 text-xs font-semibold tabular-nums aero-muted">
              <span>
                Time <strong className="aero-ink">{secondsLeft}s</strong>
              </span>
              <span>
                Score{' '}
                <strong className="aero-emerald">
                  {sprintStats.correct}/{sprintStats.attempts}
                </strong>
              </span>
              <span>
                Best streak <strong className="aero-ink">{sprintStats.bestStreak}</strong>
              </span>
            </div>
          </div>

          {!sprintRunning && !sprintFinished && (
            <div className="py-8 text-center">
              <Button
                onClick={startSprint}
                className="aero-btn-primary inline-flex min-h-11 items-center gap-2 rounded-xl px-6 py-2.5 text-sm font-semibold cursor-pointer"
              >
                <Play className="h-4 w-4" aria-hidden="true" />
                Start 60s sprint
              </Button>
            </div>
          )}

          {sprintRunning && (
            <div className="space-y-4">
              <div className="aero-tinted rounded-2xl border p-5 text-center aero-ink">
                <div className="text-xs font-semibold aero-accent">{sprintDrill.trickName}</div>
                <MathBlock expression={sprintDrill.promptLatex} display className="mt-2 text-2xl" />
              </div>

              <form onSubmit={handleSprintSubmit} className="flex flex-wrap gap-2.5">
                <Input
                  ref={sprintInputRef}
                  aria-label="Sprint answer"
                  value={sprintInput}
                  onValueChange={setSprintInput}
                  placeholder="Enter answer…"
                  autoComplete="off"
                  spellCheck={false}
                  className="aero-input min-h-12 min-w-44 flex-1 rounded-xl px-4 py-2 text-base font-semibold"
                />
                <Button
                  type="submit"
                  className="aero-btn-primary min-h-12 rounded-xl px-6 py-2 text-sm font-semibold cursor-pointer"
                >
                  Submit answer
                </Button>
              </form>

              {sprintStats.lastBreakdown && (
                <div
                  role="status"
                  aria-live="polite"
                  className={`rounded-xl border p-3.5 text-xs ${
                    sprintStats.lastBreakdown.ok ? 'aero-callout-emerald' : 'aero-callout-amber'
                  }`}
                >
                  <div className="font-bold">
                    {sprintStats.lastBreakdown.ok
                      ? `Correct (${sprintStats.lastBreakdown.answer})`
                      : `Previous expected: ${sprintStats.lastBreakdown.answer}`}
                  </div>
                  <div className="mt-1">{sprintStats.lastBreakdown.steps.join(' -> ')}</div>
                </div>
              )}
            </div>
          )}

          {sprintFinished && (
            <div className="space-y-4 py-4 text-center">
              <div className="text-2xl font-bold aero-ink tabular-nums">
                Sprint complete: {sprintStats.correct} correct{' '}
                {sprintStats.correct > raceTarget && ' · New personal best!'}
              </div>
              <p className="text-sm aero-muted tabular-nums">
                Accuracy:{' '}
                <strong className="aero-ink">
                  {sprintStats.attempts > 0
                    ? `${Math.round((sprintStats.correct / sprintStats.attempts) * 100)}%`
                    : '0%'}
                </strong>
                , Best streak: <strong className="aero-ink">{sprintStats.bestStreak}</strong>
              </p>
              <Button
                onClick={startSprint}
                className="aero-btn-primary inline-flex min-h-11 items-center gap-2 rounded-xl px-6 py-2.5 text-sm font-semibold cursor-pointer"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                Start again
              </Button>
            </div>
          )}
        </div>
      </TabsPanel>

      <TabsPanel value="mnemonics">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {MNEMONIC_CARDS.map((card) => (
            <article
              key={card.id}
              className="aero-surface flex min-w-0 flex-col gap-2.5 rounded-2xl border p-4"
            >
              <span className="text-xs font-medium aero-muted">{card.branch}</span>
              <h3 className="text-base font-bold aero-ink">{card.title}</h3>
              <p className="text-xs font-semibold aero-emerald">{card.hook}</p>
              <div className="aero-formula-strip overflow-x-auto px-3 py-2 text-center aero-ink">
                <MathBlock expression={card.formula} className="text-sm" />
              </div>
              <p className="text-xs leading-relaxed aero-muted">{card.meaning}</p>
            </article>
          ))}
        </div>
      </TabsPanel>
    </Tabs>
  );
}
