import {
  Drawer,
  DrawerBackdrop,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
  DrawerTrigger,
} from '@ui-sdk/react/drawer';
import { X } from 'lucide-react';
import { MNEMONIC_CARDS } from '../lib/mentalTricks';
import { MathBlock } from './MathBlock';

export function FormulaDrawer() {
  return (
    <Drawer side="right">
      <DrawerTrigger
        aria-label="Formula and mnemonic sheet"
        className="aero-btn-glass inline-flex min-h-11 items-center rounded-xl px-3.5 py-2 text-sm font-medium cursor-pointer"
      >
        Formulas
      </DrawerTrigger>
      <DrawerBackdrop />
      <DrawerContent className="aero-pane rounded-l-3xl p-5 aero-ink shadow-2xl">
        <div className="flex items-start justify-between gap-3 border-b aero-divider pb-4">
          <div>
            <DrawerTitle className="text-lg font-bold aero-ink">
              Formula reference
            </DrawerTitle>
            <DrawerDescription className="mt-1 text-xs aero-muted">
              Reference identities and shortcuts.
            </DrawerDescription>
          </div>
          <DrawerClose
            aria-label="Close formula reference"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl aero-muted aero-row-btn cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </DrawerClose>
        </div>

        <div className="mt-4 min-h-0 flex-1 divide-y aero-divider overflow-y-auto pr-1">
          {MNEMONIC_CARDS.map((card) => (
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
