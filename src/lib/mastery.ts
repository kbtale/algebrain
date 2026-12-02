import { z } from 'zod';
import { CURRICULUM_BY_SLUG, getAllSectionsIndex, type SectionSearchEntry } from '../data/curriculum';

export type MasteryLevel = 0 | 1 | 2 | 3 | 4;

export interface SectionMasteryRecord {
  sectionId: string;
  level: MasteryLevel;
  solvedCount: number;
  intervalDays: number;
  lastReviewedAt: number;
  nextReviewAt: number;
}

export interface MasteryState {
  version: 1;
  totalXp: number;
  sections: Record<string, SectionMasteryRecord>;
}

export interface DueReviewItem extends SectionSearchEntry {
  record: SectionMasteryRecord;
}

const MASTERY_STORAGE_KEY = 'algebrain:mastery:v1';
const DAY_MS = 24 * 60 * 60 * 1000;
const INTERVAL_SCHEDULE = [1, 1, 3, 7, 14];

const sectionRecordSchema = z.object({
  sectionId: z.string().min(1),
  level: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3), z.literal(4)]),
  solvedCount: z.number().int().min(0),
  intervalDays: z.number().min(1),
  lastReviewedAt: z.number().finite(),
  nextReviewAt: z.number().finite(),
});

const masteryStateSchema = z.object({
  version: z.literal(1),
  totalXp: z.number().int().min(0),
  sections: z.record(z.string(), sectionRecordSchema),
});

export function createEmptyMasteryState(): MasteryState {
  return {
    version: 1,
    totalXp: 0,
    sections: {},
  };
}

export function loadMasteryState(): MasteryState {
  if (typeof window === 'undefined') {
    return createEmptyMasteryState();
  }
  try {
    const raw = window.localStorage.getItem(MASTERY_STORAGE_KEY);
    if (!raw) return createEmptyMasteryState();
    const parsed = masteryStateSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : createEmptyMasteryState();
  } catch {
    return createEmptyMasteryState();
  }
}

export function saveMasteryState(state: MasteryState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(MASTERY_STORAGE_KEY, JSON.stringify(state));
  } catch {
    return;
  }
}

export function recordSectionPractice(
  state: MasteryState,
  sectionId: string,
  outcome: 'success' | 'needs-review' | 'mastered',
  now: number = Date.now(),
): MasteryState {
  const existing = state.sections[sectionId];
  const prevLevel = existing?.level ?? 0;

  let nextLevel: MasteryLevel;
  let xpGain: number;

  if (outcome === 'mastered') {
    nextLevel = 4;
    xpGain = prevLevel < 4 ? 40 : 15;
  } else if (outcome === 'success') {
    nextLevel = Math.min(4, prevLevel + 1) as MasteryLevel;
    xpGain = 25;
  } else {
    nextLevel = Math.max(1, prevLevel - 1) as MasteryLevel;
    xpGain = 5;
  }

  const intervalDays =
    outcome === 'needs-review' ? 1 : INTERVAL_SCHEDULE[nextLevel] ?? 1;

  const nextRecord: SectionMasteryRecord = {
    sectionId,
    level: nextLevel,
    solvedCount: (existing?.solvedCount ?? 0) + (outcome === 'needs-review' ? 0 : 1),
    intervalDays,
    lastReviewedAt: now,
    nextReviewAt: now + intervalDays * DAY_MS,
  };

  return {
    version: 1,
    totalXp: state.totalXp + xpGain,
    sections: {
      ...state.sections,
      [sectionId]: nextRecord,
    },
  };
}

export function getBranchCompletionPercent(state: MasteryState, branchSlug: string): number {
  const curriculum = CURRICULUM_BY_SLUG[branchSlug];
  if (!curriculum) return 0;
  const sectionIds = curriculum.chapters.flatMap((ch) => ch.sections.map((s) => s.id));
  if (sectionIds.length === 0) return 0;
  const completedWeight = sectionIds.reduce((sum, id) => {
    const level = state.sections[id]?.level ?? 0;
    return sum + Math.min(1, level / 4);
  }, 0);
  return Math.round((completedWeight / sectionIds.length) * 100);
}

export function getDueReviewSections(
  state: MasteryState,
  now: number = Date.now(),
): DueReviewItem[] {
  const index = new Map(getAllSectionsIndex().map((entry) => [entry.sectionId, entry]));
  const due: DueReviewItem[] = [];

  for (const record of Object.values(state.sections)) {
    if (record.nextReviewAt <= now) {
      const meta = index.get(record.sectionId);
      if (meta) {
        due.push({ ...meta, record });
      }
    }
  }

  return due.sort((a, b) => a.record.nextReviewAt - b.record.nextReviewAt);
}

export function getMasterySummary(state: MasteryState, now: number = Date.now()) {
  const allSections = getAllSectionsIndex();
  const records = Object.values(state.sections);
  const masteredSections = records.filter((r) => r.level >= 3).length;
  const practicedSections = records.length;
  const dueCount = getDueReviewSections(state, now).length;

  return {
    totalXp: state.totalXp,
    masteredSections,
    practicedSections,
    totalSections: allSections.length,
    dueCount,
  };
}

export function exportMasteryJson(state: MasteryState): string {
  return JSON.stringify(state, null, 2);
}

export function importMasteryJson(
  rawJson: string,
): { ok: true; state: MasteryState } | { ok: false; error: string } {
  try {
    const parsed = JSON.parse(rawJson);
    const validated = masteryStateSchema.safeParse(parsed);
    if (!validated.success) {
      return { ok: false, error: 'Backup file does not match Algebrain progress format.' };
    }
    return { ok: true, state: validated.data };
  } catch {
    return { ok: false, error: 'Invalid JSON backup text.' };
  }
}

export function masteryLevelLabel(level: MasteryLevel): string {
  switch (level) {
    case 0:
      return 'Unseen';
    case 1:
      return 'Explored';
    case 2:
      return 'Practiced';
    case 3:
      return 'Proficient';
    case 4:
      return 'Mastered';
  }
}
