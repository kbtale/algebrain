import { useMemo, useState } from 'react';
import { Button } from '@ui-sdk/react/button';
import { Tabs, TabsList, TabsPanel, TabsTab } from '@ui-sdk/react/tabs';
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  ClipboardCheck,
  Layers,
  NotebookPen,
  PenTool,
  Timer,
} from 'lucide-react';
import type { BranchItem } from '../data/branches';
import { getAllSectionsIndex } from '../data/curriculum';
import type { StudyNotebookState } from '../lib/studyNotebook';
import { FlashcardsDeck } from './FlashcardsDeck';
import { MathScratchpad } from './MathScratchpad';
import { FocusTimer } from './FocusTimer';
import { ExamBuilder } from './ExamBuilder';

interface StudyToolsHubProps {
  branches: BranchItem[];
  notebook: StudyNotebookState;
  onOpenSection: (branch: BranchItem, sectionId?: string) => void;
  onCompleteFocusSession: (minutes: number) => void;
  onQueueReviewBranches: (branchSlugs: string[]) => void;
}

export function StudyToolsHub({
  branches,
  notebook,
  onOpenSection,
  onCompleteFocusSession,
  onQueueReviewBranches,
}: StudyToolsHubProps) {
  const [subTab, setSubTab] = useState<'flashcards' | 'exams' | 'scratchpad' | 'notebook' | 'timer'>(
    'flashcards',
  );

  const sectionMap = useMemo(
    () => new Map(getAllSectionsIndex().map((s) => [s.sectionId, s])),
    [],
  );

  const bookmarkedItems = useMemo(
    () =>
      notebook.bookmarks
        .map((id) => sectionMap.get(id))
        .filter((s): s is NonNullable<typeof s> => Boolean(s)),
    [notebook.bookmarks, sectionMap],
  );

  const notedItems = useMemo(
    () =>
      Object.entries(notebook.notes)
        .map(([id, note]) => {
          const meta = sectionMap.get(id);
          return meta ? { ...meta, note } : null;
        })
        .filter((s): s is NonNullable<typeof s> => Boolean(s)),
    [notebook.notes, sectionMap],
  );

  return (
    <section className="aero-pane space-y-5 rounded-2xl p-5 sm:p-6">
      <div>
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-[#0f766e] uppercase">
          <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
          Active Study Toolkit
        </div>
        <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#0b1f33]">
          Study Tools & Recall Studio
        </h2>
        <p className="mt-1 text-sm text-[#2d4a66]">
          Lock formulas into memory with spaced flashcards, sketch derivations on the glass
          scratchpad, review personal notes, and stay consistent with focus sessions.
        </p>
      </div>

      <Tabs
        value={subTab}
        onValueChange={(val) => {
          if (
            val === 'flashcards' ||
            val === 'exams' ||
            val === 'scratchpad' ||
            val === 'notebook' ||
            val === 'timer'
          ) {
            setSubTab(val);
          }
        }}
      >
        <TabsList
          aria-label="Study tools"
          className="flex flex-wrap gap-1.5 rounded-xl border border-sky-900/12 bg-sky-50/70 p-1"
        >
          <TabsTab
            value="flashcards"
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold text-[#2d4a66] cursor-pointer data-selected:bg-[#0284c7] data-selected:text-white"
          >
            <Layers className="h-3.5 w-3.5" aria-hidden="true" />
            Flashcards (36)
          </TabsTab>
          <TabsTab
            value="exams"
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold text-[#2d4a66] cursor-pointer data-selected:bg-[#0284c7] data-selected:text-white"
          >
            <ClipboardCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Mock Exams
          </TabsTab>
          <TabsTab
            value="scratchpad"
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold text-[#2d4a66] cursor-pointer data-selected:bg-[#0284c7] data-selected:text-white"
          >
            <PenTool className="h-3.5 w-3.5" aria-hidden="true" />
            Drawing Scratchpad
          </TabsTab>
          <TabsTab
            value="notebook"
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold text-[#2d4a66] cursor-pointer data-selected:bg-[#0284c7] data-selected:text-white"
          >
            <NotebookPen className="h-3.5 w-3.5" aria-hidden="true" />
            Notebook & Bookmarks ({bookmarkedItems.length + notedItems.length})
          </TabsTab>
          <TabsTab
            value="timer"
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold text-[#2d4a66] cursor-pointer data-selected:bg-[#0284c7] data-selected:text-white"
          >
            <Timer className="h-3.5 w-3.5" aria-hidden="true" />
            Focus Timer
          </TabsTab>
        </TabsList>

        <TabsPanel value="flashcards" className="mt-5">
          <FlashcardsDeck />
        </TabsPanel>

        <TabsPanel value="exams" className="mt-5">
          <ExamBuilder
            branches={branches}
            onQueueReviewBranches={onQueueReviewBranches}
            onOpenBranch={(branch) => onOpenSection(branch)}
          />
        </TabsPanel>

        <TabsPanel value="scratchpad" className="mt-5">
          <MathScratchpad />
        </TabsPanel>

        <TabsPanel value="notebook" className="mt-5">
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="space-y-3 rounded-2xl border border-sky-900/12 bg-white/92 p-5">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-[#0369a1] uppercase">
                <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                Bookmarked Lessons ({bookmarkedItems.length})
              </div>
              {bookmarkedItems.length === 0 ? (
                <p className="text-xs text-[#2d4a66]">
                  Click the Bookmark button inside any lesson to pin tough sections here for fast
                  review.
                </p>
              ) : (
                <div className="space-y-2">
                  {bookmarkedItems.map((item) => {
                    const branch = branches.find((b) => b.slug === item.branchSlug);
                    return (
                      <div
                        key={item.sectionId}
                        className="flex items-center justify-between gap-2 rounded-xl border border-sky-900/10 bg-sky-50/60 p-3"
                      >
                        <div>
                          <div className="text-[11px] font-semibold text-[#0369a1]">
                            {item.branchName}
                          </div>
                          <div className="text-sm font-bold text-[#0b1f33]">{item.title}</div>
                        </div>
                        {branch && (
                          <Button
                            onClick={() => onOpenSection(branch, item.sectionId)}
                            className="aero-btn-primary inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer"
                          >
                            Open
                            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </Button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="space-y-3 rounded-2xl border border-sky-900/12 bg-white/92 p-5">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-[#0f766e] uppercase">
                <NotebookPen className="h-3.5 w-3.5" aria-hidden="true" />
                Personal Study Notes ({notedItems.length})
              </div>
              {notedItems.length === 0 ? (
                <p className="text-xs text-[#2d4a66]">
                  Write your own intuition reminders or custom mnemonics inside any section and
                  they will appear here automatically.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {notedItems.map((item) => {
                    const branch = branches.find((b) => b.slug === item.branchSlug);
                    return (
                      <div
                        key={item.sectionId}
                        className="rounded-xl border border-teal-800/15 bg-teal-50/55 p-3.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="text-xs font-bold text-[#0b1f33]">
                            {item.branchName} · {item.title}
                          </div>
                          {branch && (
                            <Button
                              onClick={() => onOpenSection(branch, item.sectionId)}
                              className="text-xs font-semibold text-[#0369a1] hover:underline cursor-pointer"
                            >
                              Jump
                            </Button>
                          )}
                        </div>
                        <p className="mt-1.5 whitespace-pre-wrap text-xs leading-relaxed text-[#2d4a66]">
                          {item.note}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </TabsPanel>

        <TabsPanel value="timer" className="mt-5">
          <FocusTimer
            sessionsCompleted={notebook.focusSessionsCompleted}
            totalMinutes={notebook.totalFocusMinutes}
            onSessionComplete={onCompleteFocusSession}
          />
        </TabsPanel>
      </Tabs>
    </section>
  );
}
