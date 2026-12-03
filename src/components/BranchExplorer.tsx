import { useMemo, useState } from 'react';
import { Button } from '@ui-sdk/react/button';
import { Tabs, TabsList, TabsPanel, TabsTab } from '@ui-sdk/react/tabs';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  CheckCircle2,
  FlaskConical,
  GitBranch,
  Lightbulb,
  NotebookPen,
  PenTool,
  Sparkles,
  Zap,
} from 'lucide-react';
import { PATHWAYS, type BranchItem, type PathwayId } from '../data/branches';
import {
  CURRICULUM_BY_SLUG,
  getPrerequisites,
  getUnlockedBranches,
  type LessonSection,
} from '../data/curriculum';
import { MathBlock } from './MathBlock';
import { PracticeSolver } from './PracticeSolver';
import { MathScratchpad } from './MathScratchpad';
import type { VisualLabId } from './VisualLabs';
import { masteryLevelLabel, type MasteryState } from '../lib/mastery';
import type { StudyNotebookState } from '../lib/studyNotebook';

interface BranchExplorerProps {
  branch: BranchItem;
  initialSectionId?: string | null;
  mastery: MasteryState;
  notebook: StudyNotebookState;
  onRecordProgress: (sectionId: string, outcome: 'success' | 'needs-review' | 'mastered') => void;
  onToggleBookmark: (sectionId: string) => void;
  onSaveNote: (sectionId: string, note: string) => void;
  onBack: () => void;
  onNavigateBranch: (branch: BranchItem, sectionId?: string) => void;
  onOpenLab?: (lab: VisualLabId) => void;
}

function labForPathway(pathway: PathwayId): VisualLabId {
  switch (pathway) {
    case 'geometry-trig':
      return 'unit-circle';
    case 'linear-cs':
      return 'matrix';
    case 'stats-decision':
      return 'probability';
    default:
      return 'calculus';
  }
}

