import { FlameIcon, GearIcon } from '@phosphor-icons/react';
import NumberFlow from '@number-flow/react';
import { MessageSquare, Timer } from 'lucide-react';
import { CadenceLogo } from './CadenceLogo';
import { PearlIcon } from './CoquetteMotifs';
import { formatTimerClock } from './FocusTimerBar';
import { useApp } from '../context/AppContext';

interface HeaderBarProps {
  onOpenSettings: () => void;
}

export function HeaderBar({ onOpenSettings }: HeaderBarProps) {
  const { profile, unreadRivalCount, openRivalChat, focusTimer, screen, setScreen } = useApp();

  return (
    <header className="sticky top-0 z-20 border-b border-separator bg-surface/95 pt-[env(safe-area-inset-top)] backdrop-blur-md md:hidden">
      <div className="mx-auto flex h-14 max-w-2xl items-center justify-between px-4">
        <div className="flex min-w-0 items-center gap-2">
          <CadenceLogo className="h-7 w-7 shrink-0" />
          <span className="truncate font-serif text-[20px] font-bold tracking-[-0.015em] text-ink">
            Cadence
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {focusTimer.running && screen !== 'today' && (
            <button
              type="button"
              onClick={() => setScreen('today')}
              aria-label="Return to active focus timer"
              className="coquette-btn inline-flex min-h-[32px] items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold tabular-nums"
            >
              <Timer className="h-3 w-3" />
              <span>{formatTimerClock(focusTimer.remainingSec)}</span>
            </button>
          )}

          <div
            aria-label={`${profile.streak_count} day streak`}
            className="inline-flex min-h-[36px] items-center gap-1 rounded-full border border-separator bg-muted/60 px-2.5 py-1 text-[13px] font-bold tabular-nums text-ink"
          >
            <FlameIcon className="h-3.5 w-3.5 text-accent" weight="fill" />
            <NumberFlow value={profile.streak_count} />
          </div>

          <div
            aria-label={`${profile.coins} coins`}
            className="inline-flex min-h-[36px] items-center gap-1 rounded-full border border-separator bg-muted/60 px-2.5 py-1 text-[13px] font-bold tabular-nums text-ink"
          >
            <PearlIcon className="h-3.5 w-3.5 text-accent" />
            <NumberFlow value={profile.coins} />
          </div>

          <button
            type="button"
            onClick={openRivalChat}
            aria-label="Open Chats"
            className="pressable relative flex h-10 w-10 items-center justify-center rounded-full text-ink hover:bg-muted/60"
          >
            <MessageSquare className="h-[18px] w-[18px]" />
            {unreadRivalCount > 0 && (
              <span className="absolute right-0.5 top-0.5 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-accentfill px-1 text-[10px] font-bold tabular-nums text-white">
                {unreadRivalCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Open Settings"
            className="pressable flex h-10 w-10 items-center justify-center rounded-full text-ink hover:bg-muted/60"
          >
            <GearIcon className="h-[18px] w-[18px]" />
          </button>
        </div>
      </div>
    </header>
  );
}
