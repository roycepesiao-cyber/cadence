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
  const [burstKey, setBurstKey] = useState(0);
  const [showXpFloat, setShowXpFloat] = useState(false);

  const target = getHabitTarget(habit);
  const completed = progress >= target;
  const pct = Math.min(100, Math.round((progress / target) * 100));

  const triggerCelebration = () => {
    setBurstKey((k) => k + 1);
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
    <motion.div
      animate={completed ? { scale: [1, 1.02, 1] } : { scale: 1 }}
      transition={{ duration: 0.26, ease: [0.23, 1, 0.32, 1] }}
      className={`relative overflow-hidden rounded-[20px] p-3.5 transition-all ${
        completed
          ? 'neu-inset border border-win/35 bg-win/10'
          : 'neu-card border border-separator'
      }`}
    >
      {/* Radial ring burst */}
      <AnimatePresence>
        {burstKey > 0 && completed && (
          <motion.span
            key={burstKey}
            initial={{ scale: 0.4, opacity: 0.55 }}
            animate={{ scale: 3, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            aria-hidden="true"
            className="pointer-events-none absolute left-6 top-6 h-8 w-8 rounded-full border-2 border-win"
          />
        )}
      </AnimatePresence>

      <div className="flex items-start justify-between gap-2.5">
        <button
          type="button"
          onClick={habit.goalType === 'check' ? handleCheckToggle : () => handleStep(1)}
          className="flex min-w-0 flex-1 items-center gap-3 text-left"
        >
          <span
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[13px] shadow-sm transition-transform active:scale-95"
            style={{
              backgroundColor: completed ? habit.color : `${habit.color}20`,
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
                  transition={{ duration: 0.24, ease: 'easeOut' }}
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
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.45 }}
                className="inline-flex rounded-full bg-winfill px-2.5 py-0.5 text-[11px] font-bold tabular-nums text-white shadow-sm"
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

      {/* Numerical Goal Controls */}
      {habit.goalType === 'number' && (
        <div className="mt-3 flex items-center gap-2.5">
          <div className="min-w-0 flex-1">
            <div className="mb-1 flex items-center justify-between text-[11px] font-bold tabular-nums">
              <span className={completed ? 'text-win' : 'text-ink'}>
                {progress} / {target} {habit.unit}
              </span>
              <span className="text-subink">{pct}%</span>
            </div>
            <div className="neu-inset h-1.5 w-full overflow-hidden rounded-full">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${pct}%`,
                  backgroundColor: completed ? 'rgb(var(--win-rgb))' : habit.color,
                }}
              />
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={progress <= 0}
              onClick={() => handleStep(-1)}
              aria-label={`Decrease ${habit.name}`}
              className="neu-btn flex h-8 w-8 items-center justify-center rounded-[10px] text-subink disabled:opacity-35"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => handleStep(1)}
              aria-label={`Add 1 to ${habit.name}`}
              className="flex h-8 items-center gap-0.5 rounded-[10px] px-2.5 text-[12px] font-bold text-white shadow-sm transition-transform active:scale-95"
              style={{ backgroundColor: habit.color }}
            >
              <Plus className="h-3.5 w-3.5" />
              <span>1</span>
            </button>
          </div>
        </div>
      )}
    </motion.div>
  );
}
