import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@ui-sdk/react/dialog';
import { Sparkles, X, Zap } from 'lucide-react';
import { PATHWAYS, type BranchItem } from '../data/branches';
import { MathBlock } from './MathBlock';

interface BranchDetailDialogProps {
  branch: BranchItem | null;
  onClose: () => void;
}

export function BranchDetailDialog({ branch, onClose }: BranchDetailDialogProps) {
  const pathway = branch ? PATHWAYS.find((p) => p.id === branch.pathway) : null;

  return (
    <Dialog open={branch !== null} onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogBackdrop />
      <DialogContent className="aero-pane overflow-hidden rounded-2xl p-0 text-[#0b1f33]">
        {branch && (
          <div>
            <div className="relative h-44 w-full overflow-hidden bg-slate-900">
              <img
                src={branch.imageUrl}
                alt={branch.name}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0b1f33]/80 via-[#0b1f33]/25 to-transparent" />
              <DialogClose
                aria-label="Close branch preview"
                className="absolute top-3 right-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#0b1f33] shadow-md hover:bg-white cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </DialogClose>
              <div className="absolute right-5 bottom-4 left-5 flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-sky-500/90 px-2.5 py-0.5 text-xs font-semibold text-white">
                  {pathway?.label}
                </span>
                <span className="rounded-full bg-white/90 px-2.5 py-0.5 text-xs font-semibold text-[#0b1f33]">
                  {branch.level}
                </span>
              </div>
            </div>

            <div className="space-y-5 p-6">
              <div>
                <DialogTitle className="text-xl font-bold tracking-tight text-[#0b1f33]">
                  {branch.name}
                </DialogTitle>
                <DialogDescription className="mt-1.5 text-sm leading-relaxed text-[#2d4a66]">
                  {branch.description}
                </DialogDescription>
              </div>

              <div className="rounded-xl border border-sky-900/12 bg-sky-50/80 p-4">
                <div className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold tracking-wide text-[#0369a1] uppercase">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  Key Mathematical Relationship
                </div>
                <MathBlock expression={branch.formula} display className="text-lg text-[#0b1f33]" />
              </div>

              <div className="rounded-xl border border-teal-800/15 bg-teal-50/80 p-4">
                <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold tracking-wide text-[#0f766e] uppercase">
                  <Zap className="h-3.5 w-3.5" aria-hidden="true" />
                  Mental Calculation Shortcut
                </div>
                <p className="text-sm font-medium text-[#0b1f33]">{branch.mentalHook}</p>
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <DialogClose className="aero-btn-primary rounded-xl px-4 py-2.5 text-sm font-semibold cursor-pointer">
                  Close Preview
                </DialogClose>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
