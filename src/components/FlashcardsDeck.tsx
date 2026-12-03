import { useEffect, useMemo, useState } from 'react';
import { Button } from '@ui-sdk/react/button';
import { CheckCircle2, Layers, RotateCw, Sparkles } from 'lucide-react';
import { PATHWAYS, type PathwayId } from '../data/branches';
import {
  FLASHCARD_DECK,
  getDueFlashcards,
  loadDeckProgress,
  rateFlashcard,
  saveDeckProgress,
  type DeckProgress,
  type FlashcardRating,
} from '../lib/flashcards';
import { MathBlock } from './MathBlock';

export function FlashcardsDeck() {
  const [progress, setProgress] = useState<DeckProgress>(() => loadDeckProgress());
  const [pathwayFilter, setPathwayFilter] = useState<'all' | PathwayId>('all');
  const [studyAll, setStudyAll] = useState(false);
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [reviewedInSession, setReviewedInSession] = useState(0);

  useEffect(() => {
    saveDeckProgress(progress);
  }, [progress]);

  const activeCards = useMemo(() => {
    const byPathway =
      pathwayFilter === 'all'
        ? FLASHCARD_DECK
        : FLASHCARD_DECK.filter((c) => c.pathway === pathwayFilter);
    return studyAll ? byPathway : getDueFlashcards(byPathway, progress);
  }, [pathwayFilter, studyAll, progress]);

  const currentCard = activeCards.length > 0 ? activeCards[cardIndex % activeCards.length] : null;

  function handleRate(rating: FlashcardRating) {
    if (!currentCard) return;
    setProgress((prev) => rateFlashcard(prev, currentCard.id, rating));
    setReviewedInSession((n) => n + 1);
    setFlipped(false);
    if (studyAll) {
      setCardIndex((i) => (i + 1) % Math.max(1, activeCards.length));
    } else {
      setCardIndex(0);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          <Button
            onClick={() => {
              setPathwayFilter('all');
              setCardIndex(0);
              setFlipped(false);
            }}
            className={`min-h-9 rounded-xl px-3 py-1.5 text-xs font-semibold cursor-pointer ${
              pathwayFilter === 'all' ? 'aero-btn-primary' : 'aero-btn-glass'
            }`}
          >
            All ({FLASHCARD_DECK.length})
          </Button>
          {PATHWAYS.map((p) => (
            <Button
              key={p.id}
              onClick={() => {
                setPathwayFilter(p.id);
                setCardIndex(0);
                setFlipped(false);
              }}
              className={`min-h-9 rounded-xl px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                pathwayFilter === p.id ? 'aero-btn-primary' : 'aero-btn-glass'
              }`}
            >
              {p.label}
            </Button>
          ))}
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold">
          <span className="rounded-full bg-teal-50 px-3 py-1 text-[#0f766e] border border-teal-800/15">
            Reviewed today: {reviewedInSession}
          </span>
          <Button
            onClick={() => {
              setStudyAll((prev) => !prev);
              setCardIndex(0);
              setFlipped(false);
            }}
            className="aero-btn-glass rounded-xl px-3 py-1.5 text-xs font-semibold cursor-pointer"
          >
            {studyAll ? 'Showing All Cards' : `Due Queue (${activeCards.length})`}
          </Button>
        </div>
      </div>

      {!currentCard ? (
        <div className="rounded-2xl border border-teal-800/18 bg-teal-50/85 p-8 text-center">
          <CheckCircle2 className="mx-auto h-8 w-8 text-[#0f766e]" aria-hidden="true" />
          <h3 className="mt-2 text-lg font-bold text-[#0b1f33]">All due flashcards reviewed</h3>
          <p className="mt-1 text-sm text-[#2d4a66]">
            Great recall work. Switch to Practice All to drill any card ahead of schedule.
          </p>
          <Button
            onClick={() => setStudyAll(true)}
            className="aero-btn-primary mt-4 rounded-xl px-5 py-2.5 text-sm font-semibold cursor-pointer"
          >
            Practice All Cards
          </Button>
        </div>
      ) : (
        <div className="mx-auto max-w-2xl space-y-4">
          <div className="flex items-center justify-between text-xs font-semibold text-[#2d4a66]">
            <span className="inline-flex items-center gap-1.5">
              <Layers className="h-3.5 w-3.5 text-[#0369a1]" aria-hidden="true" />
              Card {(cardIndex % activeCards.length) + 1} of {activeCards.length}
            </span>
            <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-[#0369a1]">
              {currentCard.tag}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setFlipped((f) => !f)}
            className="aero-pane flex min-h-64 w-full flex-col justify-between rounded-3xl p-6 text-left transition-transform active:scale-[0.99] sm:p-8 cursor-pointer"
          >
            <div className="flex items-center justify-between text-xs font-semibold tracking-wide uppercase">
              <span className={flipped ? 'text-[#0f766e]' : 'text-[#0369a1]'}>
                {flipped ? 'Answer & Mental Hook' : 'Recall Prompt'}
              </span>
              <span className="inline-flex items-center gap-1 text-[#2d4a66]">
                <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                Click to {flipped ? 'see prompt' : 'flip'}
              </span>
            </div>

            {!flipped ? (
              <div className="my-6 space-y-4 text-center">
                <p className="text-base font-bold text-[#0b1f33] sm:text-lg">{currentCard.front}</p>
                {currentCard.frontLatex && (
                  <div className="overflow-x-auto rounded-2xl bg-sky-50/85 px-4 py-3">
                    <MathBlock
                      expression={currentCard.frontLatex}
                      display
                      className="text-lg text-[#0b1f33]"
                    />
                  </div>
                )}
              </div>
            ) : (
              <div className="my-5 space-y-4 text-center">
                <p className="text-base font-bold text-[#0b1f33]">{currentCard.back}</p>
                {currentCard.backLatex && (
                  <div className="overflow-x-auto rounded-2xl border border-teal-800/18 bg-teal-50/80 px-4 py-3">
                    <MathBlock
                      expression={currentCard.backLatex}
                      display
                      className="text-lg text-[#0b1f33]"
                    />
                  </div>
                )}
                <div className="inline-flex items-center gap-1.5 rounded-xl bg-sky-50 px-3.5 py-2 text-xs font-semibold text-[#0369a1]">
                  <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  {currentCard.memoryTip}
                </div>
              </div>
            )}

            <div className="text-center text-xs text-[#2d4a66]">
              {flipped
                ? 'Rate how cleanly you recalled it to schedule your next spaced review.'
                : 'Think through the answer in your head first, then flip to check.'}
            </div>
          </button>

          {flipped ? (
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <Button
                onClick={() => handleRate('again')}
                className="min-h-11 rounded-xl border border-rose-500/35 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-900 hover:bg-rose-100 cursor-pointer"
              >
                Again (1d)
              </Button>
              <Button
                onClick={() => handleRate('hard')}
                className="min-h-11 rounded-xl border border-amber-500/35 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-900 hover:bg-amber-100 cursor-pointer"
              >
                Hard
              </Button>
              <Button
                onClick={() => handleRate('good')}
                className="aero-btn-primary min-h-11 rounded-xl px-3 py-2 text-xs font-bold cursor-pointer"
              >
                Good
              </Button>
              <Button
                onClick={() => handleRate('easy')}
                className="min-h-11 rounded-xl border border-teal-700/30 bg-teal-50 px-3 py-2 text-xs font-bold text-[#0f766e] hover:bg-teal-100 cursor-pointer"
              >
                Easy (4d+)
              </Button>
            </div>
          ) : (
            <div className="flex justify-center">
              <Button
                onClick={() => setFlipped(true)}
                className="aero-btn-primary min-h-11 rounded-xl px-8 py-2.5 text-sm font-semibold cursor-pointer"
              >
                Reveal Answer
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
