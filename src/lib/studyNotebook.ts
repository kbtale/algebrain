export interface StudyNotebookState {
  bookmarks: string[];
  notes: Record<string, string>;
  focusSessionsCompleted: number;
  totalFocusMinutes: number;
}

const NOTEBOOK_KEY = 'algebrain:notebook:v1';

export function createEmptyNotebook(): StudyNotebookState {
  return {
    bookmarks: [],
    notes: {},
    focusSessionsCompleted: 0,
    totalFocusMinutes: 0,
  };
}

export function loadNotebook(): StudyNotebookState {
  if (typeof window === 'undefined') return createEmptyNotebook();
  try {
    const raw = window.localStorage.getItem(NOTEBOOK_KEY);
    if (!raw) return createEmptyNotebook();
    const parsed = JSON.parse(raw) as Partial<StudyNotebookState>;
    return {
      bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks.filter((s): s is string => typeof s === 'string') : [],
      notes: parsed.notes && typeof parsed.notes === 'object' ? parsed.notes : {},
      focusSessionsCompleted: Number(parsed.focusSessionsCompleted) || 0,
      totalFocusMinutes: Number(parsed.totalFocusMinutes) || 0,
    };
  } catch {
    return createEmptyNotebook();
  }
}

export function saveNotebook(state: StudyNotebookState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(NOTEBOOK_KEY, JSON.stringify(state));
  } catch {
    return;
  }
}

export function toggleBookmark(state: StudyNotebookState, sectionId: string): StudyNotebookState {
  const exists = state.bookmarks.includes(sectionId);
  return {
    ...state,
    bookmarks: exists
      ? state.bookmarks.filter((id) => id !== sectionId)
      : [...state.bookmarks, sectionId],
  };
}

export function saveSectionNote(
  state: StudyNotebookState,
  sectionId: string,
  text: string,
): StudyNotebookState {
  const trimmed = text.trim();
  const nextNotes = { ...state.notes };
  if (!trimmed) {
    delete nextNotes[sectionId];
  } else {
    nextNotes[sectionId] = text;
  }
  return {
    ...state,
    notes: nextNotes,
  };
}

export function recordFocusSession(
  state: StudyNotebookState,
  minutes: number,
): StudyNotebookState {
  return {
    ...state,
    focusSessionsCompleted: state.focusSessionsCompleted + 1,
    totalFocusMinutes: state.totalFocusMinutes + Math.max(1, Math.round(minutes)),
  };
}
