import { FlameIcon, GearIcon } from '@phosphor-icons/react';
import NumberFlow from '@number-flow/react';
import { MessageSquare } from 'lucide-react';
import { CadenceLogo } from './CadenceLogo';
import { PearlIcon } from './CoquetteMotifs';
import { useApp } from '../context/AppContext';

interface HeaderBarProps {
  onOpenSettings: () => void;
}

export function HeaderBar({ onOpenSettings }: HeaderBarProps) {
  const { profile, unreadRivalCount, totalChatCount, openRivalChat } = useApp();

  return (
    <header className="sticky top-0 z-20 border-b border-separator bg-surface/95 pt-[env(safe-area-inset-top)] backdrop-blur-md md:hidden">
      <div className="mx-auto flex h-14 max-w-2xl items-center justify-between px-4">
        <div className="flex min-w-0 items-center gap-2">
          <CadenceLogo className="h-7 w-7 shrink-0" />
          <span className="truncate font-serif text-[20px] font-bold italic tracking-[-0.015em] text-ink">
            Cadence
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <div
            aria-label={`${profile.streak_count} day streak`}
            className="inline-flex min-h-[32px] items-center gap-1 rounded-full border border-separator bg-muted/60 px-2.5 py-1 text-[12px] font-bold tabular-nums text-ink"
          >
            <FlameIcon className="h-3.5 w-3.5 text-accent" weight="fill" />
            <NumberFlow value={profile.streak_count} />
          </div>

          <div
            aria-label={`${profile.coins} coins`}
            className="inline-flex min-h-[32px] items-center gap-1 rounded-full border border-separator bg-muted/60 px-2.5 py-1 text-[12px] font-bold tabular-nums text-ink"
          >
            <PearlIcon className="h-3.5 w-3.5 text-accent" />
            <NumberFlow value={profile.coins} />
          </div>

          <button
            type="button"
            onClick={openRivalChat}
            aria-label="Open Chats"
            className="pressable relative flex h-9 w-9 items-center justify-center rounded-full text-ink hover:bg-muted/60"
          >
            <MessageSquare className="h-4 w-4" />
            {totalChatCount > 0 && (
              <span
                className={`absolute right-0.5 top-0.5 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 text-[9px] font-bold tabular-nums ${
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
            className="pressable flex h-9 w-9 items-center justify-center rounded-full text-ink hover:bg-muted/60"
          >
            <GearIcon className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
