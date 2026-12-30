import { recordMistake } from '../lib/journal';
import { useMemo, useState } from 'react';
import { Button } from '@ui-sdk/react/button';
import { Tabs, TabsList, TabsPanel, TabsTab } from '@ui-sdk/react/tabs';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Download,
  XCircle,
} from 'lucide-react';
import {
  Drawer,
  DrawerBackdrop,
  DrawerContent,
  DrawerTitle,
  DrawerClose,
} from '@ui-sdk/react/drawer';
import { Bookmark, Maximize2, Minimize2, ChevronDown, X } from 'lucide-react';
import { CubeLesson } from './CubeLesson';
import { Lab, labFor } from './Labs';
import { type BranchItem } from '../data/branches';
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

  const activeSectionId = defaultSectionId;
  const [lessonMode, setLessonMode] = useState(activeSectionId === 'geo-1-2' ? 'lab' : 'learn');
  const [outline, setOutline] = useState(false);
  const [expanded, setExpanded] = useState(false);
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
    setOutline(false);
    if (sectionId === activeSectionId) setLessonMode('learn');
    else onNavigateBranch(branch, sectionId);
  }

  const section = currentEntry.section;
  const lab = labFor(branch, section);
  const cube = section.id === 'geo-1-2';
  const inCube = cube && lessonMode === 'lab';
  const saved = notebook.bookmarks.includes(section.id);
  return (
    <div
      data-subject={branch.slug === 'trigonometry' ? 'trig' : branch.pathway}
      className={expanded ? 'lesson-body expanded' : 'lesson-body'}
      onKeyDown={(e) => {
        if (e.key === 'Escape') setExpanded(false);
      }}
    >
      <div className="lesson-heading">
        <nav aria-label="Breadcrumb">
          <Button className={inCube ? 'sr-only focus:not-sr-only' : ''} onClick={onBack}>
            Courses
          </Button>
          {!inCube && <span>/</span>}
          <Button onClick={() => setOutline(true)} title="Open syllabus">
            {branch.name}
          </Button>
          {inCube && (
            <>
              <span>/</span>
              <Button onClick={() => setLessonMode('learn')}>Similarity</Button>
            </>
          )}
          <span>/</span>
          <Button aria-label="Lesson syllabus" onClick={() => setOutline(true)}>
            Lesson {currentIdx + 1} <ChevronDown size={17} />
          </Button>
        </nav>
        <div className="tools">
          <Button
            aria-label={saved ? 'Remove bookmark' : 'Bookmark'}
            aria-pressed={saved}
            onClick={() => onToggleBookmark(section.id)}
          >
            <Bookmark fill={saved ? 'currentColor' : 'none'} />
          </Button>
          <Button
            aria-label={expanded ? 'Exit focus view' : 'Expand lesson'}
            onClick={() => setExpanded(!expanded)}
          >
            {expanded ? <Minimize2 /> : <Maximize2 />}
          </Button>
        </div>
      </div>
      <Drawer open={outline} onOpenChange={setOutline} side="right">
        <DrawerBackdrop />
        <DrawerContent className="aero-pane rounded-l-3xl p-5 aero-ink shadow-2xl">
          <div className="row split mb-4">
            <DrawerTitle className="font-bold text-lg">Course syllabus</DrawerTitle>
            <DrawerClose className="icon" aria-label="Close syllabus">
              <X />
            </DrawerClose>
          </div>
          <div className="overflow-y-auto">
            <div className="row split">
              <Button className="text-action" onClick={onBack}>
                All courses
              </Button>
              <Button
                className="secondary"
                onClick={() => {
                  setLessonMode('practice');
                  setOutline(false);
                }}
              >
                Practice this lesson
              </Button>
            </div>

            <aside aria-label="Chapters and sections" className="min-w-0 space-y-4 mt-5">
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
                          <span className="min-w-0">{section.title}</span>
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
            <section className="division mt-6 stack pb-5">
              <div className="min-w-0 space-y-2">
                <h2 className="text-2xl font-extrabold aero-ink">{branch.name}</h2>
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
          </div>
        </DrawerContent>
      </Drawer>
      {inCube ? (
        <CubeLesson
          onFinish={() => setLessonMode('learn')}
          onRecord={(outcome) => onRecordProgress(section.id, outcome)}
        />
      ) : (
        <article className="min-w-0 space-y-5">
          <Tabs
            value={lessonMode}
            onValueChange={(val) => {
              if (val === 'learn' || val === 'practice' || val === 'lab') {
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
                {lab && (
                  <TabsTab
                    className="aero-tab min-h-11 rounded-lg px-4 text-sm font-semibold"
                    value="lab"
                  >
                    {lab}
                  </TabsTab>
                )}
              </TabsList>

              <div className="flex flex-wrap items-center gap-1">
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

            {lab && !cube && (
              <TabsPanel value="lab" className="mt-6">
                <Lab name={lab} section={section} />
              </TabsPanel>
            )}
            <TabsPanel value="learn" className="mt-5 space-y-6">
              <header className="border-b aero-divider pb-4">
                <p className="text-xs font-medium aero-muted">{currentEntry.chapterTitle}</p>
                <h1 className="mt-1">{currentEntry.section.title}</h1>
                <p className="mt-1.5 text-sm leading-relaxed aero-muted">
                  {currentEntry.section.summary}
                </p>
                <div className="lesson-path">
                  <a href="#identity">Discover</a>
                  <Button onClick={() => (lab ? setLessonMode('lab') : setShowScratchpad(true))}>
                    Experiment
                  </Button>
                  <a href="#why">Understand</a>
                  <Button onClick={() => setLessonMode('practice')}>Solve</Button>
                  <a href="#concept">Master</a>
                </div>
              </header>

              <div
                id="identity"
                className="aero-tinted overflow-x-auto rounded-2xl border p-5 text-center aero-ink"
              >
                <div className="mb-1.5 text-xs font-semibold aero-accent">Core identity</div>
                <MathBlock
                  expression={currentEntry.section.formula}
                  display
                  className="text-base sm:text-lg"
                />
              </div>

              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-1.5">
                  <h4 id="why" className="text-sm font-semibold aero-ink">
                    Why it works
                  </h4>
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

              <aside role="note" className="aero-callout-amber rounded-2xl border p-4 space-y-2">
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
                    <h4 id="concept" className="text-sm font-semibold aero-ink">
                      Concept check
                    </h4>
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
                              if (answered) return;
                              setConceptAnswers((prev) => ({ ...prev, [secId]: idx }));
                              if (idx === check.correctIndex) {
                                onRecordProgress(secId, 'success');
                              } else {
                                onRecordProgress(secId, 'needs-review');
                                recordMistake({
                                  sectionId: secId,
                                  topic: section.title,
                                  question: check.question,
                                  submitted: opt,
                                  expected: check.options[check.correctIndex],
                                  guidance: check.explanation,
                                });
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
                key={section.id}
                section={section}
                branchSlug={branch.slug}
                branchName={branch.name}
                onSolved={() => onRecordProgress(section.id, 'success')}
                onMiss={() => onRecordProgress(section.id, 'needs-review')}
              />
            </TabsPanel>
          </Tabs>
        </article>
      )}
    </div>
  );
}
