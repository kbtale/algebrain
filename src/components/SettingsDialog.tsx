import { useState } from 'react';
import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@ui-sdk/react/dialog';
import { Switch, SwitchThumb } from '@ui-sdk/react/switch';
import { Download, Upload, X } from 'lucide-react';
import { exportMasteryJson, importMasteryJson, type MasteryState } from '../lib/mastery';
import type { ThemePreference, UserPreferences } from '../lib/storage';
import { ActionButton } from './ui/ActionButton';
import { Surface } from './ui/Surface';

interface SettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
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
  open,
  onOpenChange,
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
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogBackdrop />
      <DialogContent className="ds-overlay overflow-y-auto rounded-2xl p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <DialogTitle className="text-lg font-extrabold ds-ink">Display settings</DialogTitle>
            <DialogDescription className="mt-1 text-sm ds-muted">
              Theme, contrast, motion, and progress backup.
            </DialogDescription>
          </div>
          <DialogClose aria-label="Close settings" className="ds-btn ds-btn-icon">
            <X className="h-4 w-4" aria-hidden="true" />
          </DialogClose>
        </div>

        <div className="mt-5 space-y-4">
          <Surface variant="subtle" className="space-y-2.5 p-4">
            <div className="text-sm font-bold ds-ink">Theme</div>
            <div className="grid grid-cols-3 gap-2">
              {THEME_OPTIONS.map((opt) => {
                const active = preferences.theme === opt.value;
                return (
                  <ActionButton
                    key={opt.value}
                    variant={active ? 'primary' : 'secondary'}
                    aria-pressed={active}
                    onClick={() => onChange({ ...preferences, theme: opt.value })}
                  >
                    {opt.label}
                  </ActionButton>
                );
              })}
            </div>
          </Surface>

          <label className="ds-subtle flex min-h-11 cursor-pointer items-center justify-between gap-4 p-4">
            <div>
              <div className="text-sm font-bold ds-ink">High-clarity glass</div>
              <div className="text-xs ds-muted">Higher surface opacity for equation contrast.</div>
            </div>
            <Switch
              checked={preferences.highClarity}
              onCheckedChange={(checked) => onChange({ ...preferences, highClarity: checked })}
            >
              <SwitchThumb />
            </Switch>
          </label>

          <label className="ds-subtle flex min-h-11 cursor-pointer items-center justify-between gap-4 p-4">
            <div>
              <div className="text-sm font-bold ds-ink">Reduce motion</div>
              <div className="text-xs ds-muted">Disable transitions and hover movement.</div>
            </div>
            <Switch
              checked={preferences.reducedMotion}
              onCheckedChange={(checked) => onChange({ ...preferences, reducedMotion: checked })}
            >
              <SwitchThumb />
            </Switch>
          </label>

          <Surface variant="subtle" className="space-y-3 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="mastery-backup-json" className="text-sm font-bold ds-ink">
                Progress backup (JSON)
              </label>
              <div className="flex gap-2">
                <ActionButton type="button" variant="secondary" size="sm" onClick={handleExport}>
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  Generate
                </ActionButton>
                <ActionButton type="button" variant="secondary" size="sm" onClick={handleImport}>
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  Restore
                </ActionButton>
              </div>
            </div>
            <textarea
              id="mastery-backup-json"
              rows={3}
              value={backupText}
              onChange={(e) => setBackupText(e.target.value)}
              placeholder="Paste saved JSON backup here…"
              spellCheck={false}
              className="ds-input font-mono text-xs"
            />
            {backupStatus && (
              <p
                role="status"
                aria-live="polite"
                className={`text-xs font-semibold ${backupStatus.ok ? 'ds-success' : 'ds-danger'}`}
              >
                {backupStatus.text}
              </p>
            )}
          </Surface>
        </div>

        <div className="mt-5 flex items-center justify-between border-t ds-divider pt-4 text-xs ds-muted">
          <span>
            Storage:{' '}
            <strong className="ds-ink">
              {runtimeTarget === 'desktop' ? 'SQLite (Desktop)' : 'Browser local storage'}
            </strong>
          </span>
          <DialogClose className="ds-btn ds-btn-primary">Close</DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  );
}
