import { useMemo } from 'react';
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
  DialogTitle,
} from '@ui-sdk/react/dialog';
import { ChevronRight, Search, X } from 'lucide-react';
import { PATHWAYS, type BranchItem } from '../data/branches';
import { getAllSectionsIndex } from '../data/curriculum';

interface SearchPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  branches: BranchItem[];
  onSelectBranch: (branch: BranchItem, sectionId?: string) => void;
}

export function SearchPalette({
  open,
  onOpenChange,
  branches,
  onSelectBranch,
}: SearchPaletteProps) {
  const sectionsIndex = useMemo(() => getAllSectionsIndex(), []);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogBackdrop />
      <DialogContent className="ds-overlay overflow-hidden rounded-2xl p-0">
        <div className="flex items-center justify-between border-b ds-divider px-4 py-2.5">
          <DialogTitle className="text-sm font-bold ds-ink">
            Search branches and lessons
          </DialogTitle>
          <DialogClose aria-label="Close search" className="ds-btn ds-btn-icon">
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
                onOpenChange(false);
              }
              return;
            }
            const match = branches.find((b) => b.slug === value);
            if (match) {
              onSelectBranch(match);
              onOpenChange(false);
            }
          }}
        >
          <div className="flex items-center gap-2.5 border-b ds-divider px-4 py-3 focus-within:ring-2 focus-within:ring-inset focus-within:ring-[#0058d6]">
            <Search className="h-4 w-4 shrink-0 ds-accent" aria-hidden="true" />
            <CommandInput
              aria-label="Search mathematics branches and lessons"
              placeholder="Search Chain Rule, Eigenvalues, Vieta, Bayes…"
              spellCheck={false}
              className="w-full bg-transparent text-base ds-ink placeholder:text-[var(--ds-placeholder)] focus:outline-none sm:text-sm"
            />
          </div>
          <CommandEmpty className="px-4 py-8 text-center text-sm ds-muted">
            No matching branches or lessons found.
          </CommandEmpty>
          <CommandList className="max-h-96 overflow-y-auto p-2">
            {PATHWAYS.map((pathway) => {
              const items = branches.filter((b) => b.pathway === pathway.id);
              if (items.length === 0) return null;
              return (
                <CommandGroup key={pathway.id} className="mb-2">
                  <CommandGroupLabel className="px-3 py-1.5 text-xs font-bold ds-accent">
                    {pathway.label}
                  </CommandGroupLabel>
                  {items.map((branch) => (
                    <CommandItem
                      key={branch.slug}
                      value={branch.slug}
                      className="flex min-h-11 items-center justify-between gap-2 rounded-xl px-3 py-2 text-sm ds-ink data-[highlighted]:bg-[var(--ds-accent-soft)] cursor-pointer"
                    >
                      <span className="font-medium">{branch.name}</span>
                      <ChevronRight className="h-4 w-4 shrink-0 ds-muted" aria-hidden="true" />
                    </CommandItem>
                  ))}
                </CommandGroup>
              );
            })}
            <CommandSeparator className="my-2 border-t ds-divider" />
            <CommandGroup className="mb-2">
              <CommandGroupLabel className="px-3 py-1.5 text-xs font-bold ds-success">
                Lessons
              </CommandGroupLabel>
              {sectionsIndex.map((entry) => (
                <CommandItem
                  key={entry.sectionId}
                  value={`section:${entry.branchSlug}:${entry.sectionId}`}
                  className="flex min-h-11 items-center justify-between gap-2 rounded-xl px-3 py-2 text-sm ds-ink data-[highlighted]:bg-[var(--ds-accent-soft)] cursor-pointer"
                >
                  <span className="min-w-0 truncate font-medium">{entry.title}</span>
                  <span className="shrink-0 text-xs font-medium ds-muted">{entry.branchName}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </DialogContent>
    </Dialog>
  );
}
