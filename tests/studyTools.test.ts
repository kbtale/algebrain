import { describe, it, expect, beforeEach } from 'vitest';
import {
  FLASHCARD_DECK,
  createEmptyDeckProgress,
  rateFlashcard,
  getDueFlashcards,
} from '../src/lib/flashcards';
import {
  createEmptyNotebook,
  toggleBookmark,
  saveSectionNote,
  recordFocusSession,
} from '../src/lib/studyNotebook';

describe('Active recall flashcards and spaced scheduling', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('ships a broad multi-pathway flashcard deck with KaTeX notation', () => {
    expect(FLASHCARD_DECK.length).toBeGreaterThanOrEqual(30);
    const pathways = new Set(FLASHCARD_DECK.map((c) => c.pathway));
    expect(pathways.size).toBe(6);
    for (const card of FLASHCARD_DECK) {
      expect(card.front.length).toBeGreaterThan(3);
      expect(card.back.length).toBeGreaterThan(3);
    }
  });

  it('updates ease, interval, and due dates across Again, Hard, Good, and Easy ratings', () => {
    const day0 = Date.UTC(2026, 3, 1);
    const cardId = FLASHCARD_DECK[0].id;
    let progress = createEmptyDeckProgress();

    progress = rateFlashcard(progress, cardId, 'good', day0);
    expect(progress[cardId].intervalDays).toBe(1);
    expect(progress[cardId].repetitions).toBe(1);

    progress = rateFlashcard(progress, cardId, 'easy', day0 + 86400000);
    expect(progress[cardId].intervalDays).toBeGreaterThanOrEqual(4);
    expect(progress[cardId].repetitions).toBe(2);

    progress = rateFlashcard(progress, cardId, 'again', day0 + 2 * 86400000);
    expect(progress[cardId].intervalDays).toBe(1);
    expect(progress[cardId].repetitions).toBe(0);
  });

  it('surfaces unreviewed and due cards cleanly', () => {
    const day0 = Date.UTC(2026, 3, 1);
    const cardId = FLASHCARD_DECK[0].id;
    let progress = createEmptyDeckProgress();
    const initialDue = getDueFlashcards(FLASHCARD_DECK, progress, day0);
    expect(initialDue.length).toBe(FLASHCARD_DECK.length);

    progress = rateFlashcard(progress, cardId, 'good', day0);
    const afterOne = getDueFlashcards(FLASHCARD_DECK, progress, day0 + 1000);
    expect(afterOne.some((c) => c.id === cardId)).toBe(false);

    const nextDay = getDueFlashcards(FLASHCARD_DECK, progress, day0 + 25 * 3600 * 1000);
    expect(nextDay.some((c) => c.id === cardId)).toBe(true);
  });
});

describe('Personal study notebook, bookmarks, and focus timer state', () => {
  it('toggles bookmarks, saves personal notes, and logs focus minutes', () => {
    let nb = createEmptyNotebook();
    nb = toggleBookmark(nb, 'calc-1-1');
    expect(nb.bookmarks).toContain('calc-1-1');
    nb = toggleBookmark(nb, 'calc-1-1');
    expect(nb.bookmarks).not.toContain('calc-1-1');

    nb = saveSectionNote(nb, 'la-2-1', 'Trace = sum of eigenvalues, Det = product.');
    expect(nb.notes['la-2-1']).toContain('Trace');
    nb = saveSectionNote(nb, 'la-2-1', '   ');
    expect(nb.notes['la-2-1']).toBeUndefined();

    nb = recordFocusSession(nb, 25);
    expect(nb.focusSessionsCompleted).toBe(1);
    expect(nb.totalFocusMinutes).toBe(25);
  });
});
