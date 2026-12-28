import { useEffect, useMemo, useState } from 'react';
import { Button } from '@ui-sdk/react/button';
import { Tabs, TabsList, TabsPanel, TabsTab } from '@ui-sdk/react/tabs';
import { BRANCHES, PATHWAYS, type BranchItem, type PathwayId } from './data/branches';
import { CURRICULUM_BY_SLUG } from './data/curriculum';
import {
  getRuntimeTarget,
  loadBranches,
  loadPreferences,
  savePreferences,
  type UserPreferences,
} from './lib/storage';
import {
  getBranchCompletionPercent,
  getMasterySummary,
  loadMasteryState,
  recordSectionPractice,
  saveMasteryState,
  type MasteryState,
} from './lib/mastery';
import { formatNumber, pluralize } from './lib/format';
import { MathBlock } from './components/MathBlock';
import { SearchPalette } from './components/SearchPalette';
import { SettingsDialog } from './components/SettingsDialog';
import { SkillTreeView } from './components/SkillTreeView';
import { PlacementDialog } from './components/PlacementDialog';
import { BranchExplorer } from './components/BranchExplorer';
import { MentalMathDojo } from './components/MentalMathDojo';
import { FormulaDrawer } from './components/FormulaDrawer';
import { ReviewQueueDialog } from './components/ReviewQueueDialog';
import { StudyToolsHub } from './components/StudyToolsHub';
import {
  loadNotebook,
  recordFocusSession,
  saveNotebook,
  saveSectionNote,
  toggleBookmark,
  type StudyNotebookState,
} from './lib/studyNotebook';

type WorkspaceTab = 'curriculum' | 'mental-math' | 'study-tools';
type CurriculumViewMode = 'catalog' | 'skill-tree';

interface InitialRouteState {
  tab: WorkspaceTab;
  view: CurriculumViewMode;
  pathway: 'all' | PathwayId;
  branchSlug: string | null;
  sectionId: string | null;
}

const VALID_TABS = new Set<WorkspaceTab>(['curriculum', 'mental-math', 'study-tools']);
const VALID_PATHWAYS = new Set<PathwayId>(PATHWAYS.map((p) => p.id));

function readInitialRoute(): InitialRouteState {
  if (typeof window === 'undefined') {
    return {
      tab: 'curriculum',
      view: 'catalog',
      pathway: 'all',
      branchSlug: null,
      sectionId: null,
    };
  }
  const params = new URLSearchParams(window.location.search);
  const rawTab = params.get('tab') as WorkspaceTab | null;
  const rawView = params.get('view');
  const rawPathway = params.get('pathway');
  const rawBranch = params.get('branch');
  const rawSection = params.get('section');

  return {
    tab: rawTab && VALID_TABS.has(rawTab) ? rawTab : 'curriculum',
    view: rawView === 'skill-tree' ? 'skill-tree' : 'catalog',
    pathway:
      rawPathway && VALID_PATHWAYS.has(rawPathway as PathwayId)
        ? (rawPathway as PathwayId)
        : 'all',
    branchSlug: rawBranch && BRANCHES.some((b) => b.slug === rawBranch) ? rawBranch : null,
    sectionId: rawSection || null,
  };
}

