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
import { Download, Upload, X } from 'lucide-react';
import type { ThemePreference, UserPreferences } from '../lib/storage';
import { exportMasteryJson, importMasteryJson, type MasteryState } from '../lib/mastery';

interface SettingsDialogProps {
  preferences: UserPreferences;
  onChange: (next: UserPreferences) => void;
  runtimeTarget: 'desktop' | 'web';
  mastery: MasteryState;
  onImportMastery: (next: MasteryState) => void;
}

const THEME_OPTIONS: Array<{ value: ThemePreference; label: string }> = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

export function SettingsDialog({
  preferences,
  onChange,
  runtimeTarget,
  mastery,
  onImportMastery,
}: SettingsDialogProps) {
  const [backupText, setBackupText] = useState('');
  const [backupStatus, setBackupStatus] = useState<{ ok: boolean; text: string } | null>(null);

  function handleExport() {
    const json = exportMasteryJson(mastery);
    setBackupText(json);
    setBackupStatus({ ok: true, text: 'Backup generated below.' });
  }

  function handleImport() {
    const res = importMasteryJson(backupText);
    if (!res.ok) {
      setBackupStatus({ ok: false, text: res.error });
      return;
    }
    onImportMastery(res.state);
    setBackupStatus({ ok: true, text: 'Progress restored.' });
  }

  return (
    <Dialog>
      <DialogTrigger
        aria-label="Display settings"
        className="aero-btn-glass inline-flex min-h-11 items-center rounded-xl px-3.5 py-2 text-sm font-medium cursor-pointer"
      >
        Display
      </DialogTrigger>
      <DialogBackdrop />
      <DialogContent className="aero-pane overflow-y-auto rounded-2xl p-6 aero-ink">
        <div className="flex items-start justify-between gap-4">
          <div>
            <DialogTitle className="text-lg font-bold aero-ink">Display settings</DialogTitle>
            <DialogDescription className="mt-1 text-sm aero-muted">
              Theme, contrast, motion, and progress backup.
            </DialogDescription>
          </div>
          <DialogClose
            aria-label="Close settings"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl aero-muted aero-row-btn cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </DialogClose>
        </div>

        <div className="mt-5 space-y-4">
          <div className="aero-surface rounded-xl border p-4 space-y-2.5">
            <div className="text-sm font-semibold aero-ink">Theme</div>
            <div className="grid grid-cols-3 gap-2">
              {THEME_OPTIONS.map((opt) => {
                const active = preferences.theme === opt.value;
                return (
                  <Button
                    key={opt.value}
                    aria-pressed={active}
                    onClick={() => onChange({ ...preferences, theme: opt.value })}
                    className={`min-h-11 rounded-xl px-3 py-2 text-xs font-semibold cursor-pointer ${
                      active ? 'aero-btn-primary' : 'aero-btn-glass'
                    }`}
                  >
                    {opt.label}
                  </Button>
                );
              })}
            </div>
          </div>

          <label className="aero-surface flex min-h-11 items-center justify-between gap-4 rounded-xl border p-4 cursor-pointer">
            <div>
              <div className="text-sm font-semibold aero-ink">High-clarity glass</div>
              <div className="text-xs aero-muted">Higher surface opacity for equation contrast.</div>
            </div>
            <Switch
              checked={preferences.highClarity}
              onCheckedChange={(checked) => onChange({ ...preferences, highClarity: checked })}
            >
              <SwitchThumb />
            </Switch>
          </label>

          <label className="aero-surface flex min-h-11 items-center justify-between gap-4 rounded-xl border p-4 cursor-pointer">
            <div>
              <div className="text-sm font-semibold aero-ink">Reduce motion</div>
              <div className="text-xs aero-muted">Disable transitions and hover movement.</div>
            </div>
            <Switch
              checked={preferences.reducedMotion}
              onCheckedChange={(checked) => onChange({ ...preferences, reducedMotion: checked })}
            >
              <SwitchThumb />
            </Switch>
          </label>

          <div className="aero-surface space-y-3 rounded-xl border p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="mastery-backup-json" className="text-sm font-semibold aero-ink">
                Progress backup (JSON)
              </label>
              <div className="flex gap-2">
                <Button
                  type="button"
                  onClick={handleExport}
                  className="aero-btn-glass inline-flex min-h-11 items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5 aero-accent" aria-hidden="true" />
                  Generate backup
                </Button>
                <Button
                  type="button"
                  onClick={handleImport}
                  className="aero-btn-glass inline-flex min-h-11 items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold cursor-pointer"
                >
                  <Upload className="h-3.5 w-3.5 aero-emerald" aria-hidden="true" />
                  Restore backup
                </Button>
              </div>
            </div>
            <textarea
              id="mastery-backup-json"
              rows={3}
              value={backupText}
              onChange={(e) => setBackupText(e.target.value)}
              placeholder="Paste saved JSON backup here…"
              spellCheck={false}
              className="aero-input w-full rounded-lg p-2.5 font-mono text-base sm:text-xs"
            />
            {backupStatus && (
              <p
                role="status"
                aria-live="polite"
                className={`text-xs font-semibold ${
                  backupStatus.ok ? 'aero-emerald' : 'aero-rose-text'
                }`}
              >
                {backupStatus.text}
              </p>
            )}
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between border-t aero-divider pt-4 text-xs aero-muted">
          <span>
            Storage:{' '}
            <strong className="aero-ink">
              {runtimeTarget === 'desktop' ? 'SQLite (Desktop)' : 'Browser local storage'}
            </strong>
          </span>
          <DialogClose className="aero-btn-primary min-h-11 rounded-xl px-4 py-2 text-sm font-semibold cursor-pointer">
            Close
          </DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  );
}
