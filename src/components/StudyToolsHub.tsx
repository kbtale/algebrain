import { useMemo, useState } from 'react';
import { Tabs, TabsList, TabsPanel, TabsTab } from '@ui-sdk/react/tabs';
import { ChevronRight } from 'lucide-react';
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
    <section className="aero-pane space-y-5 rounded-2xl p-4 sm:p-6">
      <h2 className="text-xl font-bold tracking-tight aero-ink">Study tools</h2>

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
          className="aero-tab-list flex flex-wrap gap-1 rounded-xl p-1"
        >
          <TabsTab
            value="flashcards"
            className="aero-tab inline-flex min-h-11 items-center rounded-lg px-3.5 py-2 text-xs font-semibold cursor-pointer"
          >
            Flashcards (36)
          </TabsTab>
          <TabsTab
            value="exams"
            className="aero-tab inline-flex min-h-11 items-center rounded-lg px-3.5 py-2 text-xs font-semibold cursor-pointer"
          >
            Mock exams
          </TabsTab>
          <TabsTab
            value="scratchpad"
            className="aero-tab inline-flex min-h-11 items-center rounded-lg px-3.5 py-2 text-xs font-semibold cursor-pointer"
          >
            Scratchpad
          </TabsTab>
          <TabsTab
            value="notebook"
            className="aero-tab inline-flex min-h-11 items-center rounded-lg px-3.5 py-2 text-xs font-semibold cursor-pointer"
          >
            Notebook ({bookmarkedItems.length + notedItems.length})
          </TabsTab>
          <TabsTab
            value="timer"
            className="aero-tab inline-flex min-h-11 items-center rounded-lg px-3.5 py-2 text-xs font-semibold cursor-pointer"
          >
            Focus timer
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
            <div className="space-y-3">
              <h3 className="text-sm font-semibold aero-ink tabular-nums">
                Bookmarked lessons ({bookmarkedItems.length})
              </h3>
              {bookmarkedItems.length === 0 ? (
                <p className="text-sm aero-muted">No bookmarked lessons yet.</p>
              ) : (
                <div className="divide-y aero-divider rounded-2xl border aero-surface">
                  {bookmarkedItems.map((item) => {
                    const branch = branches.find((b) => b.slug === item.branchSlug);
                    if (!branch) return null;
                    return (
                      <button
                        key={item.sectionId}
                        type="button"
                        onClick={() => onOpenSection(branch, item.sectionId)}
                        className="aero-row-btn flex min-h-11 w-full items-center justify-between gap-3 px-4 py-3 text-left first:rounded-t-2xl last:rounded-b-2xl cursor-pointer"
                      >
                        <span className="min-w-0">
                          <span className="block text-xs font-medium aero-muted">
                            {item.branchName}
                          </span>
                          <span className="block truncate text-sm font-semibold aero-ink">
                            {item.title}
                          </span>
                        </span>
                        <ChevronRight className="h-4 w-4 shrink-0 aero-muted" aria-hidden="true" />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-semibold aero-ink tabular-nums">
                Study notes ({notedItems.length})
              </h3>
              {notedItems.length === 0 ? (
                <p className="text-sm aero-muted">No study notes saved yet.</p>
              ) : (
                <div className="divide-y aero-divider rounded-2xl border aero-surface">
                  {notedItems.map((item) => {
                    const branch = branches.find((b) => b.slug === item.branchSlug);
                    if (!branch) return null;
                    return (
                      <button
                        key={item.sectionId}
                        type="button"
                        onClick={() => onOpenSection(branch, item.sectionId)}
                        className="aero-row-btn flex min-h-11 w-full items-center justify-between gap-3 px-4 py-3 text-left first:rounded-t-2xl last:rounded-b-2xl cursor-pointer"
                      >
                        <span className="min-w-0 flex-1">
                          <span className="block text-xs font-medium aero-muted">
                            {item.branchName}
                          </span>
                          <span className="block text-sm font-semibold aero-ink">{item.title}</span>
                          <span className="mt-1 block line-clamp-2 text-xs aero-muted">
                            {item.note}
                          </span>
                        </span>
                        <ChevronRight className="h-4 w-4 shrink-0 aero-muted" aria-hidden="true" />
                      </button>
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