function getSystemDark(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

export function App() {
  const initialRoute = useMemo(() => readInitialRoute(), []);
  const [branches, setBranches] = useState<BranchItem[]>(BRANCHES);
  const [workspaceTab, setWorkspaceTab] = useState<WorkspaceTab>(initialRoute.tab);
  const [curriculumView, setCurriculumView] = useState<CurriculumViewMode>(initialRoute.view);
  const [activePathway, setActivePathway] = useState<'all' | PathwayId>(initialRoute.pathway);
  const [selectedBranch, setSelectedBranch] = useState<BranchItem | null>(() =>
    initialRoute.branchSlug
      ? BRANCHES.find((b) => b.slug === initialRoute.branchSlug) ?? null
      : null,
  );
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(initialRoute.sectionId);
  const [preferences, setPreferences] = useState<UserPreferences>(() => loadPreferences());
  const [systemDark, setSystemDark] = useState<boolean>(() => getSystemDark());
  const [mastery, setMastery] = useState<MasteryState>(() => loadMasteryState());
  const [notebook, setNotebook] = useState<StudyNotebookState>(() => loadNotebook());
  const runtimeTarget = getRuntimeTarget();

  useEffect(() => {
    if (!window.algebrainDesktop) {
      return;
    }
    let mounted = true;
    loadBranches().then((loaded) => {
      if (mounted) {
        setBranches(loaded);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (event: MediaQueryListEvent) => setSystemDark(event.matches);
    media.addEventListener('change', handleChange);
    return () => media.removeEventListener('change', handleChange);
  }, []);

  const resolvedTheme =
    preferences.theme === 'system' ? (systemDark ? 'dark' : 'light') : preferences.theme;

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = resolvedTheme;
    root.style.colorScheme = resolvedTheme;
    root.dataset.highClarity = String(preferences.highClarity);
    root.dataset.reducedMotion = String(preferences.reducedMotion);
    root.style.setProperty('--aero-bg-url', `url("${import.meta.env.BASE_URL}images/aero_bg.webp")`);
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', resolvedTheme === 'dark' ? '#081526' : '#d8eefc');
    }
    savePreferences(preferences);
  }, [preferences, resolvedTheme]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.location.protocol.startsWith('http')) {
      return;
    }
    try {
      const params = new URLSearchParams();
      if (workspaceTab !== 'curriculum') {
        params.set('tab', workspaceTab);
      } else {
        if (selectedBranch) {
          params.set('branch', selectedBranch.slug);
          if (selectedSectionId) {
            params.set('section', selectedSectionId);
          }
        } else {
          if (curriculumView === 'skill-tree') {
            params.set('view', 'skill-tree');
          }
          if (activePathway !== 'all') {
            params.set('pathway', activePathway);
          }
        }
      }
      const query = params.toString();
      const nextUrl = `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`;
      window.history.replaceState(null, '', nextUrl);
    } catch {
      return;
    }
  }, [workspaceTab, curriculumView, activePathway, selectedBranch, selectedSectionId]);

  useEffect(() => {
    saveMasteryState(mastery);
  }, [mastery]);

  useEffect(() => {
    saveNotebook(notebook);
  }, [notebook]);

  const masterySummary = useMemo(() => getMasterySummary(mastery), [mastery]);

  function handleRecordProgress(
    sectionId: string,
    outcome: 'success' | 'needs-review' | 'mastered',
  ) {
    setMastery((prev) => recordSectionPractice(prev, sectionId, outcome));
  }

  function handleQueueReviewBranches(branchSlugs: string[]) {
    setMastery((prev) => {
      let next = prev;
      for (const slug of branchSlugs) {
        const firstSectionId = CURRICULUM_BY_SLUG[slug]?.chapters[0]?.sections[0]?.id;
        if (firstSectionId) {
          next = recordSectionPractice(next, firstSectionId, 'needs-review');
        }
      }
      return next;
    });
  }

  const filteredBranches = useMemo(() => {
    if (activePathway === 'all') {
      return branches;
    }
    return branches.filter((branch) => branch.pathway === activePathway);
  }, [branches, activePathway]);

  function openBranch(branch: BranchItem, sectionId?: string) {
    setWorkspaceTab('curriculum');
    setSelectedBranch(branch);
    setSelectedSectionId(sectionId ?? null);
  }

  return (
    <div className="min-h-screen px-2.5 py-3 sm:px-5 sm:py-5">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <div className="aero-shell mx-auto max-w-7xl rounded-3xl p-3.5 sm:p-6">
        <Tabs
          value={workspaceTab}
          onValueChange={(next) => {
            if (next) {
              setWorkspaceTab(next as WorkspaceTab);
            }
          }}
        >
          <header className="flex flex-wrap items-center justify-between gap-3 border-b aero-divider pb-4">
            <div className="flex flex-wrap items-center gap-3 sm:gap-5">
              <button
                type="button"
                onClick={() => {
                  setWorkspaceTab('curriculum');
                  setSelectedBranch(null);
                  setSelectedSectionId(null);
                }}
                aria-label="Algebrain home"
                className="flex min-h-11 items-center gap-2.5 rounded-xl pr-2 text-left cursor-pointer"
              >
                <span
                  aria-hidden="true"
                  className="aero-btn-primary flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-bold"
                >
                  f(x)
                </span>
                <h1 className="text-xl font-bold tracking-tight aero-ink" translate="no">
                  Algebrain
                </h1>
              </button>

              <TabsList
                aria-label="Algebrain workspace"
                className="aero-tab-list inline-flex flex-wrap gap-1 rounded-xl p-1"
              >
                <TabsTab
                  value="curriculum"
                  className="aero-tab inline-flex min-h-11 items-center rounded-lg px-3.5 py-2 text-sm font-semibold cursor-pointer"
                >
                  Curriculum
                </TabsTab>
                <TabsTab
                  value="mental-math"
                  className="aero-tab inline-flex min-h-11 items-center rounded-lg px-3.5 py-2 text-sm font-semibold cursor-pointer"
                >
                  Mental math
                </TabsTab>
                <TabsTab
                  value="study-tools"
                  className="aero-tab inline-flex min-h-11 items-center rounded-lg px-3.5 py-2 text-sm font-semibold cursor-pointer"
                >
                  Study tools
                </TabsTab>
              </TabsList>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <SearchPalette branches={branches} onSelectBranch={openBranch} />
              <FormulaDrawer />
              <SettingsDialog
                preferences={preferences}
                onChange={setPreferences}
                runtimeTarget={runtimeTarget}
                mastery={mastery}
                onImportMastery={setMastery}
              />
            </div>
          </header>

          <main id="main-content" tabIndex={-1} className="mt-5 outline-none">
            <TabsPanel value="curriculum" className="space-y-5">
              {selectedBranch ? (
                <BranchExplorer
                  key={`${selectedBranch.slug}:${selectedSectionId ?? 'first'}`}
                  branch={selectedBranch}
                  initialSectionId={selectedSectionId}
                  mastery={mastery}
                  notebook={notebook}
                  onRecordProgress={handleRecordProgress}
                  onToggleBookmark={(secId) => setNotebook((prev) => toggleBookmark(prev, secId))}
                  onSaveNote={(secId, text) =>
                    setNotebook((prev) => saveSectionNote(prev, secId, text))
                  }
                  onBack={() => {
                    setSelectedBranch(null);
                    setSelectedSectionId(null);
                  }}
                  onNavigateBranch={openBranch}
                />
              ) : (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-4 text-sm tabular-nums">
                      <span className="aero-muted font-medium">
                        <strong className="aero-emerald font-semibold">
                          {formatNumber(masterySummary.masteredSections)}
                        </strong>
                        /{formatNumber(masterySummary.totalSections)} mastered
                      </span>
                      {masterySummary.totalXp > 0 && (
                        <span className="aero-ink font-semibold">
                          {formatNumber(masterySummary.totalXp)} XP
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <PlacementDialog branches={branches} onOpenBranch={openBranch} />
                      <Button
                        onClick={() =>
                          setCurriculumView((mode) =>
                            mode === 'catalog' ? 'skill-tree' : 'catalog',
                          )
                        }
                        className="aero-btn-glass inline-flex min-h-11 items-center rounded-xl px-4 py-2 text-sm font-semibold cursor-pointer"
                      >
                        {curriculumView === 'catalog' ? 'Skill tree' : 'Branch catalog'}
                      </Button>
                      <ReviewQueueDialog
                        mastery={mastery}
                        branches={branches}
                        onOpenSection={openBranch}
                      />
                    </div>
                  </div>

                  {curriculumView === 'skill-tree' ? (
                    <SkillTreeView branches={branches} onOpenBranch={openBranch} />
                  ) : (
                    <section aria-label="Curriculum branches" className="space-y-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <Button
                          onClick={() => setActivePathway('all')}
                          className={`min-h-11 rounded-xl px-3.5 py-2 text-sm font-semibold tabular-nums cursor-pointer ${
                            activePathway === 'all' ? 'aero-btn-primary' : 'aero-btn-glass'
                          }`}
                        >
                          All ({branches.length})
                        </Button>
                        {PATHWAYS.map((pathway) => {
                          const count = branches.filter((b) => b.pathway === pathway.id).length;
                          const active = activePathway === pathway.id;
                          return (
                            <Button
                              key={pathway.id}
                              onClick={() => setActivePathway(pathway.id)}
                              className={`min-h-11 rounded-xl px-3.5 py-2 text-sm font-semibold tabular-nums cursor-pointer ${
                                active ? 'aero-btn-primary' : 'aero-btn-glass'
                              }`}
                            >
                              {pathway.label} ({count})
                            </Button>
                          );
                        })}
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {filteredBranches.map((branch, index) => {
                          const curriculum = CURRICULUM_BY_SLUG[branch.slug];
                          const sectionCount =
                            curriculum?.chapters.reduce((sum, ch) => sum + ch.sections.length, 0) ??
                            0;
                          const completion = getBranchCompletionPercent(mastery, branch.slug);

                          return (
                            <button
                              key={branch.slug}
                              type="button"
                              onClick={() => openBranch(branch)}
                              className="aero-card aero-branch-item flex min-w-0 flex-col overflow-hidden rounded-2xl text-left cursor-pointer"
                            >
                              <div className="aspect-[16/9] w-full overflow-hidden bg-slate-900">
                                <img
                                  src={branch.imageUrl}
                                  alt={branch.name}
                                  width={640}
                                  height={360}
                                  loading={index < 6 ? 'eager' : 'lazy'}
                                  fetchPriority={index < 6 ? 'high' : 'auto'}
                                  className="h-full w-full object-cover"
                                />
                              </div>

                              <div className="flex min-w-0 flex-1 flex-col gap-2.5 p-4">
                                <div className="text-xs font-medium aero-muted tabular-nums">
                                  Tier {curriculum?.tier ?? 1},{' '}
                                  {pluralize(sectionCount, 'lesson', 'lessons')}
                                </div>

                                <div className="min-w-0">
                                  <h2 className="text-base font-bold aero-ink">{branch.name}</h2>
                                  <p className="mt-1 line-clamp-2 text-sm leading-relaxed aero-muted">
                                    {branch.description}
                                  </p>
                                </div>

                                <div className="aero-subtle mt-auto overflow-x-auto rounded-xl border px-3 py-2 text-center aero-ink">
                                  <MathBlock expression={branch.formula} className="text-sm" />
                                </div>

                                <p className="text-xs font-medium aero-emerald">
                                  {branch.mentalHook}
                                </p>

                                {completion > 0 && (
                                  <div className="space-y-1 pt-0.5 tabular-nums">
                                    <div className="flex justify-between text-xs font-semibold aero-accent">
                                      <span>Progress</span>
                                      <span>{completion}%</span>
                                    </div>
                                    <div className="aero-track h-1.5 w-full overflow-hidden rounded-full">
                                      <div
                                        className="h-full rounded-full bg-[#0f766e]"
                                        style={{ width: `${completion}%` }}
                                      />
                                    </div>
                                  </div>
                                )}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </section>
                  )}
                </>
              )}
            </TabsPanel>

            <TabsPanel value="mental-math">
              <MentalMathDojo />
            </TabsPanel>

            <TabsPanel value="study-tools">
              <StudyToolsHub
                branches={branches}
                notebook={notebook}
                onOpenSection={openBranch}
                onCompleteFocusSession={(mins) =>
                  setNotebook((prev) => recordFocusSession(prev, mins))
                }
                onQueueReviewBranches={handleQueueReviewBranches}
              />
            </TabsPanel>
          </main>
        </Tabs>
      </div>
    </div>
  );
}

export default App;
