import { Tabs, TabsPanel } from '@ui-sdk/react/tabs';
import type { BranchItem } from '../data/branches';
import { FLASHCARD_DECK } from '../lib/flashcards';
import { ExamBuilder } from './ExamBuilder';
import { FlashcardsDeck } from './FlashcardsDeck';
import { MentalMathDojo } from './MentalMathDojo';
import { PageHeader } from './ui/PageHeader';
import { SegmentedTabs } from './ui/SegmentedControl';

export type PracticeTab = 'mental-math' | 'flashcards' | 'exams';

interface PracticeHubProps {
  activeTab: PracticeTab;
  onTabChange: (tab: PracticeTab) => void;
  mentalInitialMode?: 'studio' | 'sprint';
  branches: BranchItem[];
  onQueueReviewBranches: (branchSlugs: string[]) => void;
  onOpenBranch: (branch: BranchItem) => void;
}

const PRACTICE_TAB_OPTIONS = [
  { value: 'mental-math', label: 'Mental math' },
  { value: 'flashcards', label: `Flashcards (${FLASHCARD_DECK.length})` },
  { value: 'exams', label: 'Mock exams' },
] as const;

export function PracticeHub({
  activeTab,
  onTabChange,
  mentalInitialMode = 'studio',
  branches,
  onQueueReviewBranches,
  onOpenBranch,
}: PracticeHubProps) {
  return (
    <Tabs
      value={activeTab}
      onValueChange={(val) => {
        if (val === 'mental-math' || val === 'flashcards' || val === 'exams') {
          onTabChange(val);
        }
      }}
      className="space-y-6"
    >
      <PageHeader
        title="Practice"
        actions={<SegmentedTabs ariaLabel="Practice modes" options={PRACTICE_TAB_OPTIONS} />}
      />

      <TabsPanel value="mental-math">
        <MentalMathDojo key={mentalInitialMode} initialMode={mentalInitialMode} />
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
