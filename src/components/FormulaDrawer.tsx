import { useState } from 'react';
import { Input } from '@ui-sdk/react/input';
import { Button } from '@ui-sdk/react/button';
import {
  CURRICULUM_BY_SLUG,
  getAllSectionsIndex,
  type SectionSearchEntry,
} from '../data/curriculum';
import {
  Drawer,
  DrawerBackdrop,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
} from '@ui-sdk/react/drawer';
import { X } from 'lucide-react';
import { MNEMONIC_CARDS } from '../lib/mentalTricks';
import { MathBlock } from './MathBlock';

interface FormulaDrawerProps {
  onLesson: (entry: SectionSearchEntry) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function FormulaDrawer({ open, onOpenChange, onLesson }: FormulaDrawerProps) {
  const [query, setQuery] = useState('');
  const text = query.trim().toLowerCase();
  const lessons = getAllSectionsIndex().filter((l) =>
    (l.branchName + ' ' + l.title + ' ' + l.formula).toLowerCase().includes(text),
  );
  const matches = MNEMONIC_CARDS.filter((c) =>
    (c.branch + ' ' + c.title + ' ' + c.formula).toLowerCase().includes(text),
  );
  return (
    <Drawer side="right" open={open} onOpenChange={onOpenChange}>
      <DrawerBackdrop />
      <DrawerContent className="aero-pane rounded-l-3xl p-5 aero-ink shadow-2xl">
        <div className="flex items-start justify-between gap-3 border-b aero-divider pb-4">
          <div>
            <DrawerTitle className="text-lg font-bold aero-ink">Formula explorer</DrawerTitle>
            <DrawerDescription className="mt-1 text-xs aero-muted">
              Search by subject, identity or symbol.
            </DrawerDescription>
          </div>
          <DrawerClose
            aria-label="Close formula reference"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl aero-muted aero-row-btn cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </DrawerClose>
        </div>

        <Input
          className="field mt-4"
          aria-label="Find a formula"
          placeholder="Try slope or sine…"
          value={query}
          onValueChange={setQuery}
        />
        <div className="mt-4 min-h-0 flex-1 divide-y aero-divider overflow-y-auto pr-1">
          {!lessons.length && !matches.length && <p>No matching formulas. Try a course name.</p>}
          {lessons.slice(0, text ? lessons.length : 5).map((l) => {
            const section = CURRICULUM_BY_SLUG[l.branchSlug].chapters
              .flatMap((c) => c.sections)
              .find((s) => s.id === l.sectionId)!;
            return (
              <details key={l.sectionId} className="py-3">
                <summary className="font-semibold text-sm">{l.title}</summary>
                <MathBlock expression={l.formula} display />
                <p className="text-sm">{section.intuition}</p>
                <Button
                  className="text-action"
                  onClick={() => {
                    onOpenChange(false);
                    onLesson(l);
                  }}
                >
                  Explore in {l.branchName}
                </Button>
              </details>
            );
          })}
          {matches.map((card) => (
            <div key={card.id} className="space-y-2 py-3.5 first:pt-0">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-sm font-bold aero-ink">{card.title}</span>
                <span className="shrink-0 text-xs font-medium aero-muted">{card.branch}</span>
              </div>
              <div className="aero-tinted overflow-x-auto rounded-lg border px-2.5 py-2 text-center aero-ink">
                <MathBlock expression={card.formula} className="text-sm" />
              </div>
              <div className="text-xs font-semibold aero-emerald">{card.hook}</div>
              <p className="text-xs leading-relaxed aero-muted">{card.meaning}</p>
            </div>
          ))}
        </div>

        <div className="mt-4 border-t aero-divider pt-3">
          <DrawerClose className="aero-btn-primary min-h-11 w-full rounded-xl py-2.5 text-sm font-semibold cursor-pointer">
            Close reference
          </DrawerClose>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
