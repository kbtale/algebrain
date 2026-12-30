import { LabLibrary } from './components/Labs';
import { useEffect, useMemo, useState } from 'react';
import {
  BookMarked,
  Search,
  Settings,
  Sun,
  Compass,
  BookOpen,
  Layers,
  NotebookPen,
} from 'lucide-react';
import { Button } from '@ui-sdk/react/button';
import { Today, getResume, rememberLesson } from './components/Today';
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
import { pluralize } from './lib/format';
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

type WorkspaceSection = 'today' | 'courses' | 'mental-math' | 'practice' | 'notebook';
type CurriculumViewMode = 'catalog' | 'labs' | 'skill-tree';

interface InitialRouteState {
  tab: WorkspaceSection;
  view: CurriculumViewMode;
  pathway: 'all' | PathwayId;
  branchSlug: string | null;
  sectionId: string | null;
}

const VALID_PATHWAYS = new Set<PathwayId>(PATHWAYS.map((p) => p.id));

function parseTabParam(raw: string | null): WorkspaceSection {
  if (raw === 'today') return 'today';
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
  if (!params.size) {
    const resume = getResume();
    return {
      tab: resume ? 'today' : 'courses',
      view: 'catalog',
      pathway: 'all',
      branchSlug: resume ? null : 'geometry',
      sectionId: resume ? null : 'geo-1-2',
    };
  }
  const rawView = params.get('view');
  const rawPathway = params.get('pathway');
  const rawBranch = params.get('branch');
  const rawSection = params.get('section');

  return {
    tab: parseTabParam(params.get('tab')),
    view: rawView === 'skill-tree' || rawView === 'labs' ? rawView : 'catalog',
    pathway:
      rawPathway && VALID_PATHWAYS.has(rawPathway as PathwayId) ? (rawPathway as PathwayId) : 'all',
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

const NAV_ITEMS = [
  { id: 'today', label: 'Today', icon: Sun },
  { id: 'courses', label: 'Explore', icon: Compass },
  { id: 'learn', label: 'Learn', icon: BookOpen },
  { id: 'practice', label: 'Practice', icon: Layers },
  { id: 'notebook', label: 'Notebook', icon: NotebookPen },
] as const;

export function App() {
  const initialRoute = useMemo(() => readInitialRoute(), []);
  const [branches, setBranches] = useState<BranchItem[]>(BRANCHES);
  const [activeSection, setActiveSection] = useState<WorkspaceSection>(initialRoute.tab);
  const [curriculumView, setCurriculumView] = useState<CurriculumViewMode>(initialRoute.view);
  const [activePathway, setActivePathway] = useState<'all' | PathwayId>(initialRoute.pathway);
  const [selectedBranch, setSelectedBranch] = useState<BranchItem | null>(() =>
    initialRoute.branchSlug
      ? (BRANCHES.find((b) => b.slug === initialRoute.branchSlug) ?? null)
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
    root.style.setProperty(
      '--aero-bg-url',
      `url("${import.meta.env.BASE_URL}images/aero_bg.webp")`,
    );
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
          if (curriculumView !== 'catalog') {
            params.set('view', curriculumView);
          }
          if (activePathway !== 'all') {
            params.set('pathway', activePathway);
          }
        }
      }
      if (!params.size) params.set('tab', 'courses');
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
  useEffect(() => {
    if (selectedBranch && activeSection === 'courses') {
      rememberLesson(selectedBranch.slug, selectedSectionId);
    }
    document.documentElement.scrollTop = 0;
  }, [selectedBranch, selectedSectionId, activeSection]);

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

  const destination =
    activeSection === 'courses' && selectedBranch
      ? 'learn'
      : activeSection === 'mental-math'
        ? 'practice'
        : activeSection;

  function navigate(id: (typeof NAV_ITEMS)[number]['id']) {
    if (id === 'learn') {
      const resume = getResume();
      const branch = branches.find((b) => b.slug === (resume?.branchSlug ?? 'geometry'));
      if (branch) openBranch(branch, resume?.sectionId ?? 'geo-1-2');
      return;
    }
    setSelectedBranch(null);
    setSelectedSectionId(null);
    setActiveSection(id);
  }

  return (
    <div className="workspace">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <header className="sky-bar">
        <Button aria-label="Algebrain home" className="brand" onClick={() => navigate('today')}>
          <AlgebrainLogo />
          Algebrain
        </Button>
        <nav aria-label="Workspace">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
            <Button
              key={id}
              aria-current={destination === id ? 'page' : undefined}
              onClick={() => navigate(id)}
            >
              <Icon aria-hidden="true" size={20} />
              {label}
              {id === 'notebook' && dueCount > 0 && <sup>{dueCount}</sup>}
            </Button>
          ))}
        </nav>
        <div className="tools">
          <Button
            aria-label="Search topics"
            title="Search (Ctrl K)"
            onClick={() => setSearchOpen(true)}
          >
            <Search />
          </Button>
          <Button
            aria-label="Formula and mnemonic sheet"
            title="Formula explorer"
            onClick={() => setFormulasOpen(true)}
          >
            <BookMarked />
          </Button>
          <Button
            aria-label="Display settings"
            title="Display settings"
            onClick={() => setSettingsOpen(true)}
          >
            <Settings />
          </Button>
        </div>
      </header>
      <main
        id="main-content"
        tabIndex={-1}
        className={destination === 'learn' ? 'desk lesson' : 'desk'}
      >
        {activeSection === 'today' && (
          <Today
            mastery={mastery}
            summary={masterySummary}
            branches={branches}
            onOpen={openBranch}
            onPlacement={() => setPlacementOpen(true)}
            onPractice={() => navigate('practice')}
            onMental={() => setActiveSection('mental-math')}
          />
        )}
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
                    className="aero-btn-primary inline-flex min-h-11 items-center rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer"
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
                      Knowledge atlas
                    </button>
                    <Button
                      className="aero-tab min-h-10 rounded-lg px-3 text-xs font-semibold"
                      data-selected={curriculumView === 'labs' ? '' : undefined}
                      onClick={() => setCurriculumView('labs')}
                    >
                      Visual labs
                    </Button>
                  </div>
                </div>
              </header>

              {curriculumView === 'labs' ? (
                <LabLibrary
                  onCube={() =>
                    openBranch(
                      branches.find((b) => b.slug === 'geometry')!,
                      'geo-1-2',
                    )
                  }
                />
              ) : curriculumView === 'skill-tree' ? (
                <SkillTreeView mastery={mastery} branches={branches} onOpenBranch={openBranch} />
              ) : (
                <section aria-label="Course branches" className="space-y-5">
                  <div className="aero-no-scrollbar flex flex-nowrap items-center gap-1.5 overflow-x-auto flex-wrap">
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
                        curriculum?.chapters.reduce((sum, ch) => sum + ch.sections.length, 0) ?? 0;
                      const completion = getBranchCompletionPercent(mastery, branch.slug);

                      return (
                        <button
                          key={branch.slug}
                          type="button"
                          onClick={() => openBranch(branch)}
                          className="aero-card aero-branch-item flex min-w-0 flex-col overflow-hidden rounded-2xl text-left cursor-pointer"
                        >
                          <div className="aspect-[2.9] w-full overflow-hidden bg-slate-900">
                            <img
                              src={branch.imageUrl}
                              alt=""
                              width={640}
                              height={360}
                              loading={index < 6 ? 'eager' : 'lazy'}
                              fetchPriority={index < 6 ? 'high' : 'auto'}
                              className="h-full w-full object-cover"
                            />
                          </div>

                          <div className="flex w-full min-w-0 flex-1 flex-col gap-2.5 p-4">
                            <div className="text-xs font-medium aero-muted tabular-nums">
                              Tier {curriculum?.tier ?? 1},{' '}
                              {pluralize(sectionCount, 'lesson', 'lessons')}
                            </div>

                            <div className="min-w-0">
                              <h2 className="text-base font-bold aero-ink">{branch.name}</h2>
                            </div>

                            <div className="aero-formula-strip mt-auto overflow-x-auto px-3 py-2 text-center aero-ink">
                              <MathBlock expression={branch.formula} className="text-sm" />
                            </div>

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
            onMental={() => setActiveSection('mental-math')}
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
            onCompleteFocusSession={(mins) => setNotebook((prev) => recordFocusSession(prev, mins))}
          />
        )}
      </main>
      <SearchPalette
        open={searchOpen}
        onOpenChange={setSearchOpen}
        branches={branches}
        onSelectBranch={openBranch}
      />
      <FormulaDrawer
        onLesson={(entry) => {
          const branch = branches.find((b) => b.slug === entry.branchSlug);
          if (branch) openBranch(branch, entry.sectionId);
        }}
        open={formulasOpen}
        onOpenChange={setFormulasOpen}
      />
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
