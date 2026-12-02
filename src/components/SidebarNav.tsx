import {
  CheckSquareIcon,
  FlameIcon,
  GearIcon,
  KanbanIcon,
  SparkleIcon,
  TrophyIcon,
  UserIcon,
} from '@phosphor-icons/react';
import NumberFlow from '@number-flow/react';
import { MessageSquare, Timer } from 'lucide-react';
import { CadenceLogo } from './CadenceLogo';
import { PearlIcon } from './CoquetteMotifs';
import { formatTimerClock } from './FocusTimerBar';
import { useApp } from '../context/AppContext';
import { isBoostActive } from '../lib/gameEngine';
import { ScreenId } from '../types/cadence';

interface SidebarNavProps {
  onOpenSettings: () => void;
  onSelectScreen: (screen: ScreenId) => void;
}

const NAV_ITEMS: { id: ScreenId; label: string; icon: typeof CheckSquareIcon; shortcut: string }[] = [
  { id: 'today', label: 'Today', icon: CheckSquareIcon, shortcut: '1' },
  { id: 'projects', label: 'Projects', icon: KanbanIcon, shortcut: '2' },
  { id: 'arena', label: 'Arena', icon: TrophyIcon, shortcut: '3' },
  { id: 'profile', label: 'Profile', icon: UserIcon, shortcut: '4' },
];

export function SidebarNav({ onOpenSettings, onSelectScreen }: SidebarNavProps) {
  const { screen, profile, unreadRivalCount, openRivalChat, focusTimer } = useApp();
  const boostOn = isBoostActive(profile);

  return (
    <aside
      aria-label="Sidebar"
      className="hidden bg-sidebar md:sticky md:top-0 md:flex md:h-screen md:w-[252px] md:shrink-0 md:flex-col md:border-r md:border-separator"
    >
      <div className="flex items-center gap-2.5 px-4 pb-4 pt-5">
        <CadenceLogo className="h-8 w-8 shrink-0 shadow-sm" />
        <span className="font-serif text-[21px] font-bold tracking-[-0.015em] text-ink">
          Cadence
        </span>
      </div>

      <nav aria-label="Primary" className="flex-1 space-y-1.5 px-3">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = screen === item.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-current={active ? 'page' : undefined}
              onClick={() => onSelectScreen(item.id)}
              className={`pressable flex min-h-[44px] w-full items-center justify-between rounded-[12px] px-3 text-[15px] font-bold transition-colors ${
                active
                  ? 'neu-card text-ink'
                  : 'hover-row text-subink hover:text-ink'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Icon
                  className={`h-[18px] w-[18px] ${active ? 'text-accent' : 'text-subink'}`}
                  weight={active ? 'fill' : 'regular'}
                />
                <span>{item.label}</span>
              </span>
              <span className="text-[11px] font-semibold tabular-nums text-subink/70">
                Alt+{item.shortcut}
              </span>
            </button>
          );
        })}

        <div className="space-y-2 pt-3">
          {focusTimer.running && screen !== 'today' && (
            <button
              type="button"
              onClick={() => onSelectScreen('today')}
              className="coquette-btn flex min-h-[40px] w-full items-center justify-between rounded-[12px] px-3 text-[13px] font-bold"
            >
              <span className="flex items-center gap-2">
                <Timer className="h-4 w-4" />
                <span>Focusing</span>
              </span>
              <span className="tabular-nums">{formatTimerClock(focusTimer.remainingSec)}</span>
            </button>
          )}

          <button
            type="button"
            onClick={openRivalChat}
            className="neu-btn flex min-h-[44px] w-full items-center justify-between rounded-[12px] px-3 text-[14px] font-bold text-ink"
          >
            <span className="flex items-center gap-2.5">
              <MessageSquare className="h-[17px] w-[17px] text-accent" />
              <span>Chats</span>
            </span>
            {unreadRivalCount > 0 && (
              <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-accentfill px-1.5 text-[10px] font-bold tabular-nums text-white">
                {unreadRivalCount}
              </span>
            )}
          </button>
        </div>
      </nav>

      <div className="space-y-3 border-t border-separator p-3">
        <div className="neu-inset flex flex-wrap items-center justify-between gap-2 rounded-[12px] px-3 py-2 text-[13px] tabular-nums">
          <span className="inline-flex items-center gap-1.5 font-bold text-ink">
            <PearlIcon className="h-4 w-4 text-accent" />
            <NumberFlow value={profile.coins} />
          </span>
          <span className="inline-flex items-center gap-1 font-bold text-subink">
            <FlameIcon className="h-3.5 w-3.5 text-accent" />
            <NumberFlow value={profile.streak_count} suffix="d" />
          </span>
          {boostOn && (
            <span className="inline-flex items-center gap-1 rounded-full bg-accent/15 px-2 py-0.5 text-[11px] font-bold text-accent">
              <SparkleIcon className="h-3 w-3" />
              2x
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={onOpenSettings}
          className="pressable hover-row flex min-h-[40px] w-full items-center justify-between rounded-[10px] px-3 text-[14px] font-semibold text-subink hover:text-ink"
        >
          <span className="flex items-center gap-2.5">
            <GearIcon className="h-[18px] w-[18px]" />
            <span>Settings</span>
          </span>
          <span className="text-[11px] font-medium text-subink/70">Ctrl+,</span>
        </button>
      </div>
    </aside>
  );
}
