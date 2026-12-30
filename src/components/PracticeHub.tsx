import { Challenges } from './Challenges';
import { ProofBuilder } from './ProofBuilder';
import { useState } from 'react';
import { Tabs, TabsList, TabsPanel, TabsTab } from '@ui-sdk/react/tabs';
import type { BranchItem } from '../data/branches';
import { FlashcardsDeck } from './FlashcardsDeck';
import { ExamBuilder } from './ExamBuilder';

interface PracticeHubProps {
  onMental: () => void;
  branches: BranchItem[];
  onQueueReviewBranches: (branchSlugs: string[]) => void;
  onOpenBranch: (branch: BranchItem) => void;
}

export function PracticeHub({
  onMental,
  branches,
  onQueueReviewBranches,
  onOpenBranch,
}: PracticeHubProps) {
  const [tab, setTab] = useState<'flashcards' | 'exams' | 'challenges' | 'proof'>('flashcards');

  return (
    <Tabs
      value={tab}
      onValueChange={(val) => {
        if (val === 'flashcards' || val === 'challenges' || val === 'proof' || val === 'exams') {
          setTab(val);
        }
      }}
      className="space-y-6"
    >
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold aero-ink">Practice</h1>
        <button className="secondary" onClick={onMental}>
          Mental math
        </button>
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
          <TabsTab
            className="aero-tab min-h-11 rounded-lg px-3 text-sm font-semibold"
            value="challenges"
          >
            Real-world challenges
          </TabsTab>
          <TabsTab
            className="aero-tab min-h-11 rounded-lg px-3 text-sm font-semibold"
            value="proof"
          >
            Proof builder
          </TabsTab>
        </TabsList>
      </header>

      <TabsPanel value="proof">
        <ProofBuilder />
      </TabsPanel>
      <TabsPanel value="challenges">
        <Challenges />
      </TabsPanel>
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
