import { motion } from 'framer-motion';
import { CheckSquareIcon, KanbanIcon, TrophyIcon } from '@phosphor-icons/react';
import { MessageSquare } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ScreenId } from '../types/cadence';

interface BottomNavProps {
  onSelectScreen: (screen: ScreenId) => void;
}

const NAV_ITEMS: { id: ScreenId; label: string; icon: typeof CheckSquareIcon }[] = [
  { id: 'today', label: 'Today', icon: CheckSquareIcon },
  { id: 'projects', label: 'Projects', icon: KanbanIcon },
  { id: 'arena', label: 'Arena', icon: TrophyIcon },
];

export function BottomNav({ onSelectScreen }: BottomNavProps) {
  const { screen, unreadRivalCount, totalChatCount, openRivalChat } = useApp();

  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed bottom-0 left-0 right-0 z-20 h-24 bg-gradient-to-t from-bg via-bg/85 to-transparent md:hidden"
      />
      <div className="pointer-events-none fixed bottom-[calc(0.75rem+env(safe-area-inset-bottom))] left-0 right-0 z-30 flex justify-center px-3 md:hidden">
        <nav
          aria-label="Primary"
          className="liquid-glass-dock pointer-events-auto w-full max-w-md rounded-full p-1.5"
        >
          <div className="grid grid-cols-4 gap-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = screen === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={active ? 'page' : undefined}
                  onClick={() => onSelectScreen(item.id)}
                  className="pressable relative flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-full px-1 py-1.5 text-[11px] font-bold transition-colors"
                >
                  {active && (
                    <motion.span
                      layoutId="nav-pill"
                      transition={{ type: 'spring', bounce: 0, duration: 0.3 }}
                      className="absolute inset-0 rounded-full bg-accent/18"
                    />
                  )}
                  <span
                    className={`relative z-10 transition-colors ${
                      active ? 'text-accent' : 'text-subink'
                    }`}
                  >
                    <Icon className="h-5 w-5" weight={active ? 'fill' : 'regular'} />
                  </span>
                  <span
                    className={`relative z-10 leading-none transition-colors ${
                      active ? 'text-accent' : 'text-subink'
                    }`}
                  >
                    {item.label}
                  </span>
                </button>
              );
            })}

            <button
              type="button"
              onClick={openRivalChat}
              className="pressable relative flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-full px-1 py-1.5 text-[11px] font-bold text-subink transition-colors hover:text-ink"
            >
              <span className="relative">
                <MessageSquare className="h-5 w-5" />
                {totalChatCount > 0 && (
                  <span
                    className={`absolute -right-2.5 -top-1 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 text-[9px] font-bold tabular-nums ${
                      unreadRivalCount > 0
                        ? 'bg-accentfill text-white'
                        : 'bg-muted text-ink'
                    }`}
                  >
                    {totalChatCount}
                  </span>
                )}
              </span>
              <span className="leading-none">Chats</span>
            </button>
          </div>
        </nav>
      </div>
    </>
  );
}
