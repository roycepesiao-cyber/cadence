import { useEffect, useRef, useState } from 'react';
import {
  CheckIcon,
  CloudCheckIcon,
  InfoIcon,
  PaletteIcon,
  SignOutIcon,
  UserCircleIcon,
} from '@phosphor-icons/react';
import { Download, Upload, User } from 'lucide-react';
import { toast } from 'sonner';
import { Drawer } from 'vaul';
import { THEME_LABELS } from '../data/constants';
import { useApp } from '../context/AppContext';
import { getTodayKey } from '../lib/storage';
import { SyncStatus, ThemeId } from '../types/cadence';

export type AppearanceMode = 'system' | 'light' | 'dark';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  appearance: AppearanceMode;
  onChangeAppearance: (mode: AppearanceMode) => void;
}

const THEME_SWATCHES: Record<ThemeId, { bg: string; win: string; accent: string }> = {
  default: { bg: '#FCEEF2', win: '#227646', accent: '#D64472' },
  matcha: { bg: '#EDF3EC', win: '#246940', accent: '#93542C' },
  espresso: { bg: '#F2ECE6', win: '#2A6A42', accent: '#9E442A' },
  dusk: { bg: '#ECF0F8', win: '#1A743A', accent: '#0066CC' },
};

const APPEARANCE_OPTIONS: { id: AppearanceMode; label: string }[] = [
  { id: 'system', label: 'System' },
  { id: 'light', label: 'Light' },
  { id: 'dark', label: 'Dark' },
];

const SYNC_BADGES: Record<SyncStatus, { label: string; tone: string }> = {
  idle: { label: 'Ready', tone: 'bg-muted text-subink' },
  syncing: { label: 'Syncing...', tone: 'bg-accent/15 text-accent' },
  synced: { label: 'Synced', tone: 'bg-win/15 text-win' },
  offline: { label: 'Offline', tone: 'bg-amber-500/15 text-amber-700 dark:text-amber-300' },
  error: { label: 'Sync Error', tone: 'bg-danger/15 text-danger' },
  local: { label: 'Local Storage', tone: 'bg-muted text-subink' },
};

