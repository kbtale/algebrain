import { useEffect, useMemo, useState } from 'react';
import {
  BookMarked,
  BookOpen,
  ClipboardCheck,
  Home,
  Layers,
  Search,
  Settings,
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
import { pluralize } from './lib/format';
import { AlgebrainLogo } from './components/AlgebrainLogo';
import { HomeView, rememberLesson } from './components/HomeView';
import { MathBlock } from './components/MathBlock';
import { SearchPalette } from './components/SearchPalette';
import { SettingsDialog } from './components/SettingsDialog';
import { SkillTreeView } from './components/SkillTreeView';
import { PlacementDialog } from './components/PlacementDialog';
import { BranchExplorer } from './components/BranchExplorer';
import { FormulaDrawer } from './components/FormulaDrawer';
import { PracticeHub, type PracticeTab } from './components/PracticeHub';
import { ReviewHub } from './components/ReviewHub';
import { ActionButton } from './components/ui/ActionButton';
import { FilterChips } from './components/ui/FilterChips';
import { PageHeader } from './components/ui/PageHeader';
import { SegmentedGroup } from './components/ui/SegmentedControl';
import {
  loadNotebook,
  saveNotebook,
  saveSectionNote,
  toggleBookmark,
  type StudyNotebookState,
} from './lib/studyNotebook';

type WorkspaceSection = 'home' | 'courses' | 'practice' | 'review';
type CourseViewMode = 'catalog' | 'skill-tree';
type LessonInitialMode = 'learn' | 'practice' | 'lab';

interface InitialRouteState {
  tab: WorkspaceSection;
  view: CourseViewMode;
  pathway: 'all' | PathwayId;
  practiceMode: PracticeTab;
  branchSlug: string | null;
  sectionId: string | null;
}

const VALID_PATHWAYS = new Set<PathwayId>(PATHWAYS.map((p) => p.id));

function parsePracticeMode(rawTab: string | null, rawMode: string | null): PracticeTab {
  if (rawTab === 'mental-math' || rawMode === 'mental-math') return 'mental-math';
  if (rawMode === 'exams') return 'exams';
  return 'flashcards';
}

function parseTabParam(raw: string | null): WorkspaceSection {
  if (raw === 'courses') return 'courses';
  if (raw === 'practice' || raw === 'study-tools' || raw === 'mental-math') return 'practice';
  if (raw === 'review' || raw === 'notebook') return 'review';
  return 'home';
}

function readInitialRoute(): InitialRouteState {
  if (typeof window === 'undefined') {
    return {
      tab: 'home',
      view: 'catalog',
      pathway: 'all',
      practiceMode: 'mental-math',
      branchSlug: null,
      sectionId: null,
    };
  }
  const params = new URLSearchParams(window.location.search);
  if (!params.size) {
    return {
      tab: 'home',
      view: 'catalog',
      pathway: 'all',
      practiceMode: 'mental-math',
      branchSlug: null,
      sectionId: null,
    };
  }
  const rawTab = params.get('tab');
  const rawView = params.get('view');
  const rawPathway = params.get('pathway');
  const rawBranch = params.get('branch');
  const rawSection = params.get('section');
  const branchSlug = rawBranch && BRANCHES.some((b) => b.slug === rawBranch) ? rawBranch : null;

  return {
    tab: branchSlug && !rawTab ? 'courses' : parseTabParam(rawTab),
    view: rawView === 'skill-tree' ? 'skill-tree' : 'catalog',
    pathway:
      rawPathway && VALID_PATHWAYS.has(rawPathway as PathwayId) ? (rawPathway as PathwayId) : 'all',
    practiceMode: parsePracticeMode(rawTab, params.get('mode')),
    branchSlug,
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
  { id: 'home', label: 'Home', icon: Home },
  { id: 'courses', label: 'Courses', icon: BookOpen },
  { id: 'practice', label: 'Practice', icon: Layers },
  { id: 'review', label: 'Review', icon: ClipboardCheck },
] as const;

const COURSE_VIEW_OPTIONS = [
  { value: 'catalog', label: 'Catalog' },
  { value: 'skill-tree', label: 'Skill map' },
] as const;

export function App() {
  const initialRoute = useMemo(() => readInitialRoute(), []);
  const [branches, setBranches] = useState<BranchItem[]>(BRANCHES);
  const [activeSection, setActiveSection] = useState<WorkspaceSection>(initialRoute.tab);
  const [courseView, setCourseView] = useState<CourseViewMode>(initialRoute.view);
  const [activePathway, setActivePathway] = useState<'all' | PathwayId>(initialRoute.pathway);
  const [practiceTab, setPracticeTab] = useState<PracticeTab>(initialRoute.practiceMode);
  const [mentalInitialMode, setMentalInitialMode] = useState<'studio' | 'sprint'>('studio');
  const [selectedBranch, setSelectedBranch] = useState<BranchItem | null>(() =>
    initialRoute.branchSlug
      ? (BRANCHES.find((b) => b.slug === initialRoute.branchSlug) ?? null)
      : null,
  );
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(initialRoute.sectionId);
  const [lessonInitialMode, setLessonInitialMode] = useState<LessonInitialMode>('learn');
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
      themeMeta.setAttribute('content', resolvedTheme === 'dark' ? '#061221' : '#d4ebfa');
    }
    savePreferences(preferences);
  }, [preferences, resolvedTheme]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.location.protocol.startsWith('http')) {
      return;
    }
    try {
      const params = new URLSearchParams();
      if (activeSection === 'courses') {
        params.set('tab', 'courses');
        if (selectedBranch) {
          params.set('branch', selectedBranch.slug);
          if (selectedSectionId) {
            params.set('section', selectedSectionId);
          }
        } else {
          if (courseView !== 'catalog') {
            params.set('view', courseView);
          }
          if (activePathway !== 'all') {
            params.set('pathway', activePathway);
          }
        }
      } else if (activeSection === 'practice') {
        params.set('tab', 'practice');
        params.set('mode', practiceTab);
      } else if (activeSection === 'review') {
        params.set('tab', 'review');
      } else {
        params.set('tab', 'home');
      }
      const query = params.toString();
      const nextUrl = `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`;
      window.history.replaceState(null, '', nextUrl);
    } catch {
      return;
    }
  }, [activeSection, courseView, activePathway, practiceTab, selectedBranch, selectedSectionId]);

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

  const pathwayOptions = useMemo(
    () => [
      { value: 'all' as const, label: `All (${branches.length})` },
      ...PATHWAYS.map((pathway) => ({
        value: pathway.id,
        label: `${pathway.label} (${branches.filter((b) => b.pathway === pathway.id).length})`,
      })),
    ],
    [branches],
  );

  const filteredBranches = useMemo(() => {
    if (activePathway === 'all') {
      return branches;
    }
    return branches.filter((branch) => branch.pathway === activePathway);
  }, [branches, activePathway]);

  function openBranch(
    branch: BranchItem,
    sectionId?: string,
    initialMode: LessonInitialMode = 'learn',
  ) {
    setActiveSection('courses');
    setSelectedBranch(branch);
    setSelectedSectionId(sectionId ?? null);
    setLessonInitialMode(initialMode);
  }

  function navigate(id: WorkspaceSection) {
    setSelectedBranch(null);
    setSelectedSectionId(null);
    setLessonInitialMode('learn');
    setActiveSection(id);
  }

  function openMentalSprint() {
    setMentalInitialMode('sprint');
    setPracticeTab('mental-math');
    setSelectedBranch(null);
    setActiveSection('practice');
  }

  return (
    <div className="ds-shell">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <header className="ds-topbar">
        <button
          type="button"
          aria-label="Algebrain home"
          className="ds-brand"
          onClick={() => navigate('home')}
        >
          <AlgebrainLogo size={34} />
          <span translate="no">Algebrain</span>
        </button>

        <nav aria-label="Workspace" className="ds-nav">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              aria-current={activeSection === id ? 'page' : undefined}
              onClick={() => navigate(id)}
              className="ds-nav-item"
            >
              <Icon className="ds-nav-icon h-5 w-5" aria-hidden="true" />
              <span>{label}</span>
              {id === 'review' && dueCount > 0 && (
                <span className="ds-nav-badge">{dueCount}</span>
              )}
            </button>
          ))}
        </nav>

        <div className="ds-tools">
          <button
            type="button"
            aria-label="Search topics"
            title="Search (Ctrl K)"
            onClick={() => setSearchOpen(true)}
            className="ds-search-trigger"
          >
            <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="ds-search-label">Search…</span>
            <kbd className="ds-kbd">Ctrl K</kbd>
          </button>

          <ActionButton
            variant="icon"
            aria-label="Formula reference"
            title="Formulas"
            onClick={() => setFormulasOpen(true)}
          >
            <BookMarked className="h-5 w-5" aria-hidden="true" />
          </ActionButton>

          <ActionButton
            variant="icon"
            aria-label="Display settings"
            title="Display settings"
            onClick={() => setSettingsOpen(true)}
          >
            <Settings className="h-5 w-5" aria-hidden="true" />
          </ActionButton>
        </div>
      </header>

      <main id="main-content" tabIndex={-1} className="ds-sheet">
        {activeSection === 'home' && (
          <HomeView
            mastery={mastery}
            summary={masterySummary}
            branches={branches}
            onOpen={openBranch}
            onPlacement={() => setPlacementOpen(true)}
            onOpenMentalSprint={openMentalSprint}
            onOpenReview={() => navigate('review')}
          />
        )}

        {activeSection === 'courses' &&
          (selectedBranch ? (
            <BranchExplorer
              key={`${selectedBranch.slug}:${selectedSectionId ?? 'first'}:${lessonInitialMode}`}
              branch={selectedBranch}
              initialSectionId={selectedSectionId}
              initialMode={lessonInitialMode}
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
                setLessonInitialMode('learn');
              }}
              onNavigateBranch={(branch, sectionId) => openBranch(branch, sectionId, 'learn')}
            />
          ) : (
            <div className="space-y-6">
              <PageHeader
                title="Courses"
                meta={pluralize(branches.length, 'branch', 'branches')}
                actions={
                  <>
                    <ActionButton variant="secondary" onClick={() => setPlacementOpen(true)}>
                      Placement check
                    </ActionButton>
                    <SegmentedGroup
                      ariaLabel="Course view"
                      options={COURSE_VIEW_OPTIONS}
                      value={courseView}
                      onChange={setCourseView}
                    />
                  </>
                }
              />

              {courseView === 'skill-tree' ? (
                <SkillTreeView
                  mastery={mastery}
                  branches={branches}
                  onOpenBranch={(branch, sectionId) => openBranch(branch, sectionId, 'learn')}
                />
              ) : (
                <section aria-label="Course branches" className="space-y-6">
                  <FilterChips
                    ariaLabel="Filter by pathway"
                    options={pathwayOptions}
                    value={activePathway}
                    onChange={setActivePathway}
                  />

                  <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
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
                          className="ds-card ds-card-interactive ds-branch-item flex min-w-0 flex-col overflow-hidden text-left"
                        >
                          <div className="aspect-[2.4] w-full overflow-hidden bg-slate-900">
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

                          <div className="flex w-full min-w-0 flex-1 flex-col gap-3 p-4">
                            <div className="space-y-1">
                              <div className="text-xs font-semibold ds-muted tabular-nums">
                                Tier {curriculum?.tier ?? 1} ·{' '}
                                {pluralize(sectionCount, 'lesson', 'lessons')}
                              </div>
                              <h2 className="text-base font-bold ds-ink">{branch.name}</h2>
                            </div>

                            <div className="ds-formula-box mt-auto">
                              <MathBlock expression={branch.formula} className="text-sm" />
                            </div>

                            {completion > 0 && (
                              <div className="space-y-1 tabular-nums">
                                <div className="flex justify-between text-xs font-semibold ds-success">
                                  <span>Progress</span>
                                  <span>{completion}%</span>
                                </div>
                                <div className="ds-track">
                                  <div
                                    className="ds-track-fill"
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

        {activeSection === 'practice' && (
          <PracticeHub
            activeTab={practiceTab}
            onTabChange={(next) => {
              setPracticeTab(next);
              if (next !== 'mental-math') {
                setMentalInitialMode('studio');
              }
            }}
            mentalInitialMode={mentalInitialMode}
            branches={branches}
            onQueueReviewBranches={handleQueueReviewBranches}
            onOpenBranch={(branch) => openBranch(branch)}
          />
        )}

        {activeSection === 'review' && (
          <ReviewHub
            branches={branches}
            mastery={mastery}
            notebook={notebook}
            onOpenSection={(branch, sectionId) => openBranch(branch, sectionId, 'learn')}
            onStartPractice={() => navigate('practice')}
            onBrowseCourses={() => navigate('courses')}
          />
        )}
      </main>

      <SearchPalette
        open={searchOpen}
        onOpenChange={setSearchOpen}
        branches={branches}
        onSelectBranch={(branch, sectionId) => openBranch(branch, sectionId, 'learn')}
      />
      <FormulaDrawer
        onLesson={(entry) => {
          const branch = branches.find((b) => b.slug === entry.branchSlug);
          if (branch) openBranch(branch, entry.sectionId, 'learn');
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
        onOpenBranch={(branch) => openBranch(branch)}
      />
    </div>
  );
}

export default App;
