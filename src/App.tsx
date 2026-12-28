import { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  BookMarked,
  BookOpen,
  Compass,
  Gauge,
  Layers,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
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
  getDueReviewSections,
  getMasterySummary,
  loadMasteryState,
  recordSectionPractice,
  saveMasteryState,
  type MasteryState,
} from './lib/mastery';
import { formatNumber, pluralize } from './lib/format';
import { AlgebrainLogo } from './components/AlgebrainLogo';
import { MathBlock } from './components/MathBlock';
import { SearchPalette } from './components/SearchPalette';
import { SettingsDialog } from './components/SettingsDialog';
import { SkillTreeView } from './components/SkillTreeView';
import { PlacementDialog } from './components/PlacementDialog';
import { BranchExplorer } from './components/BranchExplorer';
import { MentalMathDojo } from './components/MentalMathDojo';
import { FormulaDrawer } from './components/FormulaDrawer';
import { PracticeHub } from './components/PracticeHub';
import { NotebookHub } from './components/NotebookHub';
import {
  loadNotebook,
  recordFocusSession,
  saveNotebook,
  saveSectionNote,
  toggleBookmark,
  type StudyNotebookState,
} from './lib/studyNotebook';

type WorkspaceSection = 'courses' | 'mental-math' | 'practice' | 'notebook';
type CurriculumViewMode = 'catalog' | 'skill-tree';

interface InitialRouteState {
  tab: WorkspaceSection;
  view: CurriculumViewMode;
  pathway: 'all' | PathwayId;
  branchSlug: string | null;
  sectionId: string | null;
}

const VALID_PATHWAYS = new Set<PathwayId>(PATHWAYS.map((p) => p.id));

function parseTabParam(raw: string | null): WorkspaceSection {
  if (raw === 'mental-math') return 'mental-math';
  if (raw === 'practice' || raw === 'study-tools') return 'practice';
  if (raw === 'notebook') return 'notebook';
  return 'courses';
}

