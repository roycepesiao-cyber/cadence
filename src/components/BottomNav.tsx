import { motion } from 'framer-motion';
import { CheckSquareIcon, KanbanIcon, TrophyIcon, UserIcon } from '@phosphor-icons/react';
import { useApp } from '../context/AppContext';
import { ScreenId } from '../types/cadence';

interface BottomNavProps {
  onSelectScreen: (screen: ScreenId) => void;
}

const NAV_ITEMS: { id: ScreenId; label: string; icon: typeof CheckSquareIcon }[] = [
  { id: 'today', label: 'Today', icon: CheckSquareIcon },
  { id: 'projects', label: 'Projects', icon: KanbanIcon },
  { id: 'arena', label: 'Arena', icon: TrophyIcon },
  { id: 'profile', label: 'Profile', icon: UserIcon },
];

export function BottomNav({ onSelectScreen }: BottomNavProps) {
  const { screen } = useApp();

  return (
    <nav
      aria-label="Primary"
      className="fixed bottom-0 left-0 right-0 z-30 border-t border-separator bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
    >
      <div className="mx-auto grid max-w-md grid-cols-4 gap-1 px-2 py-1.5">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = screen === item.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-current={active ? 'page' : undefined}
              onClick={() => onSelectScreen(item.id)}
              className="pressable relative flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-[12px] px-1 py-1 text-[11px] font-bold transition-colors"
            >
              {active && (
                <motion.span
                  layoutId="nav-pill"
                  transition={{ type: 'spring', bounce: 0, duration: 0.28 }}
                  className="absolute inset-0 rounded-[12px] bg-accent/12"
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
                  active ? 'text-ink' : 'text-subink'
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
