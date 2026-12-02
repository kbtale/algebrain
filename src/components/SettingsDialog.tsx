import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@ui-sdk/react/dialog';
import { Switch, SwitchThumb } from '@ui-sdk/react/switch';
import { SlidersHorizontal, X } from 'lucide-react';
import type { UserPreferences } from '../lib/storage';

interface SettingsDialogProps {
  preferences: UserPreferences;
  onChange: (next: UserPreferences) => void;
  runtimeTarget: 'desktop' | 'web';
}

export function SettingsDialog({ preferences, onChange, runtimeTarget }: SettingsDialogProps) {
  return (
    <Dialog>
      <DialogTrigger
        aria-label="Display settings"
        className="aero-btn-glass inline-flex min-h-10 items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-[#0b1f33] cursor-pointer"
      >
        <SlidersHorizontal className="h-4 w-4 text-[#0369a1]" aria-hidden="true" />
        <span className="hidden md:inline">Display</span>
      </DialogTrigger>
      <DialogBackdrop />
      <DialogContent className="aero-pane rounded-2xl p-6 text-[#0b1f33]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <DialogTitle className="text-lg font-semibold text-[#0b1f33]">
              Display & Accessibility
            </DialogTitle>
            <DialogDescription className="mt-1 text-sm text-[#2d4a66]">
              Tune glass translucency and motion for long study sessions.
            </DialogDescription>
          </div>
          <DialogClose
            aria-label="Close settings"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#2d4a66] hover:bg-sky-900/8 cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </DialogClose>
        </div>

        <div className="mt-5 space-y-4">
          <label className="flex items-center justify-between gap-4 rounded-xl border border-sky-900/12 bg-white/75 p-4 cursor-pointer">
            <div>
              <div className="text-sm font-semibold text-[#0b1f33]">High-Clarity Glass</div>
              <div className="text-xs text-[#2d4a66]">
                Increase frosted pane opacity for maximum equation contrast.
              </div>
            </div>
            <Switch
              checked={preferences.highClarity}
              onCheckedChange={(checked) =>
                onChange({ ...preferences, highClarity: checked })
              }
            >
              <SwitchThumb />
            </Switch>
          </label>

          <label className="flex items-center justify-between gap-4 rounded-xl border border-sky-900/12 bg-white/75 p-4 cursor-pointer">
            <div>
              <div className="text-sm font-semibold text-[#0b1f33]">Reduce Motion</div>
              <div className="text-xs text-[#2d4a66]">
                Disable hover lifts and entrance transitions across the interface.
              </div>
            </div>
            <Switch
              checked={preferences.reducedMotion}
              onCheckedChange={(checked) =>
                onChange({ ...preferences, reducedMotion: checked })
              }
            >
              <SwitchThumb />
            </Switch>
          </label>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-sky-900/10 pt-4 text-xs text-[#2d4a66]">
          <span>
            Runtime: <strong className="text-[#0b1f33]">{runtimeTarget === 'desktop' ? 'Electron Desktop (SQLite)' : 'Web Browser (Local Storage)'}</strong>
          </span>
          <DialogClose className="aero-btn-primary rounded-lg px-4 py-2 text-sm font-semibold cursor-pointer">
            Done
          </DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  );
}
