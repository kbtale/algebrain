import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, RotateCw } from 'lucide-react';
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
import { ActionButton } from './ui/ActionButton';
import { EmptyState } from './ui/EmptyState';
import { FilterChips } from './ui/FilterChips';
import { Surface } from './ui/Surface';

const PATHWAY_OPTIONS = [
  { value: 'all' as const, label: `All (${FLASHCARD_DECK.length})` },
  ...PATHWAYS.map((p) => ({ value: p.id, label: p.label })),
];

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
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <FilterChips
          ariaLabel="Filter flashcards by pathway"
          options={PATHWAY_OPTIONS}
          value={pathwayFilter}
          onChange={(next) => {
            setPathwayFilter(next);
            setCardIndex(0);
            setFlipped(false);
          }}
        />

        <div className="flex items-center gap-3 text-xs font-semibold tabular-nums">
          <span className="ds-muted">
            Reviewed <strong className="ds-success">{reviewedInSession}</strong>
          </span>
          <ActionButton
            variant="secondary"
            size="sm"
            onClick={() => {
              setStudyAll((prev) => !prev);
              setCardIndex(0);
              setFlipped(false);
            }}
          >
            {studyAll ? 'Showing all' : `Due (${activeCards.length})`}
          </ActionButton>
        </div>
      </div>

      {!currentCard ? (
        <EmptyState
          title="No cards due"
          detail="Switch to all cards to keep practicing this pathway."
          action={
            <ActionButton variant="primary" onClick={() => setStudyAll(true)}>
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              Practice all cards
            </ActionButton>
          }
        />
      ) : (
        <div className="mx-auto max-w-2xl space-y-5">
          <div className="flex items-center justify-between text-xs font-semibold ds-muted tabular-nums">
            <span>
              Card {(cardIndex % activeCards.length) + 1} of {activeCards.length}
            </span>
            <span>{currentCard.tag}</span>
          </div>

          <article className="ds-card flex min-h-72 flex-col justify-between gap-6 p-6 sm:p-8">
            <div className="flex items-center justify-between gap-2">
              <span className={`text-xs font-bold ${flipped ? 'ds-success' : 'ds-accent'}`}>
                {flipped ? 'Answer' : 'Prompt'}
              </span>
              <ActionButton
                variant="ghost"
                size="sm"
                onClick={() => setFlipped((f) => !f)}
              >
                <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                {flipped ? 'Show prompt' : 'Flip'}
              </ActionButton>
            </div>

            {!flipped ? (
              <div className="space-y-4 text-center">
                <p className="text-lg font-bold ds-ink">{currentCard.front}</p>
                {currentCard.frontLatex && (
                  <Surface variant="tinted" className="overflow-x-auto px-4 py-4">
                    <MathBlock expression={currentCard.frontLatex} display className="text-xl" />
                  </Surface>
                )}
              </div>
            ) : (
              <div className="space-y-4 text-center">
                <p className="text-lg font-bold ds-ink">{currentCard.back}</p>
                {currentCard.backLatex && (
                  <Surface variant="success" className="overflow-x-auto px-4 py-4">
                    <MathBlock expression={currentCard.backLatex} display className="text-xl" />
                  </Surface>
                )}
                <p className="text-sm font-semibold ds-accent">{currentCard.memoryTip}</p>
              </div>
            )}

            <div className="text-center text-xs ds-muted">
              {flipped ? 'Rate how well you recalled it' : 'Recall the answer before revealing'}
            </div>
          </article>

          {flipped ? (
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <ActionButton
                variant="secondary"
                className="ds-callout-danger ds-danger"
                onClick={() => handleRate('again')}
              >
                Again (1d)
              </ActionButton>
              <ActionButton
                variant="secondary"
                className="ds-callout-warning ds-warning"
                onClick={() => handleRate('hard')}
              >
                Hard
              </ActionButton>
              <ActionButton variant="primary" onClick={() => handleRate('good')}>
                Good
              </ActionButton>
              <ActionButton
                variant="secondary"
                className="ds-callout-success ds-success"
                onClick={() => handleRate('easy')}
              >
                Easy (4d+)
              </ActionButton>
            </div>
          ) : (
            <div className="flex justify-center">
              <ActionButton variant="primary" onClick={() => setFlipped(true)}>
                Reveal answer
              </ActionButton>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
