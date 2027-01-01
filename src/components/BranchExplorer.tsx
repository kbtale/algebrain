import { useMemo, useState } from 'react';
import { Tabs, TabsPanel } from '@ui-sdk/react/tabs';
import {
  Drawer,
  DrawerBackdrop,
  DrawerClose,
  DrawerContent,
  DrawerTitle,
} from '@ui-sdk/react/drawer';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Circle,
  Download,
  List,
  PenTool,
  X,
  XCircle,
} from 'lucide-react';
import { recordMistake } from '../lib/journal';
import { type BranchItem } from '../data/branches';
import {
  CURRICULUM_BY_SLUG,
  getPrerequisites,
  getUnlockedBranches,
  type LessonSection,
} from '../data/curriculum';
import { downloadBranchCheatSheet } from '../lib/cheatSheet';
import { getBranchCompletionPercent, type MasteryState } from '../lib/mastery';
import type { StudyNotebookState } from '../lib/studyNotebook';
import { CubeLesson } from './CubeLesson';
import { Lab, labFor } from './Labs';
import { MathBlock } from './MathBlock';
import { MathScratchpad } from './MathScratchpad';
import { PracticeSolver } from './PracticeSolver';
import { ActionButton } from './ui/ActionButton';
import { SegmentedGroup, SegmentedTabs } from './ui/SegmentedControl';
import { Surface } from './ui/Surface';

interface BranchExplorerProps {
  branch: BranchItem;
  initialSectionId?: string | null;
  initialMode?: 'learn' | 'practice' | 'lab';
  mastery: MasteryState;
  notebook: StudyNotebookState;
  onRecordProgress: (sectionId: string, outcome: 'success' | 'needs-review' | 'mastered') => void;
  onToggleBookmark: (sectionId: string) => void;
  onSaveNote: (sectionId: string, note: string) => void;
  onBack: () => void;
  onNavigateBranch: (branch: BranchItem, sectionId?: string) => void;
}

const EXAMPLE_LEVEL_OPTIONS = [
  { value: 'foundational', label: 'Foundational' },
  { value: 'challenge', label: 'Challenge' },
] as const;

