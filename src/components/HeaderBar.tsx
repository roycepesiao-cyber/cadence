import { GearIcon, SparkleIcon } from '@phosphor-icons/react';
import NumberFlow from '@number-flow/react';
import { MessageSquare } from 'lucide-react';
import { CadenceLogo } from './CadenceLogo';
import { PearlIcon } from './CoquetteMotifs';
import { useApp } from '../context/AppContext';
import { isBoostActive } from '../lib/gameEngine';

interface HeaderBarProps {
  onOpenSettings: () => void;
}

export function HeaderBar({ onOpenSettings }: HeaderBarProps) {
  const { profile, unreadRivalCount, totalChatCount, openRivalChat } = useApp();
  const boostOn = isBoostActive(profile);

  return (
    <header className="liquid-glass-bar sticky top-0 z-20 pt-[env(safe-area-inset-top)] md:hidden">
      <div className="mx-auto flex h-14 max-w-2xl items-center justify-between px-4">
        <div className="flex min-w-0 items-center gap-2">
          <CadenceLogo className="h-7 w-7 shrink-0" />
          <span className="truncate font-serif text-[20px] font-bold italic tracking-[-0.015em] text-ink">
            Cadence
          </span>
          {profile.bad_day_mode && (
            <span className="inline-flex items-center rounded-full bg-win/15 px-2 py-0.5 text-[11px] font-bold text-win">
              Low-Energy
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {boostOn && (
            <span className="inline-flex items-center gap-1 rounded-full bg-accent/15 px-2 py-0.5 text-[11px] font-bold text-accent">
              <SparkleIcon className="h-3 w-3" />
              2x
            </span>
          )}

          <div
            aria-label={`${profile.coins} coins`}
            className="neu-inset inline-flex min-h-[32px] items-center gap-1.5 rounded-full px-2.5 py-1 text-[13px] font-bold tabular-nums text-ink"
          >
            <PearlIcon className="h-4 w-4 text-accent" />
            <NumberFlow value={profile.coins} />
          </div>

          <button
            type="button"
            onClick={openRivalChat}
            aria-label="Open Chats"
            className="pressable relative flex h-10 w-10 items-center justify-center rounded-full text-ink"
          >
            <MessageSquare className="h-4 w-4" />
            {totalChatCount > 0 && (
              <span
                className={`absolute right-0.5 top-1 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 text-[9px] font-bold tabular-nums ${
                  unreadRivalCount > 0
                    ? 'bg-accentfill text-white'
                    : 'bg-muted text-ink'
                }`}
              >
                {totalChatCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Open Settings"
            className="pressable flex h-10 w-10 items-center justify-center rounded-full text-ink"
          >
            <GearIcon className="h-5 w-5" />
          </button>
        </div>
      </div>
    </header>
  );
}