function readInitialRoute(): InitialRouteState {
  if (typeof window === 'undefined') {
    return {
      tab: 'courses',
      view: 'catalog',
      pathway: 'all',
      branchSlug: null,
      sectionId: null,
    };
  }
  const params = new URLSearchParams(window.location.search);
  const rawView = params.get('view');
  const rawPathway = params.get('pathway');
  const rawBranch = params.get('branch');
  const rawSection = params.get('section');

  return {
    tab: parseTabParam(params.get('tab')),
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

const NAV_ITEMS: Array<{
  id: WorkspaceSection;
  label: string;
  shortLabel: string;
  icon: typeof BookOpen;
}> = [
  { id: 'courses', label: 'Courses', shortLabel: 'Courses', icon: BookOpen },
  { id: 'mental-math', label: 'Mental math', shortLabel: 'Mental', icon: Gauge },
  { id: 'practice', label: 'Practice', shortLabel: 'Practice', icon: Layers },
  { id: 'notebook', label: 'Notebook', shortLabel: 'Notebook', icon: Bookmark },
];

export function App() {
  const initialRoute = useMemo(() => readInitialRoute(), []);
  const [branches, setBranches] = useState<BranchItem[]>(BRANCHES);
  const [activeSection, setActiveSection] = useState<WorkspaceSection>(initialRoute.tab);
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
  const [searchOpen, setSearchOpen] = useState(false);
  const [formulasOpen, setFormulasOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [placementOpen, setPlacementOpen] = useState(false);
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

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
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
      themeMeta.setAttribute('content', resolvedTheme === 'dark' ? '#071322' : '#d4ebfa');
    }
    savePreferences(preferences);
  }, [preferences, resolvedTheme]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.location.protocol.startsWith('http')) {
      return;
    }
    try {
      const params = new URLSearchParams();
      if (activeSection !== 'courses') {
        params.set('tab', activeSection);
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
  }, [activeSection, curriculumView, activePathway, selectedBranch, selectedSectionId]);

  useEffect(() => {
    saveMasteryState(mastery);
  }, [mastery]);

  useEffect(() => {
    saveNotebook(notebook);
  }, [notebook]);

  const masterySummary = useMemo(() => getMasterySummary(mastery), [mastery]);
  const dueCount = useMemo(() => getDueReviewSections(mastery).length, [mastery]);
  const overallPercent =
    masterySummary.totalSections > 0
      ? Math.round((masterySummary.masteredSections / masterySummary.totalSections) * 100)
      : 0;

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
    setActiveSection('courses');
    setSelectedBranch(branch);
    setSelectedSectionId(sectionId ?? null);
  }

  function goHome() {
    setActiveSection('courses');
    setSelectedBranch(null);
    setSelectedSectionId(null);
  }

  return (
    <div className="min-h-screen lg:p-3">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <div className="aero-frame mx-auto flex min-h-screen max-w-[1400px] flex-col overflow-hidden lg:h-[calc(100vh-1.5rem)] lg:min-h-0 lg:flex-row lg:rounded-3xl">
        <aside
          aria-label="Primary navigation"
          className="aero-rail hidden border-r aero-divider p-3.5 lg:flex lg:w-60 lg:shrink-0 lg:flex-col lg:gap-5"
        >
          <button
            type="button"
            onClick={goHome}
            aria-label="Algebrain home"
            className="flex min-h-11 items-center gap-2.5 rounded-xl px-1.5 text-left cursor-pointer"
          >
            <AlgebrainLogo size={34} />
            <span className="text-lg font-extrabold tracking-tight aero-ink" translate="no">
              Algebrain
            </span>
          </button>

          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Search topics"
            className="aero-btn-glass flex min-h-11 w-full items-center justify-between gap-2 rounded-xl px-3 text-sm font-medium aero-muted cursor-pointer"
          >
            <span className="inline-flex items-center gap-2">
              <Search className="h-4 w-4 aero-accent" aria-hidden="true" />
              Search…
            </span>
            <kbd className="aero-subtle rounded-md border px-1.5 py-0.5 font-mono text-[11px] aero-muted">
              Ctrl K
            </kbd>
          </button>

          <nav aria-label="Workspace" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isCurrent = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={isCurrent ? 'page' : undefined}
                  onClick={() => setActiveSection(item.id)}
                  className="aero-nav-item flex min-h-11 w-full items-center justify-between gap-2 px-3 py-2 text-sm font-semibold cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Icon
                      className={`h-4 w-4 shrink-0 ${isCurrent ? 'aero-accent' : 'opacity-75'}`}
                      aria-hidden="true"
                    />
                    {item.label}
                  </span>
                  {item.id === 'notebook' && dueCount > 0 && (
                    <span className="aero-callout-amber aero-amber-text rounded-md border px-1.5 py-0.5 text-[11px] font-bold tabular-nums">
                      {dueCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="mt-auto space-y-4 border-t aero-divider pt-4">
            <div className="space-y-1.5 px-1.5">
              <div className="flex items-baseline justify-between text-xs font-semibold tabular-nums">
                <span className="aero-muted">
                  <strong className="aero-ink">
                    {formatNumber(masterySummary.masteredSections)}
                  </strong>
                  /{formatNumber(masterySummary.totalSections)} mastered
                </span>
                {masterySummary.totalXp > 0 && (
                  <span className="aero-emerald">{formatNumber(masterySummary.totalXp)} XP</span>
                )}
              </div>
              <div className="aero-track h-1.5 w-full overflow-hidden rounded-full">
                <div
                  className="h-full rounded-full bg-[#0f766e]"
                  style={{ width: `${overallPercent}%` }}
                />
              </div>
            </div>

            <div className="flex flex-col gap-0.5">
              <button
                type="button"
                onClick={() => setPlacementOpen(true)}
                className="aero-ghost-btn flex min-h-11 w-full items-center gap-2.5 rounded-xl px-3 text-sm font-medium cursor-pointer"
              >
                <Compass className="h-4 w-4 shrink-0 opacity-75" aria-hidden="true" />
                Placement check
              </button>
              <button
                type="button"
                onClick={() => setFormulasOpen(true)}
                aria-label="Formula and mnemonic sheet"
                className="aero-ghost-btn flex min-h-11 w-full items-center gap-2.5 rounded-xl px-3 text-sm font-medium cursor-pointer"
              >
                <BookMarked className="h-4 w-4 shrink-0 opacity-75" aria-hidden="true" />
                Formulas
              </button>
              <button
                type="button"
                onClick={() => setSettingsOpen(true)}
                aria-label="Display settings"
                className="aero-ghost-btn flex min-h-11 w-full items-center gap-2.5 rounded-xl px-3 text-sm font-medium cursor-pointer"
              >
                <SlidersHorizontal className="h-4 w-4 shrink-0 opacity-75" aria-hidden="true" />
                Display
              </button>
            </div>
          </div>
        </aside>

        <header className="aero-rail flex items-center justify-between gap-2 border-b aero-divider px-3 py-2.5 lg:hidden">
          <button
            type="button"
            onClick={goHome}
            aria-label="Algebrain home"
            className="flex min-h-11 items-center gap-2 rounded-xl pr-2 text-left cursor-pointer"
          >
            <AlgebrainLogo size={30} />
            <span className="text-base font-extrabold tracking-tight aero-ink" translate="no">
              Algebrain
            </span>
          </button>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search topics"
              className="aero-ghost-btn inline-flex h-11 w-11 items-center justify-center rounded-xl cursor-pointer"
            >
              <Search className="h-4 w-4 aero-accent" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setFormulasOpen(true)}
              aria-label="Formula and mnemonic sheet"
              className="aero-ghost-btn inline-flex h-11 w-11 items-center justify-center rounded-xl cursor-pointer"
            >
              <BookMarked className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              aria-label="Display settings"
              className="aero-ghost-btn inline-flex h-11 w-11 items-center justify-center rounded-xl cursor-pointer"
            >
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </header>

        <main
          id="main-content"
          tabIndex={-1}
          className="aero-canvas min-w-0 flex-1 overflow-y-auto p-4 pb-24 outline-none sm:p-6 sm:pb-24 lg:px-6 lg:py-7 lg:pb-8"
        >
          {activeSection === 'courses' &&
            (selectedBranch ? (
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
              <div className="space-y-5">
                <header className="flex flex-wrap items-center justify-between gap-3">
                  <h1 className="text-2xl font-extrabold aero-ink">Courses</h1>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setPlacementOpen(true)}
                      className="aero-btn-primary inline-flex min-h-11 items-center rounded-xl px-4 py-2 text-xs font-semibold lg:hidden cursor-pointer"
                    >
                      Placement check
                    </button>

                    <div
                      role="group"
                      aria-label="Course view"
                      className="aero-tab-list inline-flex gap-1 rounded-xl p-1"
                    >
                      <button
                        type="button"
                        onClick={() => setCurriculumView('catalog')}
                        data-selected={curriculumView === 'catalog' ? '' : undefined}
                        className="aero-tab min-h-10 rounded-lg px-3.5 py-1.5 text-xs font-semibold cursor-pointer"
                      >
                        Catalog
                      </button>
                      <button
                        type="button"
                        onClick={() => setCurriculumView('skill-tree')}
                        data-selected={curriculumView === 'skill-tree' ? '' : undefined}
                        className="aero-tab min-h-10 rounded-lg px-3.5 py-1.5 text-xs font-semibold cursor-pointer"
                      >
                        Skill tree
                      </button>
                    </div>
                  </div>
                </header>

                {curriculumView === 'skill-tree' ? (
                  <SkillTreeView branches={branches} onOpenBranch={openBranch} />
                ) : (
                  <section aria-label="Course branches" className="space-y-5">
                    <div className="aero-no-scrollbar flex flex-nowrap items-center gap-1.5 overflow-x-auto lg:overflow-visible">
                      <button
                        type="button"
                        data-active={activePathway === 'all'}
                        onClick={() => setActivePathway('all')}
                        className="aero-chip min-h-11 shrink-0 whitespace-nowrap rounded-full px-2.5 py-1.5 text-xs font-semibold tabular-nums cursor-pointer"
                      >
                        All ({branches.length})
                      </button>
                      {PATHWAYS.map((pathway) => {
                        const count = branches.filter((b) => b.pathway === pathway.id).length;
                        return (
                          <button
                            key={pathway.id}
                            type="button"
                            data-active={activePathway === pathway.id}
                            onClick={() => setActivePathway(pathway.id)}
                            className="aero-chip min-h-11 shrink-0 whitespace-nowrap rounded-full px-2.5 py-1.5 text-xs font-semibold tabular-nums cursor-pointer"
                          >
                            {pathway.label} ({count})
                          </button>
                        );
                      })}
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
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

                              <div className="aero-formula-strip mt-auto overflow-x-auto px-3 py-2 text-center aero-ink">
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
              </div>
            ))}

          {activeSection === 'mental-math' && <MentalMathDojo />}

          {activeSection === 'practice' && (
            <PracticeHub
              branches={branches}
              onQueueReviewBranches={handleQueueReviewBranches}
              onOpenBranch={openBranch}
            />
          )}

          {activeSection === 'notebook' && (
            <NotebookHub
              branches={branches}
              mastery={mastery}
              notebook={notebook}
              onOpenSection={openBranch}
              onCompleteFocusSession={(mins) =>
                setNotebook((prev) => recordFocusSession(prev, mins))
              }
            />
          )}
        </main>
      </div>

      <nav
        aria-label="Mobile navigation"
        className="aero-mobile-nav fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t aero-divider lg:hidden"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isCurrent = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-current={isCurrent ? 'page' : undefined}
              onClick={() => setActiveSection(item.id)}
              className="aero-mobile-tab relative flex min-h-14 flex-col items-center justify-center gap-0.5 px-1 text-[11px] font-semibold cursor-pointer"
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{item.shortLabel}</span>
              {item.id === 'notebook' && dueCount > 0 && (
                <span className="aero-callout-amber aero-amber-text absolute top-1.5 right-3 rounded-full border px-1.5 text-[10px] font-bold leading-tight tabular-nums">
                  {dueCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <SearchPalette
        open={searchOpen}
        onOpenChange={setSearchOpen}
        branches={branches}
        onSelectBranch={openBranch}
      />
      <FormulaDrawer open={formulasOpen} onOpenChange={setFormulasOpen} />
      <SettingsDialog
        open={settingsOpen}
        onOpenChange={setSettingsOpen}
        preferences={preferences}
        onChange={setPreferences}
        runtimeTarget={runtimeTarget}
        mastery={mastery}
        onImportMastery={setMastery}
      />
      <PlacementDialog
        open={placementOpen}
        onOpenChange={setPlacementOpen}
        branches={branches}
        onOpenBranch={openBranch}
      />
    </div>
  );
}

export default App;
