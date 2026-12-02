import { useState } from 'react';
import { Button } from '@ui-sdk/react/button';
import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@ui-sdk/react/dialog';
import { ArrowRight, CalendarClock, CheckCircle2, X } from 'lucide-react';
import type { BranchItem } from '../data/branches';
import {
  getDueReviewSections,
  masteryLevelLabel,
  type MasteryState,
} from '../lib/mastery';

interface ReviewQueueDialogProps {
  mastery: MasteryState;
  branches: BranchItem[];
  onOpenSection: (branch: BranchItem, sectionId: string) => void;
}

export function ReviewQueueDialog({
  mastery,
  branches,
  onOpenSection,
}: ReviewQueueDialogProps) {
  const [open, setOpen] = useState(false);
  const dueItems = getDueReviewSections(mastery);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger className="aero-btn-glass inline-flex min-h-9 items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold text-[#0b1f33] cursor-pointer">
        <CalendarClock className="h-3.5 w-3.5 text-[#0369a1]" aria-hidden="true" />
        Review Queue ({dueItems.length})
      </DialogTrigger>
      <DialogBackdrop />
      <DialogContent className="aero-pane overflow-y-auto rounded-2xl p-6 text-[#0b1f33]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <DialogTitle className="text-lg font-bold text-[#0b1f33]">
              Spaced Review Queue
            </DialogTitle>
            <DialogDescription className="mt-1 text-sm text-[#2d4a66]">
              Concepts scheduled to lock formulas into permanent memory.
            </DialogDescription>
          </div>
          <DialogClose
            aria-label="Close review queue"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#2d4a66] hover:bg-sky-900/8 cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </DialogClose>
        </div>

        <div className="mt-5 space-y-3">
          {dueItems.length === 0 ? (
            <div className="rounded-2xl border border-teal-800/18 bg-teal-50/80 p-5 text-center">
              <CheckCircle2 className="mx-auto h-7 w-7 text-[#0f766e]" aria-hidden="true" />
              <div className="mt-2 text-sm font-bold text-[#0b1f33]">All caught up</div>
              <p className="mt-1 text-xs text-[#2d4a66]">
                Practice sections in any branch to populate your spaced repetition schedule.
              </p>
            </div>
          ) : (
            dueItems.map((item) => {
              const branch = branches.find((b) => b.slug === item.branchSlug);
              return (
                <div
                  key={item.sectionId}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sky-900/12 bg-white/92 p-3.5"
                >
                  <div>
                    <div className="text-xs font-semibold text-[#0369a1]">{item.branchName}</div>
                    <div className="text-sm font-bold text-[#0b1f33]">{item.title}</div>
                    <div className="mt-0.5 text-[11px] text-[#2d4a66]">
                      Level: {masteryLevelLabel(item.record.level)} · Interval:{' '}
                      {item.record.intervalDays}d
                    </div>
                  </div>
                  {branch && (
                    <Button
                      onClick={() => {
                        onOpenSection(branch, item.sectionId);
                        setOpen(false);
                      }}
                      className="aero-btn-primary inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer"
                    >
                      Review
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Button>
                  )}
                </div>
              );
            })
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
