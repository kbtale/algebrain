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
import { Switch, SwitchThumb } from '@ui-sdk/react/switch';
import { Download, SlidersHorizontal, Upload, X } from 'lucide-react';
import type { UserPreferences } from '../lib/storage';
import {
  exportMasteryJson,
  importMasteryJson,
  type MasteryState,
} from '../lib/mastery';

interface SettingsDialogProps {
  preferences: UserPreferences;
  onChange: (next: UserPreferences) => void;
  runtimeTarget: 'desktop' | 'web';
  mastery: MasteryState;
  onImportMastery: (next: MasteryState) => void;
}

export function SettingsDialog({
  preferences,
  onChange,
  runtimeTarget,
  mastery,
  onImportMastery,
}: SettingsDialogProps) {
  const [backupText, setBackupText] = useState('');
  const [backupStatus, setBackupStatus] = useState<string | null>(null);

  function handleExport() {
    const json = exportMasteryJson(mastery);
    setBackupText(json);
    setBackupStatus('Progress JSON generated below. Copy or save it to back up your mastery.');
  }

  function handleImport() {
    const res = importMasteryJson(backupText);
    if (!res.ok) {
      setBackupStatus(res.error);
      return;
    }
    onImportMastery(res.state);
    setBackupStatus('Progress restored cleanly.');
  }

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
      <DialogContent className="aero-pane overflow-y-auto rounded-2xl p-6 text-[#0b1f33]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <DialogTitle className="text-lg font-semibold text-[#0b1f33]">
              Display, Accessibility & Progress Backup
            </DialogTitle>
            <DialogDescription className="mt-1 text-sm text-[#2d4a66]">
              Tune glass translucency, motion, and portable mastery backups.
            </DialogDescription>
          </div>
          <DialogClose
            aria-label="Close settings"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#2d4a66] hover:bg-sky-900/8 cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </DialogClose>
        </div>

        <div className="mt-5 space-y-3.5">
          <label className="flex items-center justify-between gap-4 rounded-xl border border-sky-900/12 bg-white/80 p-4 cursor-pointer">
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

          <label className="flex items-center justify-between gap-4 rounded-xl border border-sky-900/12 bg-white/80 p-4 cursor-pointer">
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

          <div className="rounded-xl border border-sky-900/12 bg-white/85 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-sm font-semibold text-[#0b1f33]">
                Portable Progress Backup (JSON)
              </div>
              <div className="flex gap-2">
                <Button
                  type="button"
                  onClick={handleExport}
                  className="aero-btn-glass inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5 text-[#0369a1]" aria-hidden="true" />
                  Export
                </Button>
                <Button
                  type="button"
                  onClick={handleImport}
                  className="aero-btn-glass inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer"
                >
                  <Upload className="h-3.5 w-3.5 text-[#0f766e]" aria-hidden="true" />
                  Restore
                </Button>
              </div>
            </div>
            <textarea
              aria-label="Mastery JSON backup"
              rows={3}
              value={backupText}
              onChange={(e) => setBackupText(e.target.value)}
              placeholder="Click Export to generate JSON, or paste a saved backup and click Restore."
              className="w-full rounded-lg border border-sky-900/15 bg-white p-2.5 font-mono text-xs text-[#0b1f33]"
            />
            {backupStatus && (
              <p className="text-xs font-semibold text-[#0f766e]">{backupStatus}</p>
            )}
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-sky-900/10 pt-4 text-xs text-[#2d4a66]">
          <span>
            Runtime:{' '}
            <strong className="text-[#0b1f33]">
              {runtimeTarget === 'desktop'
                ? 'Electron Desktop (SQLite)'
                : 'Web Browser (Local Storage)'}
            </strong>
          </span>
          <DialogClose className="aero-btn-primary rounded-lg px-4 py-2 text-sm font-semibold cursor-pointer">
            Done
          </DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  );
}
