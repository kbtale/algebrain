import { useState } from 'react';
import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@ui-sdk/react/dialog';
import { CheckCircle2, ChevronRight, X } from 'lucide-react';
import type { BranchItem } from '../data/branches';
import { getDueReviewSections, masteryLevelLabel, type MasteryState } from '../lib/mastery';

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
  const hasDue = dueItems.length > 0;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        className={`inline-flex min-h-11 items-center rounded-xl px-4 py-2 text-sm font-semibold tabular-nums cursor-pointer ${
          hasDue ? 'aero-callout-amber border aero-amber-text' : 'aero-btn-glass'
        }`}
      >
        Review queue ({dueItems.length})
      </DialogTrigger>
      <DialogBackdrop />
      <DialogContent className="aero-pane overflow-y-auto rounded-2xl p-6 aero-ink">
        <div className="flex items-start justify-between gap-4">
          <div>
            <DialogTitle className="text-lg font-bold aero-ink">Review queue</DialogTitle>
            <DialogDescription className="mt-1 text-sm aero-muted">
              Sections due for review.
            </DialogDescription>
          </div>
          <DialogClose
            aria-label="Close review queue"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl aero-muted aero-row-btn cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </DialogClose>
        </div>

        <div className="mt-5">
          {dueItems.length === 0 ? (
            <div className="aero-callout-emerald rounded-2xl border p-5 text-center">
              <CheckCircle2 className="mx-auto h-6 w-6 aero-emerald" aria-hidden="true" />
              <div className="mt-2 text-sm font-bold aero-ink">No reviews due</div>
            </div>
          ) : (
            <div className="divide-y aero-divider rounded-2xl border aero-surface">
              {dueItems.map((item) => {
                const branch = branches.find((b) => b.slug === item.branchSlug);
                if (!branch) return null;
                return (
                  <button
                    key={item.sectionId}
                    type="button"
                    onClick={() => {
                      onOpenSection(branch, item.sectionId);
                      setOpen(false);
                    }}
                    className="aero-row-btn flex min-h-11 w-full items-center justify-between gap-3 px-4 py-3 text-left first:rounded-t-2xl last:rounded-b-2xl cursor-pointer"
                  >
                    <span className="min-w-0">
                      <span className="block text-xs font-medium aero-accent">
                        {item.branchName}
                      </span>
                      <span className="block truncate text-sm font-bold aero-ink">{item.title}</span>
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
        </div>
      </DialogContent>
    </Dialog>
  );
}