export function BranchExplorer({
  branch,
  initialSectionId = null,
  mastery,
  notebook,
  onRecordProgress,
  onToggleBookmark,
  onSaveNote,
  onBack,
  onNavigateBranch,
  onOpenLab,
}: BranchExplorerProps) {
  const curriculum = CURRICULUM_BY_SLUG[branch.slug];
  const pathway = PATHWAYS.find((p) => p.id === branch.pathway);
  const prerequisites = useMemo(() => getPrerequisites(branch.slug), [branch.slug]);
  const unlocks = useMemo(() => getUnlockedBranches(branch.slug), [branch.slug]);

  const flatSections = useMemo(() => {
    if (!curriculum) return [] as Array<{ chapterTitle: string; section: LessonSection }>;
    return curriculum.chapters.flatMap((chapter) =>
      chapter.sections.map((section) => ({ chapterTitle: chapter.title, section })),
    );
  }, [curriculum]);

  const defaultSectionId =
    (initialSectionId && flatSections.some((item) => item.section.id === initialSectionId)
      ? initialSectionId
      : flatSections[0]?.section.id) ?? '';

  const [activeSectionId, setActiveSectionId] = useState<string>(defaultSectionId);
  const [lessonMode, setLessonMode] = useState<'learn' | 'practice'>('learn');
  const [showScratchpad, setShowScratchpad] = useState(false);

  const currentIdx = Math.max(
    0,
    flatSections.findIndex((item) => item.section.id === activeSectionId),
  );
  const currentEntry = flatSections[currentIdx] ?? flatSections[0];
  const prevEntry = currentIdx > 0 ? flatSections[currentIdx - 1] : null;
  const nextEntry = currentIdx + 1 < flatSections.length ? flatSections[currentIdx + 1] : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button
          onClick={onBack}
          className="aero-btn-glass inline-flex min-h-10 items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold text-[#0b1f33] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4 text-[#0369a1]" aria-hidden="true" />
          All Branches
        </Button>

        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
          {onOpenLab && (
            <Button
              onClick={() => onOpenLab(labForPathway(branch.pathway))}
              className="aero-btn-glass inline-flex min-h-9 items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold text-[#0369a1] cursor-pointer"
            >
              <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
              Open Visual Lab
            </Button>
          )}
          <span className="rounded-full bg-sky-100 px-3 py-1 text-[#0369a1]">
            {pathway?.label}
          </span>
          {curriculum && (
            <>
              <span className="rounded-full bg-white/90 px-3 py-1 text-[#0b1f33] border border-sky-900/12">
                Tier {curriculum.tier}
              </span>
              <span className="rounded-full bg-teal-50 px-3 py-1 text-[#0f766e] border border-teal-800/15">
                {curriculum.track}
              </span>
            </>
          )}
        </div>
      </div>

      <section className="aero-pane overflow-hidden rounded-2xl">
        <div className="grid gap-5 p-5 sm:p-6 lg:grid-cols-[240px_1fr] lg:items-center">
          <div className="h-40 overflow-hidden rounded-xl bg-slate-900 shadow-sm lg:h-44">
            <img
              src={branch.imageUrl}
              alt={branch.name}
              className="h-full w-full object-cover"
            />
          </div>

          <div className="min-w-0 space-y-3">
            <h2 className="text-2xl font-bold tracking-tight text-[#0b1f33] sm:text-3xl">
              {branch.name}
            </h2>
            <p className="text-sm leading-relaxed text-[#2d4a66] sm:text-base">
              {branch.description}
            </p>

            <div className="flex flex-wrap gap-4 pt-1 text-xs">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1 font-semibold text-[#2d4a66]">
                  <GitBranch className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
                  Prerequisites:
                </span>
                {prerequisites.length === 0 ? (
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-semibold text-emerald-800">
                    Entry point
                  </span>
                ) : (
                  prerequisites.map((pre) => (
                    <Button
                      key={pre.slug}
                      onClick={() => onNavigateBranch(pre)}
                      className="rounded-full border border-amber-500/40 bg-amber-50 px-2.5 py-0.5 font-semibold text-amber-900 hover:bg-amber-100 cursor-pointer"
                    >
                      {pre.name}
                    </Button>
                  ))
                )}
              </div>

              {unlocks.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-semibold text-[#2d4a66]">Unlocks:</span>
                  {unlocks.map((next) => (
                    <Button
                      key={next.slug}
                      onClick={() => onNavigateBranch(next)}
                      className="rounded-full border border-teal-600/35 bg-teal-50 px-2.5 py-0.5 font-semibold text-teal-900 hover:bg-teal-100 cursor-pointer"
                    >
                      {next.name}
                    </Button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {curriculum && currentEntry && (
        <div className="grid gap-6 lg:grid-cols-[310px_1fr] lg:items-start">
          <aside aria-label="Chapters and sections" className="aero-pane rounded-2xl p-4 space-y-4">
            <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-[#0369a1] uppercase">
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              Course Syllabus ({flatSections.length} Sections)
            </div>

            {curriculum.chapters.map((chapter, chIndex) => (
              <div key={chapter.id} className="space-y-2">
                <div className="text-xs font-bold text-[#0b1f33]">
                  Chapter {chIndex + 1}: {chapter.title}
                </div>
                <div className="space-y-1.5">
                  {chapter.sections.map((section) => {
                    const active = section.id === currentEntry.section.id;
                    const level = mastery.sections[section.id]?.level ?? 0;
                    return (
                      <button
                        key={section.id}
                        type="button"
                        onClick={() => setActiveSectionId(section.id)}
                        className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-xs font-semibold transition-colors cursor-pointer ${
                          active
                            ? 'aero-btn-primary text-white'
                            : 'border border-sky-900/10 bg-white/85 text-[#0b1f33] hover:border-sky-500/40 hover:bg-sky-50/70'
                        }`}
                      >
                        <span className="truncate">{section.title}</span>
                        {level > 0 && (
                          <span
                            className={`shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                              active
                                ? 'bg-white/25 text-white'
                                : level >= 3
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-sky-100 text-[#0369a1]'
                            }`}
                          >
                            {masteryLevelLabel(level)}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </aside>

          <article className="aero-pane min-w-0 space-y-5 rounded-2xl p-5 sm:p-7">
            <Tabs
              value={lessonMode}
              onValueChange={(val) => {
                if (val === 'learn' || val === 'practice') {
                  setLessonMode(val);
                }
              }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <TabsList
                  aria-label="Lesson mode"
                  className="inline-flex flex-wrap gap-1.5 rounded-xl border border-sky-900/12 bg-sky-50/70 p-1"
                >
                  <TabsTab
                    value="learn"
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold text-[#2d4a66] cursor-pointer data-selected:bg-[#0284c7] data-selected:text-white"
                  >
                    <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                    Learn & Derivation
                  </TabsTab>
                  <TabsTab
                    value="practice"
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold text-[#2d4a66] cursor-pointer data-selected:bg-[#0284c7] data-selected:text-white"
                  >
                    <PenTool className="h-3.5 w-3.5" aria-hidden="true" />
                    Practice & Step Solver
                  </TabsTab>
                </TabsList>

                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    onClick={() => onToggleBookmark(currentEntry.section.id)}
                    className={`inline-flex min-h-9 items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                      notebook.bookmarks.includes(currentEntry.section.id)
                        ? 'aero-btn-primary'
                        : 'aero-btn-glass'
                    }`}
                  >
                    <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                    {notebook.bookmarks.includes(currentEntry.section.id) ? 'Bookmarked' : 'Bookmark'}
                  </Button>
                  <Button
                    onClick={() => setShowScratchpad((s) => !s)}
                    className={`inline-flex min-h-9 items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                      showScratchpad ? 'aero-btn-primary' : 'aero-btn-glass'
                    }`}
                  >
                    <PenTool className="h-3.5 w-3.5" aria-hidden="true" />
                    {showScratchpad ? 'Hide Scratchpad' : 'Scratchpad'}
                  </Button>
                </div>
              </div>

              {showScratchpad && (
                <div className="mt-4 rounded-2xl border border-sky-900/12 bg-sky-50/70 p-4">
                  <MathScratchpad compact />
                </div>
              )}

              <TabsPanel value="learn" className="mt-5 space-y-5">
                <div className="border-b border-sky-900/10 pb-4">
                  <div className="text-xs font-semibold tracking-wide text-[#0369a1] uppercase">
                    {currentEntry.chapterTitle}
                  </div>
                  <h3 className="mt-1 text-xl font-bold text-[#0b1f33] sm:text-2xl">
                    {currentEntry.section.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#2d4a66]">
                    {currentEntry.section.summary}
                  </p>
                </div>

                <div className="overflow-x-auto rounded-2xl border border-sky-900/12 bg-sky-50/85 p-5 text-center">
                  <div className="mb-2 flex items-center justify-center gap-1.5 text-xs font-semibold tracking-wide text-[#0369a1] uppercase">
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    Core Identity
                  </div>
                  <MathBlock
                    expression={currentEntry.section.formula}
                    display
                    className="text-base text-[#0b1f33] sm:text-lg"
                  />
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="rounded-2xl border border-sky-900/12 bg-white/92 p-4">
                    <div className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold tracking-wide text-[#0369a1] uppercase">
                      <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
                      Why It Works (Intuition)
                    </div>
                    <p className="text-sm leading-relaxed text-[#0b1f33]">
                      {currentEntry.section.intuition}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-teal-800/18 bg-teal-50/85 p-4">
                    <div className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold tracking-wide text-[#0f766e] uppercase">
                      <Zap className="h-3.5 w-3.5" aria-hidden="true" />
                      Mental Speed Trick & Mnemonic
                    </div>
                    <p className="text-sm font-medium leading-relaxed text-[#0b1f33]">
                      {currentEntry.section.mentalTrick}
                    </p>
                  </div>
                </div>

                <div className="rounded-2xl border border-sky-900/12 bg-white/95 p-5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-[#0369a1] uppercase">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Worked Derivation
                  </div>
                  <p className="mt-2 text-sm font-semibold text-[#0b1f33]">
                    {currentEntry.section.workedExamplePrompt}
                  </p>
                  <ol className="mt-3 space-y-2 text-sm text-[#2d4a66]">
                    {currentEntry.section.workedSteps.map((step, index) => (
                      <li key={step} className="flex items-start gap-2.5">
                        <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sky-100 text-xs font-bold text-[#0369a1]">
                          {index + 1}
                        </span>
                        <span className="leading-relaxed text-[#0b1f33]">{step}</span>
                      </li>
                    ))}
                  </ol>
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="inline-flex items-center gap-2 rounded-xl border border-teal-800/20 bg-teal-50 px-3.5 py-2 text-sm font-bold text-[#0f766e]">
                      Result: {currentEntry.section.workedAnswer}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Button
                        onClick={() => onRecordProgress(currentEntry.section.id, 'mastered')}
                        className="aero-btn-glass inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-[#0f766e] cursor-pointer"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        {(mastery.sections[currentEntry.section.id]?.level ?? 0) >= 4
                          ? 'Mastered'
                          : 'Mark Mastered (+40 XP)'}
                      </Button>
                      <Button
                        onClick={() => setLessonMode('practice')}
                        className="aero-btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer"
                      >
                        <PenTool className="h-3.5 w-3.5" aria-hidden="true" />
                        Practice Similar Problems
                      </Button>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-sky-900/12 bg-white/90 p-4 space-y-2">
                  <label className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-[#0369a1] uppercase">
                    <NotebookPen className="h-3.5 w-3.5" aria-hidden="true" />
                    Personal Study Note & Custom Mnemonic
                  </label>
                  <textarea
                    aria-label="Personal study note for this section"
                    rows={2}
                    value={notebook.notes[currentEntry.section.id] ?? ''}
                    onChange={(e) => onSaveNote(currentEntry.section.id, e.target.value)}
                    placeholder="Jot down your own shortcut, memory hook, or reminder for this lesson..."
                    className="w-full rounded-xl border border-sky-900/15 bg-white px-3 py-2 text-xs text-[#0b1f33] focus:border-[#0284c7] focus:outline-none"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-sky-900/10 pt-4">
                  {prevEntry ? (
                    <Button
                      onClick={() => setActiveSectionId(prevEntry.section.id)}
                      className="aero-btn-glass inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      {prevEntry.section.title}
                    </Button>
                  ) : (
                    <span />
                  )}

                  {nextEntry && (
                    <Button
                      onClick={() => setActiveSectionId(nextEntry.section.id)}
                      className="aero-btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer"
                    >
                      Next: {nextEntry.section.title}
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Button>
                  )}
                </div>
              </TabsPanel>

              <TabsPanel value="practice" className="mt-5">
                <PracticeSolver
                  key={branch.slug}
                  branchSlug={branch.slug}
                  branchName={branch.name}
                  onSolved={() => onRecordProgress(currentEntry.section.id, 'success')}
                />
              </TabsPanel>
            </Tabs>
          </article>
        </div>
      )}
    </div>
  );
}
