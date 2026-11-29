import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Minus, Pencil, Plus } from 'lucide-react';
import { formatHabitDurationLabel, formatHabitScheduleSummary, getHabitTarget } from '../lib/habitEngine';
import { HabitDef } from '../types/cadence';
import { HabitIcon } from './HabitIcon';

interface HabitTileProps {
  habit: HabitDef;
  progress: number;
  weeklyDoneCount: number;
  xpAmount: number;
  onIncrement: (habitId: string, delta: number, becameComplete: boolean) => void;
  onEdit: (habit: HabitDef) => void;
}

export function HabitTile({
  habit,
  progress,
  weeklyDoneCount,
  xpAmount,
  onIncrement,
  onEdit,
}: HabitTileProps) {
  const [showXpFloat, setShowXpFloat] = useState(false);

  const target = getHabitTarget(habit);
  const completed = progress >= target;
  const pct = Math.min(100, Math.round((progress / target) * 100));
  const filledSegments = Math.round((pct / 100) * 10);

  const triggerCelebration = () => {
    setShowXpFloat(true);
    window.setTimeout(() => setShowXpFloat(false), 850);
  };

  const handleCheckToggle = () => {
    const nextDelta = completed ? -1 : 1;
    if (!completed) triggerCelebration();
    onIncrement(habit.id, nextDelta, !completed);
  };

  const handleStep = (delta: number) => {
    const next = Math.max(0, progress + delta);
    const becameComplete = !completed && next >= target;
    if (becameComplete) triggerCelebration();
    onIncrement(habit.id, delta, becameComplete);
  };

  const subtitle =
    habit.frequencyType === 'weekly_target'
      ? `${weeklyDoneCount}/${habit.weeklyTarget} this week · ${formatHabitDurationLabel(habit)}`
      : `${formatHabitScheduleSummary(habit)} · ${formatHabitDurationLabel(habit)}`;

  return (
    <div
      className={`neu-card rounded-[18px] p-3.5 transition-colors ${
        completed ? 'border-win/45 bg-win/[0.06]' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-2.5">
        <button
          type="button"
          onClick={habit.goalType === 'check' ? handleCheckToggle : () => handleStep(1)}
          className="flex min-w-0 flex-1 items-center gap-3 text-left"
        >
          <span
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] transition-transform active:scale-95"
            style={{
              backgroundColor: completed ? habit.color : `${habit.color}1F`,
              color: completed ? '#FFFFFF' : habit.color,
            }}
          >
            {completed && habit.goalType === 'check' ? (
              <svg viewBox="0 0 16 16" className="h-5 w-5" fill="none" aria-hidden="true">
                <motion.path
                  d="M3.2 8.4L6.4 11.4L12.8 4.8"
                  stroke="currentColor"
                  strokeWidth="2.3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.22, ease: 'easeOut' }}
                />
              </svg>
            ) : (
              <HabitIcon icon={habit.icon} className="h-5 w-5" />
            )}
          </span>

          <div className="min-w-0 flex-1">
            <p className={`truncate text-[15px] font-bold ${completed ? 'text-win' : 'text-ink'}`}>
              {habit.name}
            </p>
            <p className="line-clamp-2 text-[11px] font-semibold leading-snug text-subink">
              {subtitle}
            </p>
          </div>
        </button>

        <div className="flex shrink-0 items-center gap-1.5">
          <AnimatePresence>
            {showXpFloat ? (
              <motion.span
                key="xp-pop"
                initial={{ opacity: 0, y: 6, scale: 0.85 }}
                animate={{ opacity: 1, y: -3, scale: 1 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.4 }}
                className="inline-flex rounded-full bg-winfill px-2.5 py-0.5 text-[11px] font-bold tabular-nums text-white"
              >
                +{xpAmount} XP
              </motion.span>
            ) : (
              <span
                className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums ${
                  completed ? 'bg-win/15 text-win' : 'bg-muted text-subink'
                }`}
              >
                {completed ? 'Done' : `+${xpAmount} XP`}
              </span>
            )}
          </AnimatePresence>

          <button
            type="button"
            aria-label={`Edit ${habit.name}`}
            onClick={() => onEdit(habit)}
            className="neu-btn flex h-7 w-7 items-center justify-center rounded-full text-subink hover:text-ink"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Larpr-style 10-Segment Progress Row */}
      <div className="mt-3 flex items-center justify-between gap-2.5">
        <div className="flex flex-1 items-center gap-1" aria-hidden="true">
          {Array.from({ length: 10 }).map((_, i) => (
            <span
              key={i}
              className="h-2 flex-1 rounded-[2px] transition-colors"
              style={{
                backgroundColor:
                  i < filledSegments
                    ? completed
                      ? 'rgb(var(--win-rgb))'
                      : habit.color
                    : 'rgb(var(--muted-rgb))',
              }}
            />
          ))}
        </div>

        {habit.goalType === 'number' ? (
          <div className="flex shrink-0 items-center gap-1.5">
            <span className="text-[11px] font-bold tabular-nums text-subink">
              {progress}/{target} {habit.unit}
            </span>
            <button
              type="button"
              disabled={progress <= 0}
              onClick={() => handleStep(-1)}
              aria-label={`Decrease ${habit.name}`}
              className="neu-btn flex h-7 w-7 items-center justify-center rounded-[8px] text-subink disabled:opacity-35"
            >
              <Minus className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={() => handleStep(1)}
              aria-label={`Add 1 to ${habit.name}`}
              className="flex h-7 items-center gap-0.5 rounded-[8px] px-2 text-[11px] font-bold text-white transition-transform active:scale-95"
              style={{ backgroundColor: habit.color }}
            >
              <Plus className="h-3 w-3" />
              <span>1</span>
            </button>
          </div>
        ) : (
          <span className="shrink-0 text-[11px] font-bold tabular-nums text-subink">
            {pct}%
          </span>
        )}
      </div>
    </div>
  );
}
