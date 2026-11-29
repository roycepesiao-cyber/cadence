import { useEffect, useState } from 'react';
import { CheckIcon, SignOutIcon } from '@phosphor-icons/react';
import { User } from 'lucide-react';
import { Drawer } from 'vaul';
import { THEME_LABELS } from '../data/constants';
import { useApp } from '../context/AppContext';
import { ThemeId } from '../types/cadence';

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
    setTheme,
    updateDisplayName,
    signOut,
  } = useApp();

  const [nameInput, setNameInput] = useState(profile.display_name ?? '');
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
              ? 'fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[90vh] w-full max-w-md flex-col overflow-hidden rounded-t-[28px] bg-elevated shadow-elevate outline-none'
              : 'fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col overflow-hidden rounded-l-[24px] bg-elevated shadow-elevate outline-none'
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
                Personalize your account and theme.
              </Drawer.Description>
            </div>
            <Drawer.Close asChild>
              <button
                type="button"
                data-vaul-no-drag
                onPointerDown={(e) => e.stopPropagation()}
                onClick={onClose}
                className="pressable min-h-[44px] rounded-full px-3 text-[15px] font-bold text-accent hover:opacity-80"
              >
                Done
              </button>
            </Drawer.Close>
          </div>

          <div className="flex-1 space-y-5 overflow-y-auto overflow-x-hidden px-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-4 sm:pb-6">
            {/* Account Card */}
            {authUser && (
              <section>
                <h3 className="mb-2 px-1 text-[13px] font-bold text-subink">Account</h3>
                <div className="neu-card flex items-center justify-between gap-3 rounded-[18px] p-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="neu-inset flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-accent">
                      <User className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[15px] font-bold text-ink">{displayName}</p>
                      <p className="truncate text-[12px] font-medium text-subink">{authUser.email}</p>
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
                    className="neu-btn inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-[12px] px-3.5 py-2 text-[13px] font-bold text-danger"
                  >
                    <SignOutIcon className="h-4 w-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </section>
            )}

            {/* Display Name */}
            <section>
              <label htmlFor="display-name-input" className="mb-2 block px-1 text-[13px] font-bold text-subink">
                Display Name
              </label>
              <input
                id="display-name-input"
                type="text"
                data-vaul-no-drag
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                onBlur={() => updateDisplayName(nameInput)}
                placeholder={`Auto: ${displayName}`}
                className="neu-inset min-h-[44px] w-full rounded-[14px] px-3.5 py-2.5 text-[15px] font-semibold text-ink outline-none focus:ring-2 focus:ring-accent"
              />
              <p className="mt-1 px-1 text-[11px] text-subink">
                Leave blank to use your signed-in account name ({displayName}).
              </p>
            </section>

            {/* Appearance */}
            <section>
              <h3 className="mb-2 px-1 text-[13px] font-bold text-subink">Appearance</h3>
              <div
                role="radiogroup"
                aria-label="Appearance mode"
                data-vaul-no-drag
                className="neu-inset grid grid-cols-3 gap-1 rounded-[14px] p-1"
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
                      className={`pressable min-h-[38px] rounded-[11px] px-2 text-[13px] font-bold transition-colors ${
                        selected ? 'neu-card text-ink' : 'text-subink hover:text-ink'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Color Theme */}
            <section>
              <h3 className="mb-2 px-1 text-[13px] font-bold text-subink">Color Theme</h3>
              <div data-vaul-no-drag className="grid grid-cols-2 gap-2.5">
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
                      className={`pressable flex min-h-[46px] items-center justify-between rounded-[14px] px-3 py-2 text-left text-[13px] font-bold transition-colors ${
                        active
                          ? 'bg-accent/15 text-ink ring-2 ring-inset ring-accent'
                          : unlocked
                          ? 'neu-btn text-ink'
                          : 'bg-muted/50 text-subink opacity-55'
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
            </section>
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
