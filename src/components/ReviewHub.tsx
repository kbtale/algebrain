import { useMemo, useState } from 'react';
import { Tabs, TabsPanel } from '@ui-sdk/react/tabs';
import type { BranchItem } from '../data/branches';
import { getAllSectionsIndex } from '../data/curriculum';
import { clearMistakes, readMistakes } from '../lib/journal';
import { getDueReviewSections, masteryLevelLabel, type MasteryState } from '../lib/mastery';
import type { StudyNotebookState } from '../lib/studyNotebook';
import { Journal } from './Journal';
import { ActionButton } from './ui/ActionButton';
import { ActionRow } from './ui/ActionRow';
import { EmptyState } from './ui/EmptyState';
import { PageHeader } from './ui/PageHeader';
import { SegmentedTabs } from './ui/SegmentedControl';

interface ReviewHubProps {
  branches: BranchItem[];
  mastery: MasteryState;
  notebook: StudyNotebookState;
  onOpenSection: (branch: BranchItem, sectionId?: string) => void;
  onStartPractice: () => void;
  onBrowseCourses: () => void;
}

export function ReviewHub({
  branches,
  mastery,
  notebook,
  onOpenSection,
  onStartPractice,
  onBrowseCourses,
}: ReviewHubProps) {
  const [tab, setTab] = useState<'queue' | 'saved'>('queue');
  const [mistakes, setMistakes] = useState(() => readMistakes());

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

  const tabOptions = [
    { value: 'queue' as const, label: `Queue & mistakes (${dueItems.length + mistakes.length})` },
    {
      value: 'saved' as const,
      label: `Bookmarks & notes (${bookmarkedItems.length + notedItems.length})`,
    },
  ];

  function handleClearMistakes() {
    clearMistakes();
    setMistakes([]);
  }

  return (
    <Tabs
      value={tab}
      onValueChange={(val) => {
        if (val === 'queue' || val === 'saved') {
          setTab(val);
        }
      }}
      className="space-y-6"
    >
      <PageHeader
        title="Review"
        actions={<SegmentedTabs ariaLabel="Review sections" options={tabOptions} />}
      />

      <TabsPanel value="queue" className="space-y-8">
        {dueItems.length === 0 && mistakes.length === 0 ? (
          <EmptyState
            title="Nothing to review yet"
            detail="Missed problems and scheduled reviews appear here as you practice."
            action={
              <ActionButton variant="primary" onClick={onStartPractice}>
                Start practicing
              </ActionButton>
            }
          />
        ) : (
          <>
            {dueItems.length > 0 && (
              <section className="space-y-3" aria-labelledby="review-due-heading">
                <h2 id="review-due-heading" className="text-base font-bold ds-ink tabular-nums">
                  Due for review ({dueItems.length})
                </h2>
                <div className="ds-callout-warning divide-y ds-divider overflow-hidden">
                  {dueItems.map((item) => {
                    const branch = branches.find((b) => b.slug === item.branchSlug);
                    if (!branch) return null;
                    return (
                      <ActionRow
                        key={item.sectionId}
                        title={item.title}
                        subtitle={`${item.branchName} · ${masteryLevelLabel(item.record.level)}`}
                        badge={<span className="ds-nav-badge">{item.record.intervalDays}d</span>}
                        onClick={() => onOpenSection(branch, item.sectionId)}
                      />
                    );
                  })}
                </div>
              </section>
            )}

            {mistakes.length > 0 && (
              <Journal
                entries={mistakes}
                onClear={handleClearMistakes}
                retry={(id) => {
                  const branch = branches.find((b) => b.slug === sectionMap.get(id)?.branchSlug);
                  if (branch) onOpenSection(branch, id);
                }}
              />
            )}
          </>
        )}
      </TabsPanel>

      <TabsPanel value="saved" className="space-y-8">
        {bookmarkedItems.length === 0 && notedItems.length === 0 ? (
          <EmptyState
            title="No saved lessons or notes yet"
            detail="Bookmark a lesson or write a study note inside any course to keep it here."
            action={
              <ActionButton variant="secondary" onClick={onBrowseCourses}>
                Browse courses
              </ActionButton>
            }
          />
        ) : (
          <div className="grid gap-8 lg:grid-cols-2 lg:items-start">
            <section className="space-y-3">
              <h2 className="text-base font-bold ds-ink tabular-nums">
                Bookmarked lessons ({bookmarkedItems.length})
              </h2>
              {bookmarkedItems.length === 0 ? (
                <p className="text-sm ds-muted">No bookmarked lessons.</p>
              ) : (
                <div className="ds-card divide-y ds-divider overflow-hidden">
                  {bookmarkedItems.map((item) => {
                    const branch = branches.find((b) => b.slug === item.branchSlug);
                    if (!branch) return null;
                    return (
                      <ActionRow
                        key={item.sectionId}
                        title={item.title}
                        subtitle={item.branchName}
                        onClick={() => onOpenSection(branch, item.sectionId)}
                      />
                    );
                  })}
                </div>
              )}
            </section>

            <section className="space-y-3">
              <h2 className="text-base font-bold ds-ink tabular-nums">
                Study notes ({notedItems.length})
              </h2>
              {notedItems.length === 0 ? (
                <p className="text-sm ds-muted">No study notes saved.</p>
              ) : (
                <div className="ds-card divide-y ds-divider overflow-hidden">
                  {notedItems.map((item) => {
                    const branch = branches.find((b) => b.slug === item.branchSlug);
                    if (!branch) return null;
                    return (
                      <ActionRow
                        key={item.sectionId}
                        title={item.title}
                        subtitle={item.branchName}
                        detail={item.note}
                        onClick={() => onOpenSection(branch, item.sectionId)}
                      />
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        )}
      </TabsPanel>
    </Tabs>
  );
}
