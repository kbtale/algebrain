import { useEffect, useMemo, useState } from 'react';
import { Button } from '@ui-sdk/react/button';
import { CheckCircle2 } from 'lucide-react';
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
            className={`min-h-11 rounded-xl px-3 py-2 text-xs font-semibold tabular-nums cursor-pointer ${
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
              className={`min-h-11 rounded-xl px-3 py-2 text-xs font-semibold cursor-pointer ${
                pathwayFilter === p.id ? 'aero-btn-primary' : 'aero-btn-glass'
              }`}
            >
              {p.label}
            </Button>
          ))}
        </div>

        <div className="flex items-center gap-3 text-xs font-semibold tabular-nums">
          <span className="aero-muted">
            Reviewed <strong className="aero-emerald">{reviewedInSession}</strong>
          </span>
          <Button
            onClick={() => {
              setStudyAll((prev) => !prev);
              setCardIndex(0);
              setFlipped(false);
            }}
            className="aero-btn-glass min-h-11 rounded-xl px-3.5 py-2 text-xs font-semibold cursor-pointer"
          >
            {studyAll ? 'All cards' : `Due (${activeCards.length})`}
          </Button>
        </div>
      </div>

      {!currentCard ? (
        <div className="aero-callout-emerald rounded-2xl border p-8 text-center">
          <CheckCircle2 className="mx-auto h-7 w-7 aero-emerald" aria-hidden="true" />
          <h3 className="mt-2 text-lg font-bold aero-ink">No cards due</h3>
          <Button
            onClick={() => setStudyAll(true)}
            className="aero-btn-primary mt-4 min-h-11 rounded-xl px-5 py-2.5 text-sm font-semibold cursor-pointer"
          >
            Practice all cards
          </Button>
        </div>
      ) : (
        <div className="mx-auto max-w-2xl space-y-4">
          <div className="flex items-center justify-between text-xs font-semibold aero-muted tabular-nums">
            <span>
              Card {(cardIndex % activeCards.length) + 1} of {activeCards.length}
            </span>
            <span>{currentCard.tag}</span>
          </div>

          <button
            type="button"
            onClick={() => setFlipped((f) => !f)}
            className="aero-surface flex min-h-64 w-full flex-col justify-between rounded-2xl border p-6 text-left transition-transform duration-100 active:scale-[0.99] sm:p-8 cursor-pointer"
          >
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className={flipped ? 'aero-emerald' : 'aero-accent'}>
                {flipped ? 'Answer' : 'Prompt'}
              </span>
              <span className="aero-muted">{flipped ? 'Show prompt' : 'Tap to flip'}</span>
            </div>

            {!flipped ? (
              <div className="my-6 space-y-4 text-center">
                <p className="text-base font-bold aero-ink sm:text-lg">{currentCard.front}</p>
                {currentCard.frontLatex && (
                  <div className="aero-tinted overflow-x-auto rounded-xl border px-4 py-3 aero-ink">
                    <MathBlock expression={currentCard.frontLatex} display className="text-lg" />
                  </div>
                )}
              </div>
            ) : (
              <div className="my-5 space-y-4 text-center">
                <p className="text-base font-bold aero-ink">{currentCard.back}</p>
                {currentCard.backLatex && (
                  <div className="aero-callout-emerald overflow-x-auto rounded-xl border px-4 py-3 aero-ink">
                    <MathBlock expression={currentCard.backLatex} display className="text-lg" />
                  </div>
                )}
                <p className="text-xs font-semibold aero-accent">{currentCard.memoryTip}</p>
              </div>
            )}

            <div className="text-center text-xs aero-muted">
              {flipped ? 'Rate recall below' : 'Answer in your head before flipping'}
            </div>
          </button>

          {flipped ? (
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <Button
                onClick={() => handleRate('again')}
                className="aero-callout-rose min-h-11 rounded-xl border px-3 py-2 text-xs font-bold aero-rose-text cursor-pointer"
              >
                Again (1d)
              </Button>
              <Button
                onClick={() => handleRate('hard')}
                className="aero-callout-amber min-h-11 rounded-xl border px-3 py-2 text-xs font-bold aero-amber-text cursor-pointer"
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
                className="aero-callout-emerald min-h-11 rounded-xl border px-3 py-2 text-xs font-bold aero-emerald cursor-pointer"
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
                Reveal answer
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
