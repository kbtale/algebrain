import { useMemo, useState } from 'react';
import { Button } from '@ui-sdk/react/button';
import { Tabs, TabsList, TabsPanel, TabsTab } from '@ui-sdk/react/tabs';
import { AlertTriangle, ArrowLeft, ArrowRight, CheckCircle2, Download, XCircle } from 'lucide-react';
import { PATHWAYS, type BranchItem } from '../data/branches';
import {
  CURRICULUM_BY_SLUG,
  getPrerequisites,
  getUnlockedBranches,
  type LessonSection,
} from '../data/curriculum';
import { downloadBranchCheatSheet } from '../lib/cheatSheet';
import { pluralize } from '../lib/format';
import { MathBlock } from './MathBlock';
import { PracticeSolver } from './PracticeSolver';
import { MathScratchpad } from './MathScratchpad';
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
  const [exampleLevel, setExampleLevel] = useState<'foundational' | 'challenge'>('foundational');
  const [conceptAnswers, setConceptAnswers] = useState<Record<string, number>>({});

  const currentIdx = Math.max(
    0,
    flatSections.findIndex((item) => item.section.id === activeSectionId),
  );
  const currentEntry = flatSections[currentIdx] ?? flatSections[0];
  const prevEntry = currentIdx > 0 ? flatSections[currentIdx - 1] : null;
  const nextEntry = currentIdx + 1 < flatSections.length ? flatSections[currentIdx + 1] : null;

  function selectSection(sectionId: string) {
    setActiveSectionId(sectionId);
    setExampleLevel('foundational');
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-sm">
          <button
            type="button"
            onClick={onBack}
            className="aero-ghost-btn inline-flex min-h-11 items-center gap-1.5 rounded-xl px-2.5 text-sm font-semibold aero-accent cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Courses
          </button>
          <span className="aero-muted" aria-hidden="true">
            /
          </span>
          <span className="font-semibold aero-ink">{branch.name}</span>
        </nav>

        <div className="text-xs font-medium aero-muted tabular-nums">
          {pathway?.label}
          {curriculum ? `, Tier ${curriculum.tier}, ${curriculum.track}` : ''}
        </div>
      </div>

      <section className="flex flex-col gap-4 border-b aero-divider pb-5 sm:flex-row sm:items-center">
        <div className="aspect-[16/9] w-full shrink-0 overflow-hidden rounded-xl bg-slate-900 sm:w-44">
          <img
            src={branch.imageUrl}
            alt={branch.name}
            width={640}
            height={360}
            className="h-full w-full object-cover"
          />
        </div>

        <div className="min-w-0 space-y-2">
          <h1 className="text-2xl font-extrabold aero-ink">{branch.name}</h1>
          <p className="max-w-3xl text-sm leading-relaxed aero-muted">{branch.description}</p>

          <div className="flex flex-wrap gap-x-5 gap-y-2 pt-0.5 text-xs">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-semibold aero-muted">Prerequisites:</span>
              {prerequisites.length === 0 ? (
                <span className="aero-emerald font-semibold">Entry point</span>
              ) : (
                prerequisites.map((pre) => (
                  <button
                    key={pre.slug}
                    type="button"
                    onClick={() => onNavigateBranch(pre)}
                    className="aero-chip min-h-9 rounded-full px-2.5 py-1 text-xs font-semibold cursor-pointer"
                  >
                    {pre.name}
                  </button>
                ))
              )}
            </div>

            {unlocks.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-semibold aero-muted">Unlocks:</span>
                {unlocks.map((next) => (
                  <button
                    key={next.slug}
                    type="button"
                    onClick={() => onNavigateBranch(next)}
                    className="aero-chip min-h-9 rounded-full px-2.5 py-1 text-xs font-semibold cursor-pointer"
                  >
                    {next.name}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {curriculum && currentEntry && (
        <div className="grid gap-6 lg:grid-cols-[270px_1fr] lg:items-start">
          <aside
            aria-label="Chapters and sections"
            className="min-w-0 space-y-4 lg:border-r lg:aero-divider lg:pr-5"
          >
            <div className="text-sm font-semibold aero-ink tabular-nums">
              Syllabus ({pluralize(flatSections.length, 'section', 'sections')})
            </div>

            {curriculum.chapters.map((chapter, chIndex) => (
              <div key={chapter.id} className="space-y-1.5">
                <div className="text-xs font-semibold aero-muted">
                  Chapter {chIndex + 1}: {chapter.title}
                </div>
                <div className="space-y-1">
                  {chapter.sections.map((section) => {
                    const active = section.id === currentEntry.section.id;
                    const level = mastery.sections[section.id]?.level ?? 0;
                    return (
                      <button
                        key={section.id}
                        type="button"
                        onClick={() => selectSection(section.id)}
                        className={`flex min-h-11 w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold cursor-pointer ${
                          active
                            ? 'aero-btn-primary'
                            : 'aero-row-btn border border-transparent aero-ink'
                        }`}
                      >
                        <span className="min-w-0 truncate">{section.title}</span>
                        {level > 0 && (
                          <span
                            className={`shrink-0 rounded-md px-1.5 py-0.5 text-[11px] font-semibold ${
                              active
                                ? 'bg-white/20 text-white'
                                : level >= 3
                                  ? 'aero-callout-emerald aero-emerald border'
                                  : 'aero-tinted aero-accent border'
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

          <article className="min-w-0 space-y-5">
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
                  className="aero-tab-list inline-flex flex-wrap gap-1 rounded-xl p-1"
                >
                  <TabsTab
                    value="learn"
                    className="aero-tab inline-flex min-h-11 items-center rounded-lg px-4 py-2 text-xs font-semibold cursor-pointer"
                  >
                    Learn
                  </TabsTab>
                  <TabsTab
                    value="practice"
                    className="aero-tab inline-flex min-h-11 items-center rounded-lg px-4 py-2 text-xs font-semibold cursor-pointer"
                  >
                    Practice
                  </TabsTab>
                </TabsList>

                <div className="flex flex-wrap items-center gap-1">
                  <Button
                    onClick={() => onToggleBookmark(currentEntry.section.id)}
                    className={`inline-flex min-h-11 items-center rounded-xl px-3.5 py-2 text-xs font-semibold cursor-pointer ${
                      notebook.bookmarks.includes(currentEntry.section.id)
                        ? 'aero-tinted aero-accent border'
                        : 'aero-ghost-btn'
                    }`}
                  >
                    {notebook.bookmarks.includes(currentEntry.section.id)
                      ? 'Bookmarked'
                      : 'Bookmark'}
                  </Button>
                  <Button
                    onClick={() => setShowScratchpad((s) => !s)}
                    className={`inline-flex min-h-11 items-center rounded-xl px-3.5 py-2 text-xs font-semibold cursor-pointer ${
                      showScratchpad ? 'aero-tinted aero-accent border' : 'aero-ghost-btn'
                    }`}
                  >
                    {showScratchpad ? 'Hide scratchpad' : 'Scratchpad'}
                  </Button>
                  <Button
                    onClick={() => downloadBranchCheatSheet(branch, curriculum, notebook)}
                    className="aero-ghost-btn inline-flex min-h-11 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5 aero-accent" aria-hidden="true" />
                    Export guide
                  </Button>
                </div>
              </div>

              {showScratchpad && (
                <div className="mt-4 border-t aero-divider pt-4">
                  <MathScratchpad compact />
                </div>
              )}

              <TabsPanel value="learn" className="mt-5 space-y-6">
                <header className="border-b aero-divider pb-4">
                  <p className="text-xs font-medium aero-muted">{currentEntry.chapterTitle}</p>
                  <h3 className="mt-1 text-xl font-bold aero-ink sm:text-2xl">
                    {currentEntry.section.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed aero-muted">
                    {currentEntry.section.summary}
                  </p>
                </header>

                <div className="aero-tinted overflow-x-auto rounded-2xl border p-5 text-center aero-ink">
                  <div className="mb-1.5 text-xs font-semibold aero-accent">Core identity</div>
                  <MathBlock
                    expression={currentEntry.section.formula}
                    display
                    className="text-base sm:text-lg"
                  />
                </div>

                <div className="grid gap-6 md:grid-cols-2">
                  <div className="space-y-1.5">
                    <h4 className="text-sm font-semibold aero-ink">Why it works</h4>
                    <p className="text-sm leading-relaxed aero-muted">
                      {currentEntry.section.intuition}
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <h4 className="text-sm font-semibold aero-emerald">Mental speed trick</h4>
                    <p className="text-sm font-medium leading-relaxed aero-ink">
                      {currentEntry.section.mentalTrick}
                    </p>
                  </div>
                </div>

                <section className="space-y-2.5 border-t aero-divider pt-5">
                  <h4 className="text-sm font-semibold aero-ink">Conceptual walkthrough</h4>
                  {currentEntry.section.deepExplanation.map((paragraph) => (
                    <p key={paragraph} className="text-sm leading-relaxed aero-muted">
                      {paragraph}
                    </p>
                  ))}
                </section>

                <aside
                  role="note"
                  className="aero-callout-amber rounded-2xl border p-4 space-y-2"
                >
                  <div className="flex items-center gap-1.5 text-sm font-semibold aero-amber-text">
                    <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    Common pitfalls
                  </div>
                  <ul className="list-disc space-y-1.5 pl-5 text-sm aero-ink">
                    {currentEntry.section.commonPitfalls.map((pitfall) => (
                      <li key={pitfall} className="leading-relaxed">
                        {pitfall}
                      </li>
                    ))}
                  </ul>
                </aside>

                <section className="space-y-3 border-t aero-divider pt-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="text-sm font-semibold aero-ink">Worked derivation</h4>
                    <div className="aero-tab-list inline-flex gap-1 rounded-xl p-1">
                      <button
                        type="button"
                        onClick={() => setExampleLevel('foundational')}
                        data-selected={exampleLevel === 'foundational' ? '' : undefined}
                        className="aero-tab min-h-9 rounded-lg px-3 py-1 text-xs font-semibold cursor-pointer"
                      >
                        Foundational
                      </button>
                      <button
                        type="button"
                        onClick={() => setExampleLevel('challenge')}
                        data-selected={exampleLevel === 'challenge' ? '' : undefined}
                        className="aero-tab min-h-9 rounded-lg px-3 py-1 text-xs font-semibold cursor-pointer"
                      >
                        Challenge
                      </button>
                    </div>
                  </div>

                  {exampleLevel === 'foundational' ? (
                    <>
                      <p className="text-sm font-semibold aero-ink">
                        {currentEntry.section.workedExamplePrompt}
                      </p>
                      <ol className="space-y-2 text-sm aero-ink">
                        {currentEntry.section.workedSteps.map((step, index) => (
                          <li key={step} className="flex items-start gap-2.5">
                            <span className="aero-tinted aero-accent mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-xs font-bold tabular-nums">
                              {index + 1}
                            </span>
                            <span className="leading-relaxed">{step}</span>
                          </li>
                        ))}
                      </ol>
                      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                        <div className="text-sm font-semibold aero-emerald">
                          Result: {currentEntry.section.workedAnswer}
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <Button
                            onClick={() => onRecordProgress(currentEntry.section.id, 'mastered')}
                            className="aero-btn-glass inline-flex min-h-11 items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold aero-emerald cursor-pointer"
                          >
                            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                            {(mastery.sections[currentEntry.section.id]?.level ?? 0) >= 4
                              ? 'Mastered'
                              : 'Mark mastered'}
                          </Button>
                          <Button
                            onClick={() => setLessonMode('practice')}
                            className="aero-btn-primary inline-flex min-h-11 items-center rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer"
                          >
                            Practice problems
                          </Button>
                        </div>
                      </div>
                    </>
                  ) : (
                    <>
                      <p className="text-sm font-semibold aero-ink">
                        {currentEntry.section.challengeExample.prompt}
                      </p>
                      <ol className="space-y-2 text-sm aero-ink">
                        {currentEntry.section.challengeExample.steps.map((step, index) => (
                          <li key={step} className="flex items-start gap-2.5">
                            <span className="aero-callout-emerald aero-emerald mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-xs font-bold tabular-nums">
                              {index + 1}
                            </span>
                            <span className="leading-relaxed">{step}</span>
                          </li>
                        ))}
                      </ol>
                      <div className="pt-1 text-sm font-semibold aero-emerald">
                        Challenge result: {currentEntry.section.challengeExample.answer}
                      </div>
                    </>
                  )}
                </section>

                {(() => {
                  const secId = currentEntry.section.id;
                  const check = currentEntry.section.conceptCheck;
                  const chosenIdx = conceptAnswers[secId];
                  const answered = chosenIdx !== undefined;
                  const isRight = chosenIdx === check.correctIndex;
                  return (
                    <section className="space-y-3 border-t aero-divider pt-5">
                      <h4 className="text-sm font-semibold aero-ink">Concept check</h4>
                      <p className="text-sm font-medium aero-ink">{check.question}</p>
                      <div className="grid gap-2 sm:grid-cols-2">
                        {check.options.map((opt, idx) => {
                          const selected = chosenIdx === idx;
                          const correctOpt = idx === check.correctIndex;
                          let style = 'aero-btn-glass aero-ink';
                          if (answered && correctOpt) {
                            style = 'aero-callout-emerald border aero-ink';
                          } else if (answered && selected && !correctOpt) {
                            style = 'aero-callout-rose border aero-ink';
                          }
                          return (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => {
                                setConceptAnswers((prev) => ({ ...prev, [secId]: idx }));
                                if (idx === check.correctIndex) {
                                  onRecordProgress(secId, 'success');
                                }
                              }}
                              className={`min-h-11 rounded-xl px-3.5 py-2.5 text-left text-xs font-semibold cursor-pointer ${style}`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                      {answered && (
                        <div
                          role="status"
                          aria-live="polite"
                          className={`flex items-start gap-2 rounded-xl border p-3 text-xs leading-relaxed ${
                            isRight ? 'aero-callout-emerald' : 'aero-callout-rose'
                          }`}
                        >
                          {isRight ? (
                            <CheckCircle2
                              className="mt-0.5 h-4 w-4 shrink-0 aero-emerald"
                              aria-hidden="true"
                            />
                          ) : (
                            <XCircle
                              className="mt-0.5 h-4 w-4 shrink-0 aero-rose-text"
                              aria-hidden="true"
                            />
                          )}
                          <div>
                            <strong className="mr-1">
                              {isRight ? 'Correct (+25 XP).' : 'Review:'}
                            </strong>
                            {check.explanation}
                          </div>
                        </div>
                      )}
                    </section>
                  );
                })()}

                <section className="space-y-2 border-t aero-divider pt-5">
                  <label
                    htmlFor="section-study-note"
                    className="block text-sm font-semibold aero-ink"
                  >
                    Study note
                  </label>
                  <textarea
                    id="section-study-note"
                    rows={2}
                    value={notebook.notes[currentEntry.section.id] ?? ''}
                    onChange={(e) => onSaveNote(currentEntry.section.id, e.target.value)}
                    placeholder="Add a personal note or shortcut…"
                    className="aero-input w-full rounded-xl px-3 py-2 text-base sm:text-sm"
                  />
                </section>

                <nav
                  aria-label="Lesson pagination"
                  className="flex flex-wrap items-center justify-between gap-3 border-t aero-divider pt-4"
                >
                  {prevEntry ? (
                    <Button
                      onClick={() => selectSection(prevEntry.section.id)}
                      className="aero-btn-glass inline-flex min-h-11 items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      {prevEntry.section.title}
                    </Button>
                  ) : (
                    <span />
                  )}

                  {nextEntry && (
                    <Button
                      onClick={() => selectSection(nextEntry.section.id)}
                      className="aero-btn-primary inline-flex min-h-11 items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer"
                    >
                      Next: {nextEntry.section.title}
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Button>
                  )}
                </nav>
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