export function BranchExplorer({
  branch,
  initialSectionId = null,
  initialMode = 'learn',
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

  const activeSectionId =
    (initialSectionId && flatSections.some((item) => item.section.id === initialSectionId)
      ? initialSectionId
      : flatSections[0]?.section.id) ?? '';

  const currentIdx = Math.max(
    0,
    flatSections.findIndex((item) => item.section.id === activeSectionId),
  );
  const currentEntry = flatSections[currentIdx] ?? flatSections[0];
  const prevEntry = currentIdx > 0 ? flatSections[currentIdx - 1] : null;
  const nextEntry = currentIdx + 1 < flatSections.length ? flatSections[currentIdx + 1] : null;

  const section = currentEntry.section;
  const lab = labFor(branch, section);
  const isCube = section.id === 'geo-1-2';
  const resolvedInitialMode = initialMode === 'lab' && !lab ? 'learn' : initialMode;

  const [lessonMode, setLessonMode] = useState<'learn' | 'practice' | 'lab'>(resolvedInitialMode);
  const [syllabusOpen, setSyllabusOpen] = useState(false);
  const [showScratchpad, setShowScratchpad] = useState(false);
  const [exampleLevel, setExampleLevel] = useState<'foundational' | 'challenge'>('foundational');
  const [conceptAnswers, setConceptAnswers] = useState<Record<string, number>>({});

  const completion = getBranchCompletionPercent(mastery, branch.slug);
  const masteredCount = flatSections.filter(
    (item) => (mastery.sections[item.section.id]?.level ?? 0) >= 3,
  ).length;
  const sectionLevel = mastery.sections[section.id]?.level ?? 0;
  const saved = notebook.bookmarks.includes(section.id);

  const tabOptions = useMemo(() => {
    const base: Array<{ value: 'learn' | 'practice' | 'lab'; label: string }> = [
      { value: 'learn', label: 'Lesson' },
      { value: 'practice', label: 'Practice' },
    ];
    if (lab) {
      base.push({ value: 'lab', label: lab });
    }
    return base;
  }, [lab]);

  function selectSection(sectionId: string) {
    setSyllabusOpen(false);
    if (sectionId === activeSectionId) {
      setLessonMode('learn');
    } else {
      onNavigateBranch(branch, sectionId);
    }
  }

  function renderSyllabusContent() {
    return (
      <div className="space-y-5">
        <div className="space-y-2 border-b ds-divider pb-4">
          <div className="text-sm font-extrabold ds-ink">{branch.name}</div>
          <div className="flex justify-between text-xs font-semibold ds-muted tabular-nums">
            <span>{completion}% complete</span>
            <span>
              {masteredCount}/{flatSections.length} lessons
            </span>
          </div>
          <div className="ds-track">
            <div className="ds-track-fill" style={{ width: `${completion}%` }} />
          </div>
        </div>

        <nav aria-label="Course syllabus" className="space-y-4">
          {curriculum?.chapters.map((chapter, chIndex) => (
            <div key={chapter.id} className="space-y-1">
              <div className="px-2 text-xs font-bold ds-muted">
                Chapter {chIndex + 1}: {chapter.title}
              </div>
              <div className="space-y-0.5">
                {chapter.sections.map((sec) => {
                  const active = sec.id === section.id;
                  const level = mastery.sections[sec.id]?.level ?? 0;
                  return (
                    <button
                      key={sec.id}
                      type="button"
                      aria-current={active ? 'page' : undefined}
                      onClick={() => selectSection(sec.id)}
                      className="ds-syllabus-item"
                    >
                      {level >= 3 ? (
                        <CheckCircle2
                          className="h-4 w-4 shrink-0 ds-success"
                          aria-hidden="true"
                        />
                      ) : level > 0 ? (
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#0058d6]"
                          aria-hidden="true"
                        />
                      ) : (
                        <Circle
                          className="h-3.5 w-3.5 shrink-0 opacity-45"
                          aria-hidden="true"
                        />
                      )}
                      <span className="min-w-0 flex-1">{sec.title}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {(prerequisites.length > 0 || unlocks.length > 0) && (
          <div className="space-y-3 border-t ds-divider pt-4 text-xs">
            {prerequisites.length > 0 && (
              <div className="space-y-1.5">
                <div className="font-bold ds-muted">Prerequisites</div>
                <div className="flex flex-wrap gap-1.5">
                  {prerequisites.map((pre) => (
                    <ActionButton
                      key={pre.slug}
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        setSyllabusOpen(false);
                        onNavigateBranch(pre);
                      }}
                    >
                      {pre.name}
                    </ActionButton>
                  ))}
                </div>
              </div>
            )}

            {unlocks.length > 0 && (
              <div className="space-y-1.5">
                <div className="font-bold ds-muted">Unlocks</div>
                <div className="flex flex-wrap gap-1.5">
                  {unlocks.map((next) => (
                    <ActionButton
                      key={next.slug}
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        setSyllabusOpen(false);
                        onNavigateBranch(next);
                      }}
                    >
                      {next.name}
                    </ActionButton>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b ds-divider pb-4">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-2 text-sm font-bold">
            <button
              type="button"
              onClick={onBack}
              className="min-h-11 rounded-lg px-2 ds-accent hover:underline"
            >
              Courses
            </button>
            <span className="ds-muted" aria-hidden="true">
              /
            </span>
            <span className="truncate ds-ink">{branch.name}</span>
          </nav>

          <ActionButton
            variant="secondary"
            size="sm"
            onClick={() => setSyllabusOpen(true)}
            className="lg:hidden"
          >
            <List className="h-4 w-4" aria-hidden="true" />
            Lessons ({currentIdx + 1}/{flatSections.length})
          </ActionButton>
        </div>

        <div className="flex flex-wrap items-center gap-1">
          <ActionButton
            variant="ghost"
            size="sm"
            aria-label={saved ? 'Remove bookmark' : 'Bookmark lesson'}
            aria-pressed={saved}
            onClick={() => onToggleBookmark(section.id)}
          >
            <Bookmark className="h-4 w-4" fill={saved ? 'currentColor' : 'none'} aria-hidden="true" />
            <span className="hidden sm:inline">{saved ? 'Saved' : 'Bookmark'}</span>
          </ActionButton>

          <ActionButton
            variant="ghost"
            size="sm"
            aria-pressed={showScratchpad}
            onClick={() => setShowScratchpad((s) => !s)}
          >
            <PenTool className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">{showScratchpad ? 'Hide scratchpad' : 'Scratchpad'}</span>
          </ActionButton>

          <ActionButton
            variant="ghost"
            size="sm"
            onClick={() => downloadBranchCheatSheet(branch, curriculum, notebook)}
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Export guide</span>
          </ActionButton>
        </div>
      </header>

      <Drawer open={syllabusOpen} onOpenChange={setSyllabusOpen} side="left">
        <DrawerBackdrop />
        <DrawerContent className="ds-overlay left-0 p-5">
          <div className="mb-4 flex items-center justify-between border-b ds-divider pb-3">
            <DrawerTitle className="text-base font-extrabold ds-ink">Syllabus</DrawerTitle>
            <DrawerClose
              aria-label="Close syllabus"
              className="ds-btn ds-btn-icon"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </DrawerClose>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto pr-1">{renderSyllabusContent()}</div>
        </DrawerContent>
      </Drawer>

      <div className="ds-course-layout">
        <aside aria-label="Course syllabus" className="ds-syllabus-rail hidden lg:block">
          {renderSyllabusContent()}
        </aside>

        <article className="min-w-0 space-y-6">
          <header className="space-y-1.5">
            <p className="text-xs font-bold ds-muted">{currentEntry.chapterTitle}</p>
            <h1 className="text-2xl font-extrabold ds-ink sm:text-3xl">{section.title}</h1>
            <p className="ds-prose text-sm leading-relaxed ds-muted">{section.summary}</p>
          </header>

          {showScratchpad && (
            <div className="border-b ds-divider pb-6">
              <MathScratchpad compact />
            </div>
          )}

          <Tabs
            value={lessonMode}
            onValueChange={(val) => {
              if (val === 'learn' || val === 'practice' || val === 'lab') {
                setLessonMode(val);
              }
            }}
            className="space-y-6"
          >
            <SegmentedTabs ariaLabel="Lesson mode" options={tabOptions} />

            <TabsPanel value="learn" className="ds-prose space-y-8">
              <Surface variant="formula" className="p-5 sm:p-6">
                <div className="mb-2 text-xs font-bold ds-accent">Core identity</div>
                <MathBlock
                  expression={section.formula}
                  display
                  className="text-base sm:text-lg"
                />
              </Surface>

              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-2">
                  <h2 className="text-base font-bold ds-ink">Why it works</h2>
                  <p className="text-sm leading-relaxed ds-muted">{section.intuition}</p>
                </div>

                <div className="space-y-2">
                  <h2 className="text-base font-bold ds-success">Mental speed trick</h2>
                  <p className="text-sm font-medium leading-relaxed ds-ink">
                    {section.mentalTrick}
                  </p>
                </div>
              </div>

              <section className="space-y-3 border-t ds-divider pt-6">
                <h2 className="text-base font-bold ds-ink">Walkthrough</h2>
                {section.deepExplanation.map((paragraph) => (
                  <p key={paragraph} className="text-sm leading-relaxed ds-muted">
                    {paragraph}
                  </p>
                ))}
              </section>

              <Surface variant="warning" role="note" className="space-y-2 p-5">
                <div className="flex items-center gap-2 text-sm font-bold ds-warning">
                  <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  Common pitfalls
                </div>
                <ul className="list-disc space-y-1.5 pl-5 text-sm ds-ink">
                  {section.commonPitfalls.map((pitfall) => (
                    <li key={pitfall} className="leading-relaxed">
                      {pitfall}
                    </li>
                  ))}
                </ul>
              </Surface>

              <section className="space-y-4 border-t ds-divider pt-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-base font-bold ds-ink">Worked example</h2>
                  <SegmentedGroup
                    ariaLabel="Example difficulty"
                    options={EXAMPLE_LEVEL_OPTIONS}
                    value={exampleLevel}
                    onChange={setExampleLevel}
                  />
                </div>

                {exampleLevel === 'foundational' ? (
                  <div className="space-y-3">
                    <p className="text-sm font-semibold ds-ink">{section.workedExamplePrompt}</p>
                    <ol className="space-y-2.5 text-sm ds-ink">
                      {section.workedSteps.map((step, index) => (
                        <li key={step} className="flex items-start gap-3">
                          <span className="ds-tinted mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ds-accent tabular-nums">
                            {index + 1}
                          </span>
                          <span className="leading-relaxed">{step}</span>
                        </li>
                      ))}
                    </ol>
                    <p className="pt-1 text-sm font-bold ds-success">
                      Result: {section.workedAnswer}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <p className="text-sm font-semibold ds-ink">{section.challengeExample.prompt}</p>
                    <ol className="space-y-2.5 text-sm ds-ink">
                      {section.challengeExample.steps.map((step, index) => (
                        <li key={step} className="flex items-start gap-3">
                          <span className="ds-callout-success mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ds-success tabular-nums">
                            {index + 1}
                          </span>
                          <span className="leading-relaxed">{step}</span>
                        </li>
                      ))}
                    </ol>
                    <p className="pt-1 text-sm font-bold ds-success">
                      Challenge result: {section.challengeExample.answer}
                    </p>
                  </div>
                )}
              </section>

              {(() => {
                const check = section.conceptCheck;
                const chosenIdx = conceptAnswers[section.id];
                const answered = chosenIdx !== undefined;
                const isRight = chosenIdx === check.correctIndex;
                return (
                  <section className="space-y-3 border-t ds-divider pt-6">
                    <h2 className="text-base font-bold ds-ink">Concept check</h2>
                    <p className="text-sm font-medium ds-ink">{check.question}</p>
                    <div className="grid gap-2.5 sm:grid-cols-2">
                      {check.options.map((opt, idx) => {
                        const selected = chosenIdx === idx;
                        const correctOpt = idx === check.correctIndex;
                        let extraClass = 'ds-btn ds-btn-secondary justify-start text-left';
                        if (answered && correctOpt) {
                          extraClass = 'ds-callout-success flex min-h-11 items-center px-4 py-2.5 text-left text-sm font-bold';
                        } else if (answered && selected && !correctOpt) {
                          extraClass = 'ds-callout-danger flex min-h-11 items-center px-4 py-2.5 text-left text-sm font-bold';
                        }
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => {
                              if (answered) return;
                              setConceptAnswers((prev) => ({ ...prev, [section.id]: idx }));
                              if (idx === check.correctIndex) {
                                onRecordProgress(section.id, 'success');
                              } else {
                                onRecordProgress(section.id, 'needs-review');
                                recordMistake({
                                  sectionId: section.id,
                                  topic: section.title,
                                  question: check.question,
                                  submitted: opt,
                                  expected: check.options[check.correctIndex],
                                  guidance: check.explanation,
                                });
                              }
                            }}
                            className={`whitespace-normal leading-snug ${extraClass}`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                    {answered && (
                      <Surface
                        variant={isRight ? 'success' : 'danger'}
                        role="status"
                        aria-live="polite"
                        className="flex items-start gap-2.5 p-3.5 text-sm leading-relaxed"
                      >
                        {isRight ? (
                          <CheckCircle2
                            className="mt-0.5 h-4 w-4 shrink-0 ds-success"
                            aria-hidden="true"
                          />
                        ) : (
                          <XCircle
                            className="mt-0.5 h-4 w-4 shrink-0 ds-danger"
                            aria-hidden="true"
                          />
                        )}
                        <div>
                          <strong className="mr-1">
                            {isRight ? 'Correct (+25 XP).' : 'Review:'}
                          </strong>
                          {check.explanation}
                        </div>
                      </Surface>
                    )}
                  </section>
                );
              })()}

              <section className="space-y-2 border-t ds-divider pt-6">
                <label
                  htmlFor="section-study-note"
                  className="block text-sm font-bold ds-ink"
                >
                  Study note
                </label>
                <textarea
                  id="section-study-note"
                  rows={2}
                  value={notebook.notes[section.id] ?? ''}
                  onChange={(e) => onSaveNote(section.id, e.target.value)}
                  placeholder="Write a personal note or shortcut…"
                  className="ds-input"
                />
              </section>

              <footer className="flex flex-wrap items-center justify-between gap-3 border-t ds-divider pt-5">
                <div>
                  {prevEntry && (
                    <ActionButton
                      variant="secondary"
                      onClick={() => selectSection(prevEntry.section.id)}
                    >
                      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                      Previous
                    </ActionButton>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <ActionButton
                    variant="secondary"
                    onClick={() => onRecordProgress(section.id, 'mastered')}
                  >
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    {sectionLevel >= 4 ? 'Mastered' : 'Mark mastered'}
                  </ActionButton>

                  {sectionLevel < 2 ? (
                    <>
                      <ActionButton variant="primary" onClick={() => setLessonMode('practice')}>
                        Practice this lesson
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </ActionButton>
                      {nextEntry && (
                        <ActionButton
                          variant="ghost"
                          onClick={() => selectSection(nextEntry.section.id)}
                        >
                          Next lesson
                        </ActionButton>
                      )}
                    </>
                  ) : nextEntry ? (
                    <ActionButton
                      variant="primary"
                      onClick={() => selectSection(nextEntry.section.id)}
                    >
                      Next: {nextEntry.section.title}
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </ActionButton>
                  ) : (
                    <ActionButton variant="primary" onClick={() => setLessonMode('practice')}>
                      Practice again
                    </ActionButton>
                  )}
                </div>
              </footer>
            </TabsPanel>

            <TabsPanel value="practice">
              <PracticeSolver
                key={section.id}
                section={section}
                branchSlug={branch.slug}
                branchName={branch.name}
                onSolved={() => onRecordProgress(section.id, 'success')}
                onMiss={() => onRecordProgress(section.id, 'needs-review')}
              />
            </TabsPanel>

            {lab && (
              <TabsPanel value="lab">
                {isCube ? (
                  <CubeLesson
                    onFinish={() => setLessonMode('learn')}
                    onRecord={(outcome) => onRecordProgress(section.id, outcome)}
                  />
                ) : (
                  <Lab name={lab} section={section} />
                )}
              </TabsPanel>
            )}
          </Tabs>
        </article>
      </div>
    </div>
  );
}