export function SettingsModal({
  open,
  onClose,
  appearance,
  onChangeAppearance,
}: SettingsModalProps) {
  const {
    authUser,
    profile,
    displayName,
    arena,
    syncStatus,
    lastSyncedAt,
    setTheme,
    updateDisplayName,
    exportWorkspaceJson,
    importWorkspaceJson,
    signOut,
  } = useApp();

  const [nameInput, setNameInput] = useState(profile.display_name ?? '');
  const [pendingBackupRaw, setPendingBackupRaw] = useState<string | null>(null);
  const [pendingBackupName, setPendingBackupName] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isCompact, setIsCompact] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 639px)').matches : false
  );

  useEffect(() => {
    setNameInput(profile.display_name ?? '');
  }, [profile.display_name]);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 639px)');
    const update = () => setIsCompact(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const handleSaveName = () => {
    updateDisplayName(nameInput);
    toast.success('Display name saved');
  };

  const handleExportBackup = () => {
    const json = exportWorkspaceJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `cadence-backup-${getTodayKey()}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    toast.success('Workspace backup downloaded.');
  };

  const handleChooseImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      setPendingBackupRaw(content);
      setPendingBackupName(file.name);
    };
    reader.readAsText(file);
  };

  const handleConfirmImport = () => {
    if (!pendingBackupRaw) return;
    const res = importWorkspaceJson(pendingBackupRaw);
    if (!res.ok) {
      toast.error(res.error ?? 'Failed to import backup.');
      return;
    }
    setPendingBackupRaw(null);
    setPendingBackupName('');
  };

  return (
    <Drawer.Root
      key={isCompact ? 'sheet-bottom' : 'sheet-right'}
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
      shouldScaleBackground={isCompact}
      direction={isCompact ? 'bottom' : 'right'}
    >
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 z-40 bg-black/45 backdrop-blur-sm" />
        <Drawer.Content
          className={
            isCompact
              ? 'fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[90vh] w-full max-w-md flex-col overflow-hidden rounded-t-[28px] border-t border-separator bg-elevated shadow-elevate outline-none'
              : 'fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col overflow-hidden rounded-l-[24px] border-l border-separator bg-elevated shadow-elevate outline-none'
          }
        >
          {isCompact && (
            <Drawer.Handle className="mx-auto mb-1 mt-2.5 h-1 w-9 shrink-0 rounded-full bg-subink/30" />
          )}

          <div className="flex shrink-0 items-center justify-between border-b border-separator px-5 py-3.5">
            <div>
              <Drawer.Title className="font-sans text-[17px] font-bold tracking-[-0.02em] text-ink">
                Settings
              </Drawer.Title>
              <Drawer.Description className="text-[12px] text-subink">
                Account, appearance, and workspace preferences.
              </Drawer.Description>
            </div>
            <Drawer.Close asChild>
              <button
                type="button"
                data-vaul-no-drag
                onPointerDown={(e) => e.stopPropagation()}
                onClick={onClose}
                className="pressable min-h-[40px] rounded-full px-3 text-[15px] font-bold text-accent hover:opacity-80"
              >
                Done
              </button>
            </Drawer.Close>
          </div>

          <div className="flex-1 space-y-5 overflow-y-auto overflow-x-hidden px-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-4 sm:pb-6">
            {/* Account Card */}
            {authUser && (
              <section className="neu-card rounded-[20px] p-4">
                <p className="mb-3 flex items-center gap-1.5 text-[13px] font-bold text-subink">
                  <UserCircleIcon className="h-4 w-4 text-accent" weight="bold" />
                  <span>Account</span>
                </p>
                <div className="flex items-center gap-3">
                  <span className="neu-inset flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-accent">
                    <User className="h-5 w-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[15px] font-bold text-ink">{displayName}</p>
                    <p className="truncate text-[12px] font-medium text-subink">
                      {authUser.mode === 'guest'
                        ? 'Guest Mode · Saved locally on this device'
                        : authUser.email}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  data-vaul-no-drag
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={() => {
                    onClose();
                    signOut();
                  }}
                  className="larpr-cta-outline mt-3.5 inline-flex min-h-[40px] items-center gap-2 rounded-full px-4 text-[13px] font-bold text-danger"
                >
                  <SignOutIcon className="h-4 w-4" />
                  <span>{authUser.mode === 'guest' ? 'Sign In / Exit Guest' : 'Sign Out'}</span>
                </button>
              </section>
            )}

            {/* Profile & Preferences Card */}
            <section className="neu-card space-y-4 rounded-[20px] p-4">
              <p className="flex items-center gap-1.5 text-[13px] font-bold text-subink">
                <PaletteIcon className="h-4 w-4 text-accent" weight="bold" />
                <span>Profile &amp; theme</span>
              </p>

              {/* Display Name with Explicit Save */}
              <div>
                <label htmlFor="display-name-input" className="mb-1.5 block text-[13px] font-bold text-ink">
                  Display Name
                </label>
                <div className="flex gap-2">
                  <input
                    id="display-name-input"
                    type="text"
                    data-vaul-no-drag
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleSaveName();
                      }
                    }}
                    placeholder={`Auto: ${displayName}`}
                    className="neu-inset min-h-[42px] min-w-0 flex-1 rounded-[12px] px-3.5 py-2 text-[14px] font-semibold text-ink outline-none focus:ring-2 focus:ring-accent"
                  />
                  <button
                    type="button"
                    data-vaul-no-drag
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={handleSaveName}
                    className="larpr-cta min-h-[42px] shrink-0 rounded-full px-4 text-[13px] font-bold"
                  >
                    Save
                  </button>
                </div>
                <p className="mt-1 text-[11px] text-subink">
                  {authUser?.mode === 'guest'
                    ? 'Leave blank to use Guest.'
                    : `Leave blank to use your signed-in account name (${displayName}).`}
                </p>
              </div>

              {/* Appearance */}
              <div>
                <h3 className="mb-1.5 text-[13px] font-bold text-ink">Appearance</h3>
                <div
                  role="radiogroup"
                  aria-label="Appearance mode"
                  data-vaul-no-drag
                  className="neu-inset grid grid-cols-3 gap-1 rounded-[12px] p-1"
                >
                  {APPEARANCE_OPTIONS.map((opt) => {
                    const selected = appearance === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => onChangeAppearance(opt.id)}
                        className={`pressable min-h-[36px] rounded-[9px] px-2 text-[13px] font-bold transition-colors ${
                          selected ? 'neu-card text-ink' : 'text-subink hover:text-ink'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Color Theme */}
              <div>
                <h3 className="mb-1.5 text-[13px] font-bold text-ink">Color Theme</h3>
                <div data-vaul-no-drag className="grid grid-cols-2 gap-2">
                  {(Object.keys(THEME_LABELS) as ThemeId[]).map((tId) => {
                    const unlocked = arena.purchased_themes.includes(tId);
                    const active = profile.active_theme === tId;
                    const swatch = THEME_SWATCHES[tId];
                    return (
                      <button
                        key={tId}
                        type="button"
                        disabled={!unlocked}
                        onClick={() => setTheme(tId)}
                        className={`pressable flex min-h-[44px] items-center justify-between rounded-[12px] px-3 py-2 text-left text-[13px] font-bold transition-colors ${
                          active
                            ? 'border-2 border-accent bg-accent/10 text-ink'
                            : unlocked
                            ? 'neu-btn text-ink'
                            : 'border border-separator bg-muted/40 text-subink opacity-50'
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-2">
                          <span className="flex shrink-0 items-center -space-x-1">
                            <span
                              className="h-3.5 w-3.5 rounded-full border border-separator"
                              style={{ backgroundColor: swatch.bg }}
                            />
                            <span
                              className="h-3.5 w-3.5 rounded-full border border-surface"
                              style={{ backgroundColor: swatch.win }}
                            />
                            <span
                              className="h-3.5 w-3.5 rounded-full border border-surface"
                              style={{ backgroundColor: swatch.accent }}
                            />
                          </span>
                          <span className="truncate">
                            {THEME_LABELS[tId].replace(' (Default)', '')}
                          </span>
                        </div>
                        {active && <CheckIcon className="h-4 w-4 shrink-0 text-accent" weight="bold" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Sync & Backup Card */}
            <section className="neu-card space-y-3.5 rounded-[20px] p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="flex items-center gap-1.5 text-[13px] font-bold text-subink">
                  <CloudCheckIcon className="h-4 w-4 text-accent" weight="bold" />
                  <span>Sync &amp; backup</span>
                </p>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${SYNC_BADGES[syncStatus].tone}`}
                >
                  {authUser?.mode === 'guest' ? 'Local Guest Mode' : SYNC_BADGES[syncStatus].label}
                </span>
              </div>

              {lastSyncedAt && authUser?.mode === 'supabase' && (
                <p className="text-[11px] text-subink">
                  Last synced at{' '}
                  {new Date(lastSyncedAt).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              )}

              <div data-vaul-no-drag className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={handleExportBackup}
                  className="neu-btn inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-[12px] px-3 text-[12px] font-bold text-ink"
                >
                  <Download className="h-3.5 w-3.5 text-accent" />
                  <span>Export (.json)</span>
                </button>

                <button
                  type="button"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={() => fileInputRef.current?.click()}
                  className="neu-btn inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-[12px] px-3 text-[12px] font-bold text-ink"
                >
                  <Upload className="h-3.5 w-3.5 text-accent" />
                  <span>Import (.json)</span>
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/json,.json"
                  onChange={handleChooseImportFile}
                  className="hidden"
                />
              </div>

              {pendingBackupRaw !== null && (
                <div
                  data-vaul-no-drag
                  className="rounded-[14px] border border-danger/35 bg-danger/5 p-3 text-[12px]"
                >
                  <p className="font-bold text-ink">
                    Replace current workspace with &ldquo;{pendingBackupName}&rdquo;?
                  </p>
                  <p className="mt-1 text-subink">
                    This overwrites your current tasks, habits, projects, and XP.
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={handleExportBackup}
                      className="neu-btn rounded-full px-3 py-1.5 text-[11px] font-bold text-ink"
                    >
                      Download Current Backup First
                    </button>
                    <button
                      type="button"
                      onClick={handleConfirmImport}
                      className="rounded-full bg-danger px-3 py-1.5 text-[11px] font-bold text-white"
                    >
                      Confirm Replace
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPendingBackupRaw(null);
                        setPendingBackupName('');
                      }}
                      className="neu-btn rounded-full px-3 py-1.5 text-[11px] font-bold text-subink"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </section>

            {/* About Card */}
            <section className="neu-card rounded-[20px] p-4">
              <p className="flex items-center gap-1.5 text-[13px] font-bold text-subink">
                <InfoIcon className="h-4 w-4 text-accent" weight="bold" />
                <span>About</span>
              </p>
              <p className="mt-2 text-[13px] font-medium leading-relaxed text-subink">
                Cadence keeps daily priorities, structured habits, and project milestones clear and calm without notification clutter.
              </p>
            </section>
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
