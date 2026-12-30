import { Sandbox } from './Sandbox';
import { Journal } from './Journal';
import { useMemo, useState } from 'react';
import { Tabs, TabsList, TabsPanel, TabsTab } from '@ui-sdk/react/tabs';
import { ChevronRight } from 'lucide-react';
import type { BranchItem } from '../data/branches';
import { getAllSectionsIndex } from '../data/curriculum';
import { getDueReviewSections, masteryLevelLabel, type MasteryState } from '../lib/mastery';
import type { StudyNotebookState } from '../lib/studyNotebook';
import { MathScratchpad } from './MathScratchpad';
import { FocusTimer } from './FocusTimer';

interface NotebookHubProps {
  branches: BranchItem[];
  mastery: MasteryState;
  notebook: StudyNotebookState;
  onOpenSection: (branch: BranchItem, sectionId?: string) => void;
  onCompleteFocusSession: (minutes: number) => void;
}

export function NotebookHub({
  branches,
  mastery,
  notebook,
  onOpenSection,
  onCompleteFocusSession,
}: NotebookHubProps) {
  const [tab, setTab] = useState<'notes' | 'sandbox' | 'journal' | 'scratchpad' | 'timer'>('notes');

  const dueItems = useMemo(() => getDueReviewSections(mastery), [mastery]);
  const sectionMap = useMemo(() => new Map(getAllSectionsIndex().map((s) => [s.sectionId, s])), []);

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
    <Tabs
      value={tab}
      onValueChange={(val) => {
        if (
          val === 'notes' ||
          val === 'sandbox' ||
          val === 'journal' ||
          val === 'scratchpad' ||
          val === 'timer'
        ) {
          setTab(val);
        }
      }}
      className="space-y-6"
    >
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold aero-ink">Notebook</h1>
        <TabsList
          aria-label="Notebook views"
          className="aero-tab-list inline-flex flex-wrap gap-1 rounded-xl p-1"
        >
          <TabsTab
            value="notes"
            className="aero-tab inline-flex min-h-11 items-center rounded-lg px-4 py-2 text-sm font-semibold tabular-nums cursor-pointer"
          >
            Review &amp; notes ({dueItems.length + bookmarkedItems.length + notedItems.length})
          </TabsTab>
          <TabsTab
            className="aero-tab min-h-11 rounded-lg px-3 text-sm font-semibold"
            value="sandbox"
          >
            Sandbox
          </TabsTab>
          <TabsTab
            className="aero-tab min-h-11 rounded-lg px-3 text-sm font-semibold"
            value="journal"
          >
            Mistake journal
          </TabsTab>
          <TabsTab
            value="scratchpad"
            className="aero-tab inline-flex min-h-11 items-center rounded-lg px-4 py-2 text-sm font-semibold cursor-pointer"
          >
            Scratchpad
          </TabsTab>
          <TabsTab
            value="timer"
            className="aero-tab inline-flex min-h-11 items-center rounded-lg px-4 py-2 text-sm font-semibold cursor-pointer"
          >
            Focus timer
          </TabsTab>
        </TabsList>
      </header>

      <TabsPanel value="sandbox">
        <Sandbox />
      </TabsPanel>
      <TabsPanel value="journal">
        <Journal
          retry={(id) => {
            const branch = branches.find((b) => b.slug === sectionMap.get(id)?.branchSlug);
            if (branch) onOpenSection(branch, id);
          }}
        />
      </TabsPanel>
      <TabsPanel value="notes" className="space-y-6">
        <section className="space-y-3">
          <h2 className="text-sm font-semibold aero-ink tabular-nums">
            Due for review ({dueItems.length})
          </h2>
          {dueItems.length === 0 ? (
            <p className="text-sm aero-muted">No reviews due.</p>
          ) : (
            <div className="divide-y aero-divider rounded-2xl border aero-callout-amber">
              {dueItems.map((item) => {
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
                      <span className="block text-xs font-semibold aero-amber-text">
                        {item.branchName}
                      </span>
                      <span className="block truncate text-sm font-bold aero-ink">
                        {item.title}
                      </span>
                      <span className="mt-0.5 block text-xs aero-muted tabular-nums">
                        {masteryLevelLabel(item.record.level)}, {item.record.intervalDays}d interval
                      </span>
                    </span>
                    <ChevronRight className="h-4 w-4 shrink-0 aero-muted" aria-hidden="true" />
                  </button>
                );
              })}
            </div>
          )}
        </section>

        <div className="grid gap-6 border-t aero-divider pt-6 lg:grid-cols-2">
          <section className="space-y-3">
            <h2 className="text-sm font-semibold aero-ink tabular-nums">
              Bookmarked lessons ({bookmarkedItems.length})
            </h2>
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
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-semibold aero-ink tabular-nums">
              Study notes ({notedItems.length})
            </h2>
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
          </section>
        </div>
      </TabsPanel>

      <TabsPanel value="scratchpad">
        <MathScratchpad />
      </TabsPanel>

      <TabsPanel value="timer">
        <FocusTimer
          sessionsCompleted={notebook.focusSessionsCompleted}
          totalMinutes={notebook.totalFocusMinutes}
          onSessionComplete={onCompleteFocusSession}
        />
      </TabsPanel>
    </Tabs>
  );
}
