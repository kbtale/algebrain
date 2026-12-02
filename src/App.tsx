import { useEffect, useMemo, useState } from 'react';
import { Button } from '@ui-sdk/react/button';
import { Tabs, TabsList, TabsPanel, TabsTab } from '@ui-sdk/react/tabs';
import {
  BookOpen,
  Brain,
  Calculator,
  Compass,
  FlaskConical,
  GitBranch,
  Globe,
  LayoutGrid,
  Monitor,
  Sparkles,
  Zap,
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
import { MathBlock } from './components/MathBlock';
import { SearchPalette } from './components/SearchPalette';
import { SettingsDialog } from './components/SettingsDialog';
import { SkillTreeView } from './components/SkillTreeView';
import { PlacementDialog } from './components/PlacementDialog';
import { BranchExplorer } from './components/BranchExplorer';

type WorkspaceTab = 'curriculum' | 'mental-math' | 'labs' | 'calculator';
type CurriculumViewMode = 'catalog' | 'skill-tree';

export function App() {
  const [branches, setBranches] = useState<BranchItem[]>(BRANCHES);
  const [workspaceTab, setWorkspaceTab] = useState<WorkspaceTab>('curriculum');
  const [curriculumView, setCurriculumView] = useState<CurriculumViewMode>('catalog');
  const [activePathway, setActivePathway] = useState<'all' | PathwayId>('all');
  const [selectedBranch, setSelectedBranch] = useState<BranchItem | null>(null);
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(null);
  const [preferences, setPreferences] = useState<UserPreferences>(() => loadPreferences());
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
    const root = document.documentElement;
    root.dataset.highClarity = String(preferences.highClarity);
    root.dataset.reducedMotion = String(preferences.reducedMotion);
    root.style.setProperty('--aero-bg-url', `url("${import.meta.env.BASE_URL}images/aero_bg.webp")`);
    savePreferences(preferences);
  }, [preferences]);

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
    <div className="min-h-screen px-3 py-4 sm:px-6 sm:py-6">
      <div className="aero-shell mx-auto max-w-7xl rounded-3xl p-4 sm:p-6 lg:p-8">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-sky-900/10 pb-5">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setWorkspaceTab('curriculum');
                setSelectedBranch(null);
                setSelectedSectionId(null);
              }}
              aria-label="Algebrain home"
              className="aero-btn-primary flex h-11 w-11 items-center justify-center rounded-2xl text-lg font-bold shadow-md cursor-pointer"
            >
              <span aria-hidden="true">f(x)</span>
            </button>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight text-[#0b1f33] sm:text-2xl">
                  Algebrain
                </h1>
                <span className="inline-flex items-center gap-1 rounded-full border border-sky-900/15 bg-white/80 px-2.5 py-0.5 text-xs font-semibold text-[#0369a1]">
                  {runtimeTarget === 'desktop' ? (
                    <>
                      <Monitor className="h-3 w-3" aria-hidden="true" />
                      Desktop
                    </>
                  ) : (
                    <>
                      <Globe className="h-3 w-3" aria-hidden="true" />
                      Web
                    </>
                  )}
                </span>
              </div>
              <p className="text-xs font-medium text-[#2d4a66] sm:text-sm">
                Conceptual mastery and rapid mental mathematics
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <SearchPalette branches={branches} onSelectBranch={openBranch} />
            <SettingsDialog
              preferences={preferences}
              onChange={setPreferences}
              runtimeTarget={runtimeTarget}
            />
          </div>
        </header>

        <Tabs
          value={workspaceTab}
          onValueChange={(next) => {
            if (next) {
              setWorkspaceTab(next as WorkspaceTab);
            }
          }}
          className="mt-6"
        >
          <TabsList
            aria-label="Algebrain workspace"
            className="flex flex-wrap gap-2 rounded-2xl border border-sky-900/12 bg-white/65 p-1.5"
          >
            <TabsTab
              value="curriculum"
              className="inline-flex min-h-10 items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold text-[#2d4a66] transition-colors cursor-pointer hover:bg-white/80 data-selected:bg-[#0284c7] data-selected:text-white data-selected:shadow-sm"
            >
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              Curriculum
            </TabsTab>
            <TabsTab
              value="mental-math"
              className="inline-flex min-h-10 items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold text-[#2d4a66] transition-colors cursor-pointer hover:bg-white/80 data-selected:bg-[#0284c7] data-selected:text-white data-selected:shadow-sm"
            >
              <Zap className="h-4 w-4" aria-hidden="true" />
              Mental Math Dojo
            </TabsTab>
            <TabsTab
              value="labs"
              className="inline-flex min-h-10 items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold text-[#2d4a66] transition-colors cursor-pointer hover:bg-white/80 data-selected:bg-[#0284c7] data-selected:text-white data-selected:shadow-sm"
            >
              <FlaskConical className="h-4 w-4" aria-hidden="true" />
              Visual Labs
            </TabsTab>
            <TabsTab
              value="calculator"
              className="inline-flex min-h-10 items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold text-[#2d4a66] transition-colors cursor-pointer hover:bg-white/80 data-selected:bg-[#0284c7] data-selected:text-white data-selected:shadow-sm"
            >
              <Calculator className="h-4 w-4" aria-hidden="true" />
              Calculator
            </TabsTab>
          </TabsList>

          <TabsPanel value="curriculum" className="mt-6 space-y-6">
            {selectedBranch ? (
              <BranchExplorer
                key={`${selectedBranch.slug}:${selectedSectionId ?? 'first'}`}
                branch={selectedBranch}
                initialSectionId={selectedSectionId}
                onBack={() => {
                  setSelectedBranch(null);
                  setSelectedSectionId(null);
                }}
                onNavigateBranch={openBranch}
              />
            ) : (
              <>
                <section className="aero-pane grid gap-6 rounded-2xl p-5 sm:p-6 lg:grid-cols-[1.25fr_1fr] lg:items-center">
                  <div className="min-w-0 space-y-3.5">
                    <div className="inline-flex items-center gap-1.5 rounded-full bg-sky-100 px-3 py-1 text-xs font-semibold text-[#0369a1]">
                      <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                      29 Branches, 58 Chapters, 116 Lessons
                    </div>
                    <h2 className="text-2xl font-bold tracking-tight text-[#0b1f33] sm:text-3xl">
                      Understand why formulas work, then calculate them fast in your head.
                    </h2>
                    <p className="max-w-2xl text-sm leading-relaxed text-[#2d4a66] sm:text-base">
                      Every branch pairs clear mathematical derivations with structural shortcuts,
                      mnemonics, and active practice from arithmetic foundations through multivariable
                      calculus, linear algebra, and game theory.
                    </p>
                    <div className="flex flex-wrap items-center gap-2.5 pt-1">
                      <PlacementDialog branches={branches} onOpenBranch={openBranch} />
                      <Button
                        onClick={() =>
                          setCurriculumView((mode) =>
                            mode === 'catalog' ? 'skill-tree' : 'catalog',
                          )
                        }
                        className="aero-btn-glass inline-flex min-h-10 items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold cursor-pointer"
                      >
                        {curriculumView === 'catalog' ? (
                          <>
                            <GitBranch className="h-4 w-4 text-[#0369a1]" aria-hidden="true" />
                            Explore Skill Tree
                          </>
                        ) : (
                          <>
                            <LayoutGrid className="h-4 w-4 text-[#0369a1]" aria-hidden="true" />
                            Show Branch Catalog
                          </>
                        )}
                      </Button>
                    </div>
                  </div>

                  <div className="min-w-0 rounded-2xl border border-sky-900/15 bg-gradient-to-br from-sky-50/95 via-white to-teal-50/90 p-4 shadow-sm sm:p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold tracking-wide text-[#0369a1] uppercase">
                      <span className="inline-flex items-center gap-1.5">
                        <Brain className="h-3.5 w-3.5" aria-hidden="true" />
                        Algebraic Mental Trick
                      </span>
                      <span className="text-[#0f766e]">Difference of Squares</span>
                    </div>
                    <div className="mt-3 overflow-x-auto rounded-xl bg-white/90 px-3 py-2.5 text-center shadow-inner">
                      <MathBlock
                        expression="47 \times 53 = (50 - 3)(50 + 3) = 50^2 - 3^2 = 2491"
                        display
                        className="text-sm text-[#0b1f33] sm:text-base"
                      />
                    </div>
                    <p className="mt-2.5 text-xs leading-relaxed text-[#2d4a66]">
                      Spotting the midpoint 50 turns a two-digit multiplication into one square minus
                      another in under two seconds.
                    </p>
                  </div>
                </section>

                {curriculumView === 'skill-tree' ? (
                  <SkillTreeView branches={branches} onOpenBranch={openBranch} />
                ) : (
                  <section aria-label="Filter by learning pathway" className="space-y-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        onClick={() => setActivePathway('all')}
                        className={`min-h-10 rounded-xl px-3.5 py-2 text-sm font-semibold cursor-pointer ${
                          activePathway === 'all' ? 'aero-btn-primary' : 'aero-btn-glass'
                        }`}
                      >
                        All Branches ({branches.length})
                      </Button>
                      {PATHWAYS.map((pathway) => {
                        const count = branches.filter((b) => b.pathway === pathway.id).length;
                        const active = activePathway === pathway.id;
                        return (
                          <Button
                            key={pathway.id}
                            onClick={() => setActivePathway(pathway.id)}
                            className={`min-h-10 rounded-xl px-3.5 py-2 text-sm font-semibold cursor-pointer ${
                              active ? 'aero-btn-primary' : 'aero-btn-glass'
                            }`}
                          >
                            {pathway.label} ({count})
                          </Button>
                        );
                      })}
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                      {filteredBranches.map((branch) => {
                        const pathway = PATHWAYS.find((p) => p.id === branch.pathway);
                        const curriculum = CURRICULUM_BY_SLUG[branch.slug];
                        const sectionCount =
                          curriculum?.chapters.reduce((sum, ch) => sum + ch.sections.length, 0) ?? 0;

                        return (
                          <button
                            key={branch.slug}
                            type="button"
                            onClick={() => openBranch(branch)}
                            className="aero-card group flex min-w-0 flex-col overflow-hidden rounded-2xl text-left cursor-pointer"
                          >
                            <div className="relative h-40 w-full overflow-hidden bg-slate-900">
                              <img
                                src={branch.imageUrl}
                                alt={branch.name}
                                loading="lazy"
                                className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                              />
                              <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#0b1f33]/75 to-transparent" />
                              <span className="absolute top-3 left-3 rounded-full bg-white/92 px-2.5 py-0.5 text-xs font-semibold text-[#0b1f33] shadow-sm">
                                {pathway?.label}
                              </span>
                              <span className="absolute right-3 bottom-3 rounded-full bg-sky-600/95 px-2.5 py-0.5 text-xs font-semibold text-white">
                                Tier {curriculum?.tier ?? 1} · {sectionCount} lessons
                              </span>
                            </div>

                            <div className="flex flex-1 flex-col gap-3 p-5">
                              <div>
                                <h3 className="text-base font-bold text-[#0b1f33] group-hover:text-[#0369a1]">
                                  {branch.name}
                                </h3>
                                <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-[#2d4a66]">
                                  {branch.description}
                                </p>
                              </div>

                              <div className="mt-auto overflow-x-auto rounded-xl border border-sky-900/10 bg-sky-50/75 px-3 py-2 text-center">
                                <MathBlock expression={branch.formula} className="text-sm text-[#0b1f33]" />
                              </div>

                              <div className="flex items-start gap-1.5 text-xs font-medium text-[#0f766e]">
                                <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                <span>{branch.mentalHook}</span>
                              </div>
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

          <TabsPanel value="mental-math" className="mt-6">
            <section className="aero-pane rounded-2xl p-6 sm:p-8">
              <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-[#0f766e] uppercase">
                <Zap className="h-4 w-4" aria-hidden="true" />
                Mental Calculation & Mnemonics
              </div>
              <h2 className="mt-2 text-2xl font-bold text-[#0b1f33]">
                Rapid Mental Calculation Dojo
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#2d4a66]">
                Train structural arithmetic and higher-math shortcuts with full algebraic proofs
                and timed fluency practice. Preview key identities right now:
              </p>
              <div className="mt-5 grid gap-4 md:grid-cols-3">
                <div className="rounded-xl border border-sky-900/12 bg-white/90 p-4">
                  <div className="text-xs font-semibold text-[#0369a1] uppercase">Squaring Ending in 5</div>
                  <MathBlock expression="(10n + 5)^2 = 100n(n+1) + 25" display className="mt-2 text-sm" />
                  <p className="mt-2 text-xs text-[#2d4a66]">
                    For 65 squared: compute 6 x 7 = 42, then append 25 to get 4225.
                  </p>
                </div>
                <div className="rounded-xl border border-sky-900/12 bg-white/90 p-4">
                  <div className="text-xs font-semibold text-[#0369a1] uppercase">Percentage Symmetry</div>
                  <MathBlock expression="x\%\text{ of }y = y\%\text{ of }x" display className="mt-2 text-sm" />
                  <p className="mt-2 text-xs text-[#2d4a66]">
                    Compute 18% of 50 as 50% of 18 = 9 immediately.
                  </p>
                </div>
                <div className="rounded-xl border border-sky-900/12 bg-white/90 p-4">
                  <div className="text-xs font-semibold text-[#0369a1] uppercase">Fast Square Root Estimate</div>
                  <MathBlock expression="\sqrt{a^2 + r} \approx a + \frac{r}{2a}" display className="mt-2 text-sm" />
                  <p className="mt-2 text-xs text-[#2d4a66]">
                    Estimate sqrt(52) as 7 + 3/14 = 7.214 (actual 7.211).
                  </p>
                </div>
              </div>
            </section>
          </TabsPanel>

          <TabsPanel value="labs" className="mt-6">
            <section className="aero-pane rounded-2xl p-6 sm:p-8">
              <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-[#0369a1] uppercase">
                <FlaskConical className="h-4 w-4" aria-hidden="true" />
                Interactive Sandboxes
              </div>
              <h2 className="mt-2 text-2xl font-bold text-[#0b1f33]">Visual Math Labs</h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#2d4a66]">
                Explore mathematical relationships visually across functions, calculus tangents and
                integrals, the trigonometric unit circle, 2x2 linear transformations, and
                probability distributions.
              </p>
            </section>
          </TabsPanel>

          <TabsPanel value="calculator" className="mt-6">
            <section className="aero-pane rounded-2xl p-6 sm:p-8">
              <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-[#0369a1] uppercase">
                <Calculator className="h-4 w-4" aria-hidden="true" />
                Calculation Suite
              </div>
              <h2 className="mt-2 text-2xl font-bold text-[#0b1f33]">
                Scientific & Symbolic Scratchpad
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#2d4a66]">
                Evaluate expressions with live KaTeX previews, exact rational fractions, and
                step-by-step verification alongside any lesson or mental drill.
              </p>
            </section>
          </TabsPanel>
        </Tabs>
      </div>
    </div>
  );
}

export default App;
