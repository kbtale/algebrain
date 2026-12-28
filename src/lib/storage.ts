import { BRANCHES, type BranchItem } from '../data/branches';

export interface DesktopBridge {
  platform: string;
  listBranches: () => Promise<Array<{ BranchID: number; BrName: string; BrDescription: string }>>;
  listChapters: (branchId: number) => Promise<Array<{ ChapterID: number; IdBranch: number; ChName: string; ChDescription: string | null }>>;
  listSections: (chapterId: number) => Promise<Array<{ SectionID: number; IdChapter: number; SectName: string; SectDescription: string | null }>>;
  getSectionContent: (sectionId: number) => Promise<Array<{ ContentID: number; IdSection: number; Content: string; Content_type_identifier: string | null }>>;
  listExperiences: (userId?: number) => Promise<Array<{ ExperienceID: number; IdSectionExp: number; IdUserExp: number; ExpLevel: number }>>;
  recordExperience: (payload: { sectionId: number; expLevel: number; userId?: number }) => Promise<{ ExperienceID: number; IdSectionExp: number; IdUserExp: number; ExpLevel: number }>;
}

declare global {
  interface Window {
    algebrainDesktop?: DesktopBridge;
  }
}

export type ThemePreference = 'system' | 'light' | 'dark';

export interface UserPreferences {
  theme: ThemePreference;
  highClarity: boolean;
  reducedMotion: boolean;
}

const PREFS_KEY = 'algebrain:preferences:v1';

function parseThemePreference(value: unknown): ThemePreference {
  if (value === 'light' || value === 'dark' || value === 'system') {
    return value;
  }
  return 'system';
}

export function getRuntimeTarget(): 'desktop' | 'web' {
  if (typeof window !== 'undefined' && window.algebrainDesktop) {
    return 'desktop';
  }
  return 'web';
}

export async function loadBranches(): Promise<BranchItem[]> {
  if (typeof window !== 'undefined' && window.algebrainDesktop) {
    try {
      const dbRows = await window.algebrainDesktop.listBranches();
      if (Array.isArray(dbRows) && dbRows.length > 0) {
        const byName = new Map(BRANCHES.map((b) => [b.name, b]));
        return dbRows.map((row) => {
          const rich = byName.get(row.BrName);
          if (rich) {
            return { ...rich, id: row.BranchID, description: row.BrDescription };
          }
          const slug = row.BrName.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
          return {
            id: row.BranchID,
            slug,
            name: row.BrName,
            description: row.BrDescription,
            pathway: 'foundations',
            level: 'Core',
            formula: 'f(x) = x',
            mentalHook: 'Break expressions into smaller familiar parts.',
            imageUrl: `./images/${slug}.webp`,
          };
        });
      }
    } catch {
      return BRANCHES;
    }
  }
  return BRANCHES;
}

export function loadPreferences(): UserPreferences {
  if (typeof window === 'undefined') {
    return { theme: 'system', highClarity: false, reducedMotion: false };
  }
  try {
    const raw = window.localStorage.getItem(PREFS_KEY);
    if (!raw) {
      return { theme: 'system', highClarity: false, reducedMotion: false };
    }
    const parsed = JSON.parse(raw) as Partial<UserPreferences>;
    return {
      theme: parseThemePreference(parsed.theme),
      highClarity: Boolean(parsed.highClarity),
      reducedMotion: Boolean(parsed.reducedMotion),
    };
  } catch {
    return { theme: 'system', highClarity: false, reducedMotion: false };
  }
}

export function savePreferences(prefs: UserPreferences): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    return;
  }
}
