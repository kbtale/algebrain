import { useEffect, useState, type FormEvent } from 'react';
import { Button } from '@ui-sdk/react/button';
import { Input } from '@ui-sdk/react/input';
import { Tabs, TabsList, TabsPanel, TabsTab } from '@ui-sdk/react/tabs';
import {
  BookMarked,
  CheckCircle2,
  Flame,
  Lightbulb,
  Play,
  RefreshCw,
  Timer,
  Trophy,
  XCircle,
  Zap,
} from 'lucide-react';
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

  const filteredTricks =
    category === 'All'
      ? MENTAL_TRICKS
      : MENTAL_TRICKS.filter((t) => t.category === category);

  const activeTrick =
    MENTAL_TRICKS.find((t) => t.id === selectedTrickId) ?? MENTAL_TRICKS[0];

  useEffect(() => {
    if (!sprintRunning) return;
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
      setFeedback('incorrect');
      setStudioStreak(0);
      setShowBreakdown(true);
    }
  }

  function nextSprintProblem(step: number, baseSeed: number) {
    const pool = filteredTricks.length > 0 ? filteredTricks : MENTAL_TRICKS;
    const trick = pool[step % pool.length];
    return generateMentalDrill(trick.id, baseSeed + step * 73);
  }

  function startSprint() {
    const nextSeed = seedCounter + 1;
    setSeedCounter(nextSeed);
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
    setSprintDrill(nextSprintProblem(nextAttempts + 1, seedCounter * 199));
  }

  return (
    <div className="space-y-6">
      <section className="aero-pane rounded-2xl p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-[#0f766e] uppercase">
              <Zap className="h-3.5 w-3.5" aria-hidden="true" />
              Mental Calculation & Mnemonic Mastery
            </div>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#0b1f33]">
              Rapid Mental Calculation Dojo
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#2d4a66]">
              Master why each algebraic shortcut works, internalize the cognitive hook, and train
              rapid head calculations with instant step-by-step breakdowns.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((cat) => (
              <Button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`min-h-9 rounded-xl px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                  category === cat ? 'aero-btn-primary' : 'aero-btn-glass'
                }`}
              >
                {cat}
              </Button>
            ))}
          </div>
        </div>

        <Tabs
          value={dojoMode}
          onValueChange={(val) => {
            if (val === 'studio' || val === 'sprint' || val === 'mnemonics') {
              setDojoMode(val);
            }
          }}
          className="mt-5"
        >
          <TabsList
            aria-label="Mental Math Dojo modes"
            className="inline-flex flex-wrap gap-1.5 rounded-xl border border-sky-900/12 bg-sky-50/70 p-1"
          >
            <TabsTab
              value="studio"
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold text-[#2d4a66] cursor-pointer data-selected:bg-[#0284c7] data-selected:text-white"
            >
              <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
              Technique Studio (12 Tricks)
            </TabsTab>
            <TabsTab
              value="sprint"
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold text-[#2d4a66] cursor-pointer data-selected:bg-[#0284c7] data-selected:text-white"
            >
              <Timer className="h-3.5 w-3.5" aria-hidden="true" />
              60s Fluency Sprint
            </TabsTab>
            <TabsTab
              value="mnemonics"
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold text-[#2d4a66] cursor-pointer data-selected:bg-[#0284c7] data-selected:text-white"
            >
              <BookMarked className="h-3.5 w-3.5" aria-hidden="true" />
              Higher-Math Mnemonics ({MNEMONIC_CARDS.length})
            </TabsTab>
          </TabsList>

          <TabsPanel value="studio" className="mt-5">
            <div className="grid gap-6 lg:grid-cols-[310px_1fr] lg:items-start">
              <div className="space-y-2 rounded-2xl border border-sky-900/10 bg-white/80 p-3">
                {filteredTricks.map((trick) => {
                  const active = trick.id === activeTrick.id;
                  return (
                    <button
                      key={trick.id}
                      type="button"
                      onClick={() => selectTrick(trick.id)}
                      className={`w-full rounded-xl p-3 text-left transition-colors cursor-pointer ${
                        active
                          ? 'aero-btn-primary text-white'
                          : 'border border-sky-900/10 bg-white/90 text-[#0b1f33] hover:border-sky-500/40 hover:bg-sky-50/70'
                      }`}
                    >
                      <div className="text-xs font-bold">{trick.name}</div>
                      <div
                        className={`mt-0.5 text-[11px] ${
                          active ? 'text-sky-100' : 'text-[#2d4a66]'
                        }`}
                      >
                        {trick.category}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="min-w-0 space-y-5 rounded-2xl border border-sky-900/12 bg-white/92 p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-sky-900/10 pb-4">
                  <div>
                    <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-[#0f766e]">
                      {activeTrick.category}
                    </span>
                    <h3 className="mt-1.5 text-xl font-bold text-[#0b1f33]">{activeTrick.name}</h3>
                    <p className="mt-1 text-sm text-[#2d4a66]">{activeTrick.tagline}</p>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800">
                    <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                    Streak: {studioStreak}
                  </span>
                </div>

                <div className="overflow-x-auto rounded-2xl border border-sky-900/12 bg-sky-50/85 p-4 text-center">
                  <div className="text-xs font-semibold tracking-wide text-[#0369a1] uppercase">
                    Algebraic Proof (Why It Works)
                  </div>
                  <MathBlock
                    expression={activeTrick.proofLatex}
                    display
                    className="mt-1.5 text-base text-[#0b1f33]"
                  />
                  <p className="mt-2 text-xs leading-relaxed text-[#2d4a66]">
                    {activeTrick.whyItWorks}
                  </p>
                </div>

                <div className="rounded-2xl border border-teal-800/18 bg-teal-50/85 p-4">
                  <div className="text-xs font-semibold tracking-wide text-[#0f766e] uppercase">
                    Mental Hook & Example
                  </div>
                  <p className="mt-1 text-sm font-semibold text-[#0b1f33]">
                    {activeTrick.mnemonic}
                  </p>
                  <p className="mt-1.5 font-mono text-xs text-[#0f766e]">{activeTrick.example}</p>
                </div>

                <div className="rounded-2xl border border-sky-900/15 bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold tracking-wide text-[#0369a1] uppercase">
                      Live Mental Drill
                    </span>
                    <Button
                      onClick={nextStudioDrill}
                      className="aero-btn-glass inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer"
                    >
                      <RefreshCw className="h-3.5 w-3.5 text-[#0369a1]" aria-hidden="true" />
                      Fresh Drill
                    </Button>
                  </div>

                  <p className="mt-2 text-sm font-semibold text-[#0b1f33]">{drill.promptText}</p>
                  <div className="mt-2.5 overflow-x-auto rounded-xl bg-sky-50/90 px-4 py-3 text-center">
                    <MathBlock expression={drill.promptLatex} display className="text-xl text-[#0b1f33]" />
                  </div>

                  <form onSubmit={handleStudioSubmit} className="mt-4 flex flex-wrap gap-2.5">
                    <Input
                      aria-label="Mental drill answer"
                      value={answer}
                      onValueChange={(v) => {
                        setAnswer(v);
                        if (feedback !== 'idle') setFeedback('idle');
                      }}
                      placeholder="Type mental result..."
                      autoComplete="off"
                      className="min-h-11 flex-1 min-w-44 rounded-xl border border-sky-900/20 bg-white px-4 py-2 text-sm font-semibold text-[#0b1f33] focus:border-[#0284c7] focus:outline-none"
                    />
                    <Button
                      type="submit"
                      className="aero-btn-primary min-h-11 rounded-xl px-5 py-2 text-sm font-semibold cursor-pointer"
                    >
                      Check
                    </Button>
                    <Button
                      type="button"
                      onClick={() => setShowBreakdown((b) => !b)}
                      className="aero-btn-glass min-h-11 rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer"
                    >
                      {showBreakdown ? 'Hide Steps' : 'Mental Breakdown'}
                    </Button>
                  </form>

                  {feedback === 'correct' && (
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-600/30 bg-emerald-50 p-3 text-sm font-bold text-emerald-950">
                      <span className="inline-flex items-center gap-1.5">
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                        Fast and accurate! Answer: {drill.displayAnswer}
                      </span>
                      <Button
                        onClick={nextStudioDrill}
                        className="aero-btn-primary rounded-lg px-3.5 py-1.5 text-xs font-semibold cursor-pointer"
                      >
                        Next Drill
                      </Button>
                    </div>
                  )}

                  {feedback === 'incorrect' && (
                    <div className="mt-3 flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-50 p-3 text-sm font-semibold text-rose-950">
                      <XCircle className="h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
                      Target was {drill.displayAnswer}. Review the mental breakdown below and try a fresh one.
                    </div>
                  )}

                  {showBreakdown && (
                    <ol className="mt-3 space-y-1.5 rounded-xl border border-sky-900/10 bg-sky-50/70 p-3.5 text-xs text-[#0b1f33]">
                      {drill.breakdown.map((step, idx) => (
                        <li key={step} className="flex items-start gap-2">
                          <span className="font-bold text-[#0369a1]">{idx + 1}.</span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ol>
                  )}
                </div>
              </div>
            </div>
          </TabsPanel>

          <TabsPanel value="sprint" className="mt-5">
            <div className="rounded-2xl border border-sky-900/12 bg-white/92 p-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-sky-900/10 pb-4">
                <div>
                  <h3 className="text-lg font-bold text-[#0b1f33]">
                    60-Second Mixed Fluency Sprint
                  </h3>
                  <p className="text-xs text-[#2d4a66]">
                    Draws rapidly across {filteredTricks.length} active tricks in the selected category.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-100 px-3 py-1.5 text-[#0369a1]">
                    <Timer className="h-3.5 w-3.5" aria-hidden="true" />
                    {secondsLeft}s
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1.5 text-[#0f766e]">
                    <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
                    {sprintStats.correct} / {sprintStats.attempts}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1.5 text-amber-800">
                    <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                    Best Streak: {sprintStats.bestStreak}
                  </span>
                </div>
              </div>

              {!sprintRunning && !sprintFinished && (
                <div className="py-8 text-center">
                  <p className="mx-auto max-w-md text-sm text-[#2d4a66]">
                    Hit start, compute each expression in your head using the algebraic shortcuts,
                    and press Enter to fire through as many as you can in 60 seconds.
                  </p>
                  <Button
                    onClick={startSprint}
                    className="aero-btn-primary mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl px-6 py-2.5 text-sm font-semibold cursor-pointer"
                  >
                    <Play className="h-4 w-4" aria-hidden="true" />
                    Start 60s Sprint
                  </Button>
                </div>
              )}

              {sprintRunning && (
                <div className="mt-5 space-y-4">
                  <div className="rounded-2xl border border-sky-900/12 bg-sky-50/85 p-5 text-center">
                    <div className="text-xs font-semibold text-[#0369a1] uppercase">
                      {sprintDrill.trickName}
                    </div>
                    <MathBlock
                      expression={sprintDrill.promptLatex}
                      display
                      className="mt-2 text-2xl text-[#0b1f33]"
                    />
                  </div>

                  <form onSubmit={handleSprintSubmit} className="flex flex-wrap gap-2.5">
                    <Input
                      aria-label="Sprint answer"
                      value={sprintInput}
                      onValueChange={setSprintInput}
                      placeholder="Type answer and press Enter..."
                      autoComplete="off"
                      autoFocus
                      className="min-h-12 flex-1 min-w-44 rounded-xl border border-sky-900/20 bg-white px-4 py-2 text-base font-semibold text-[#0b1f33] focus:border-[#0284c7] focus:outline-none"
                    />
                    <Button
                      type="submit"
                      className="aero-btn-primary min-h-12 rounded-xl px-6 py-2 text-sm font-semibold cursor-pointer"
                    >
                      Submit
                    </Button>
                  </form>

                  {sprintStats.lastBreakdown && (
                    <div
                      className={`rounded-xl border p-3.5 text-xs ${
                        sprintStats.lastBreakdown.ok
                          ? 'border-emerald-600/30 bg-emerald-50 text-emerald-950'
                          : 'border-amber-500/35 bg-amber-50 text-amber-950'
                      }`}
                    >
                      <div className="font-bold">
                        {sprintStats.lastBreakdown.ok
                          ? `Correct (${sprintStats.lastBreakdown.answer})`
                          : `Previous target: ${sprintStats.lastBreakdown.answer}`}
                      </div>
                      <div className="mt-1">{sprintStats.lastBreakdown.steps.join(' -> ')}</div>
                    </div>
                  )}
                </div>
              )}

              {sprintFinished && (
                <div className="mt-6 space-y-4 text-center">
                  <div className="text-2xl font-bold text-[#0b1f33]">
                    Sprint Complete: {sprintStats.correct} Correct!
                  </div>
                  <p className="text-sm text-[#2d4a66]">
                    Accuracy:{' '}
                    <strong>
                      {sprintStats.attempts > 0
                        ? `${Math.round((sprintStats.correct / sprintStats.attempts) * 100)}%`
                        : '0%'}
                    </strong>{' '}
                    · Best Streak: <strong>{sprintStats.bestStreak}</strong>
                  </p>
                  <Button
                    onClick={startSprint}
                    className="aero-btn-primary inline-flex min-h-11 items-center gap-2 rounded-xl px-6 py-2.5 text-sm font-semibold cursor-pointer"
                  >
                    <RefreshCw className="h-4 w-4" aria-hidden="true" />
                    Run Again
                  </Button>
                </div>
              )}
            </div>
          </TabsPanel>

          <TabsPanel value="mnemonics" className="mt-5">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {MNEMONIC_CARDS.map((card) => (
                <article
                  key={card.id}
                  className="flex min-w-0 flex-col rounded-2xl border border-sky-900/12 bg-white/92 p-4 shadow-sm"
                >
                  <span className="w-fit rounded-full bg-sky-100 px-2.5 py-0.5 text-[11px] font-semibold text-[#0369a1]">
                    {card.branch}
                  </span>
                  <h3 className="mt-2 text-base font-bold text-[#0b1f33]">{card.title}</h3>
                  <div className="mt-2 rounded-xl bg-teal-50/90 px-3 py-2 text-xs font-bold text-[#0f766e]">
                    {card.hook}
                  </div>
                  <div className="mt-3 overflow-x-auto rounded-xl border border-sky-900/10 bg-sky-50/75 px-3 py-2 text-center">
                    <MathBlock expression={card.formula} className="text-sm text-[#0b1f33]" />
                  </div>
                  <p className="mt-3 text-xs leading-relaxed text-[#2d4a66]">{card.meaning}</p>
                </article>
              ))}
            </div>
          </TabsPanel>
        </Tabs>
      </section>
    </div>
  );
}
