import {
  Drawer,
  DrawerBackdrop,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
  DrawerTrigger,
} from '@ui-sdk/react/drawer';
import { BookMarked, X } from 'lucide-react';
import { MNEMONIC_CARDS } from '../lib/mentalTricks';
import { MathBlock } from './MathBlock';

export function FormulaDrawer() {
  return (
    <Drawer side="right">
      <DrawerTrigger
        aria-label="Formula and mnemonic sheet"
        className="aero-btn-glass inline-flex min-h-10 items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-[#0b1f33] cursor-pointer"
      >
        <BookMarked className="h-4 w-4 text-[#0f766e]" aria-hidden="true" />
        <span className="hidden lg:inline">Formulas</span>
      </DrawerTrigger>
      <DrawerBackdrop />
      <DrawerContent className="aero-pane rounded-l-3xl p-5 text-[#0b1f33] shadow-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-sky-900/10 pb-4">
          <div>
            <DrawerTitle className="text-lg font-bold text-[#0b1f33]">
              Formula & Mnemonic Reference
            </DrawerTitle>
            <DrawerDescription className="mt-1 text-xs text-[#2d4a66]">
              Quick identities and memory hooks without leaving your active workspace.
            </DrawerDescription>
          </div>
          <DrawerClose
            aria-label="Close formula reference"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#2d4a66] hover:bg-sky-900/8 cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </DrawerClose>
        </div>

        <div className="mt-4 min-h-0 flex-1 space-y-3 overflow-y-auto pr-1">
          {MNEMONIC_CARDS.map((card) => (
            <div
              key={card.id}
              className="rounded-2xl border border-sky-900/12 bg-white/92 p-3.5 shadow-sm"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#0b1f33]">{card.title}</span>
                <span className="rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-semibold text-[#0369a1]">
                  {card.branch}
                </span>
              </div>
              <div className="mt-2 overflow-x-auto rounded-lg bg-sky-50/80 px-2.5 py-2 text-center">
                <MathBlock expression={card.formula} className="text-sm text-[#0b1f33]" />
              </div>
              <div className="mt-2 text-xs font-semibold text-[#0f766e]">{card.hook}</div>
              <p className="mt-1 text-[11px] leading-relaxed text-[#2d4a66]">{card.meaning}</p>
            </div>
          ))}
        </div>

        <div className="mt-4 border-t border-sky-900/10 pt-3">
          <DrawerClose className="aero-btn-primary w-full rounded-xl py-2.5 text-sm font-semibold cursor-pointer">
            Return to Study
          </DrawerClose>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
