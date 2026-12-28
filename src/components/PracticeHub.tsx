import { useState } from 'react';
import { Tabs, TabsList, TabsPanel, TabsTab } from '@ui-sdk/react/tabs';
import type { BranchItem } from '../data/branches';
import { FlashcardsDeck } from './FlashcardsDeck';
import { ExamBuilder } from './ExamBuilder';

interface PracticeHubProps {
  branches: BranchItem[];
  onQueueReviewBranches: (branchSlugs: string[]) => void;
  onOpenBranch: (branch: BranchItem) => void;
}

export function PracticeHub({
  branches,
  onQueueReviewBranches,
  onOpenBranch,
}: PracticeHubProps) {
  const [tab, setTab] = useState<'flashcards' | 'exams'>('flashcards');

  return (
    <Tabs
      value={tab}
      onValueChange={(val) => {
        if (val === 'flashcards' || val === 'exams') {
          setTab(val);
        }
      }}
      className="space-y-6"
    >
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold aero-ink">Practice</h1>
        <TabsList
          aria-label="Practice modes"
          className="aero-tab-list inline-flex flex-wrap gap-1 rounded-xl p-1"
        >
          <TabsTab
            value="flashcards"
            className="aero-tab inline-flex min-h-11 items-center rounded-lg px-4 py-2 text-sm font-semibold cursor-pointer"
          >
            Flashcards (36)
          </TabsTab>
          <TabsTab
            value="exams"
            className="aero-tab inline-flex min-h-11 items-center rounded-lg px-4 py-2 text-sm font-semibold cursor-pointer"
          >
            Mock exams
          </TabsTab>
        </TabsList>
      </header>

      <TabsPanel value="flashcards">
        <FlashcardsDeck />
      </TabsPanel>

      <TabsPanel value="exams">
        <ExamBuilder
          branches={branches}
          onQueueReviewBranches={onQueueReviewBranches}
          onOpenBranch={onOpenBranch}
        />
      </TabsPanel>
    </Tabs>
  );
}
