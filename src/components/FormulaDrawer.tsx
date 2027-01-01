import { useState } from 'react';
import {
  Drawer,
  DrawerBackdrop,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
} from '@ui-sdk/react/drawer';
import { Input } from '@ui-sdk/react/input';
import { X } from 'lucide-react';
import {
  CURRICULUM_BY_SLUG,
  getAllSectionsIndex,
  type SectionSearchEntry,
} from '../data/curriculum';
import { MNEMONIC_CARDS } from '../lib/mentalTricks';
import { MathBlock } from './MathBlock';
import { ActionButton } from './ui/ActionButton';
import { Surface } from './ui/Surface';

interface FormulaDrawerProps {
  onLesson: (entry: SectionSearchEntry) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function FormulaDrawer({ open, onOpenChange, onLesson }: FormulaDrawerProps) {
  const [query, setQuery] = useState('');
  const text = query.trim().toLowerCase();
  const lessons = getAllSectionsIndex().filter((l) =>
    `${l.branchName} ${l.title} ${l.formula}`.toLowerCase().includes(text),
  );
  const matches = MNEMONIC_CARDS.filter((c) =>
    `${c.branch} ${c.title} ${c.formula}`.toLowerCase().includes(text),
  );

  return (
    <Drawer side="right" open={open} onOpenChange={onOpenChange}>
      <DrawerBackdrop />
      <DrawerContent className="ds-overlay right-0 rounded-l-3xl p-5">
        <div className="flex items-start justify-between gap-3 border-b ds-divider pb-4">
          <div>
            <DrawerTitle className="text-lg font-extrabold ds-ink">Formula reference</DrawerTitle>
            <DrawerDescription className="mt-1 text-xs ds-muted">
              Search by topic, identity, or symbol.
            </DrawerDescription>
          </div>
          <DrawerClose aria-label="Close formula reference" className="ds-btn ds-btn-icon">
            <X className="h-4 w-4" aria-hidden="true" />
          </DrawerClose>
        </div>

        <Input
          className="ds-input mt-4"
          aria-label="Find a formula"
          placeholder="Try slope or sine…"
          value={query}
          onValueChange={setQuery}
        />

        <div className="mt-4 min-h-0 flex-1 divide-y ds-divider overflow-y-auto pr-1">
          {!lessons.length && !matches.length && (
            <p className="py-6 text-sm ds-muted">No matching formulas. Try a course name.</p>
          )}
          {lessons.slice(0, text ? lessons.length : 5).map((l) => {
            const section = CURRICULUM_BY_SLUG[l.branchSlug].chapters
              .flatMap((c) => c.sections)
              .find((s) => s.id === l.sectionId);
            if (!section) return null;
            return (
              <details key={l.sectionId} className="py-3.5">
                <summary className="text-sm font-bold ds-ink">{l.title}</summary>
                <div className="mt-3 space-y-2.5">
                  <Surface variant="formula" className="py-2">
                    <MathBlock expression={l.formula} display className="text-sm" />
                  </Surface>
                  <p className="text-xs leading-relaxed ds-muted">{section.intuition}</p>
                  <ActionButton
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      onOpenChange(false);
                      onLesson(l);
                    }}
                  >
                    Open in {l.branchName}
                  </ActionButton>
                </div>
              </details>
            );
          })}
          {matches.map((card) => (
            <div key={card.id} className="space-y-2 py-3.5">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-sm font-bold ds-ink">{card.title}</span>
                <span className="shrink-0 text-xs font-medium ds-muted">{card.branch}</span>
              </div>
              <Surface variant="formula" className="py-2">
                <MathBlock expression={card.formula} className="text-sm" />
              </Surface>
              <div className="text-xs font-semibold ds-success">{card.hook}</div>
              <p className="text-xs leading-relaxed ds-muted">{card.meaning}</p>
            </div>
          ))}
        </div>

        <div className="mt-4 border-t ds-divider pt-3">
          <DrawerClose className="ds-btn ds-btn-primary w-full">Close reference</DrawerClose>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
