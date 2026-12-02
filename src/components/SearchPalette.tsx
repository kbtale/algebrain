import { useMemo, useState } from 'react';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandGroupLabel,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from '@ui-sdk/react/command';
import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogShortcut,
  DialogTitle,
  DialogTrigger,
} from '@ui-sdk/react/dialog';
import { Search, X } from 'lucide-react';
import { PATHWAYS, type BranchItem } from '../data/branches';
import { getAllSectionsIndex } from '../data/curriculum';

interface SearchPaletteProps {
  branches: BranchItem[];
  onSelectBranch: (branch: BranchItem, sectionId?: string) => void;
}

export function SearchPalette({ branches, onSelectBranch }: SearchPaletteProps) {
  const [open, setOpen] = useState(false);
  const sectionsIndex = useMemo(() => getAllSectionsIndex(), []);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        shortcut="mod+k"
        className="aero-btn-glass inline-flex min-h-10 items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium text-[#0b1f33] cursor-pointer"
      >
        <Search className="h-4 w-4 text-[#0369a1]" aria-hidden="true" />
        <span className="hidden sm:inline">Search topics</span>
        <DialogShortcut className="hidden rounded-md border border-sky-900/15 bg-white/80 px-1.5 py-0.5 text-xs font-mono text-[#2d4a66] sm:inline-block" />
      </DialogTrigger>
      <DialogBackdrop />
      <DialogContent className="aero-pane overflow-hidden rounded-2xl p-0 text-[#0b1f33]">
        <div className="flex items-center justify-between border-b border-sky-900/10 px-4 py-3">
          <DialogTitle className="text-sm font-semibold text-[#0b1f33]">
            Quick Jump to Branches & Concepts
          </DialogTitle>
          <DialogClose
            aria-label="Close search"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#2d4a66] hover:bg-sky-900/8 cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </DialogClose>
        </div>
        <Command
          onAction={(value) => {
            if (value.startsWith('section:')) {
              const [, branchSlug, sectionId] = value.split(':');
              const match = branches.find((b) => b.slug === branchSlug);
              if (match) {
                onSelectBranch(match, sectionId);
                setOpen(false);
              }
              return;
            }
            const match = branches.find((b) => b.slug === value);
            if (match) {
              onSelectBranch(match);
              setOpen(false);
            }
          }}
        >
          <div className="flex items-center gap-2.5 border-b border-sky-900/10 px-4 py-3">
            <Search className="h-4 w-4 shrink-0 text-[#0369a1]" aria-hidden="true" />
            <CommandInput
              aria-label="Search mathematics branches and concepts"
              placeholder="Search Chain Rule, Eigenvalues, Vieta, Bayes, Rule of 72..."
              className="w-full bg-transparent text-sm text-[#0b1f33] placeholder:text-[#4b6782] focus:outline-none"
            />
          </div>
          <CommandEmpty className="px-4 py-8 text-center text-sm text-[#2d4a66]">
            No matching branches or sections found.
          </CommandEmpty>
          <CommandList className="max-h-96 overflow-y-auto p-2">
            {PATHWAYS.map((pathway) => {
              const items = branches.filter((b) => b.pathway === pathway.id);
              if (items.length === 0) {
                return null;
              }
              return (
                <CommandGroup key={pathway.id} className="mb-2">
                  <CommandGroupLabel className="px-2.5 py-1.5 text-xs font-semibold tracking-wide text-[#0369a1] uppercase">
                    {pathway.label}
                  </CommandGroupLabel>
                  {items.map((branch) => (
                    <CommandItem
                      key={branch.slug}
                      value={branch.slug}
                      className="flex items-center justify-between rounded-xl px-3 py-2.5 text-sm text-[#0b1f33] cursor-pointer data-highlighted:bg-sky-500/15"
                    >
                      <span className="font-medium">{branch.name}</span>
                      <span className="rounded-full bg-sky-900/8 px-2 py-0.5 text-xs font-medium text-[#2d4a66]">
                        {branch.level}
                      </span>
                    </CommandItem>
                  ))}
                </CommandGroup>
              );
            })}
            <CommandSeparator className="my-2 border-t border-sky-900/10" />
            <CommandGroup className="mb-2">
              <CommandGroupLabel className="px-2.5 py-1.5 text-xs font-semibold tracking-wide text-[#0f766e] uppercase">
                Sections & Concepts
              </CommandGroupLabel>
              {sectionsIndex.map((entry) => (
                <CommandItem
                  key={entry.sectionId}
                  value={`section:${entry.branchSlug}:${entry.sectionId}`}
                  className="flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-sm text-[#0b1f33] cursor-pointer data-highlighted:bg-sky-500/15"
                >
                  <span className="truncate font-medium">{entry.title}</span>
                  <span className="shrink-0 rounded-full bg-teal-50 px-2 py-0.5 text-[11px] font-semibold text-[#0f766e]">
                    {entry.branchName}
                  </span>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </DialogContent>
    </Dialog>
  );
}
