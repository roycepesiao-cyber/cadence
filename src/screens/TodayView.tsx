import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckIcon, PencilSimpleIcon, PlusIcon, ShieldIcon, SparkleIcon } from '@phosphor-icons/react';
import NumberFlow from '@number-flow/react';
import { HabitModal } from '../components/HabitModal';
import { HabitTile } from '../components/HabitTile';
import { ProgressBar, ProgressRing } from '../components/ProgressBar';
import { RankBadge } from '../components/RankBadges';
import { TodayCharts } from '../components/TodayCharts';
import { POINTS } from '../data/constants';
import { useApp } from '../context/AppContext';
import { celebrateHabit, celebrateSoft } from '../lib/celebrate';
import {
  computeXpGain,
  formatRemainingTime,
  getRankForXp,
  getWeeklyActivityData,
} from '../lib/gameEngine';
import {
  getHabitProgressOnDate,
  getHabitWeeklyCompletions,
  isHabitCompletedOnDate,
  isHabitScheduledForDate,
} from '../lib/habitEngine';
import { HabitDef } from '../types/cadence';

function getGreeting(name: string): string {
  const h = new Date().getHours();
  if (h < 12) return `Good Morning, ${name}`;
  if (h < 18) return `Good Afternoon, ${name}`;
  return `Good Evening, ${name}`;
}

function getMotivationLine(completed: number, total: number, badDay: boolean): string {
  if (badDay) return 'Take it slow today. Your streak is safely frozen.';
  if (total > 0 && completed === total) return 'Everything on today’s list is done. Strong finish.';
  if (completed > 0) return 'Solid momentum. Pick the next small step and keep moving.';
  return 'Start with one small win. Momentum follows action.';
}

function formatReadableDate(dateStr: string): string {
  const parts = dateStr.split('-').map(Number);
  if (parts.length === 3 && parts.every((n) => !Number.isNaN(n))) {
    const localDate = new Date(parts[0], parts[1] - 1, parts[2]);
    return new Intl.DateTimeFormat('en-US', {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
    }).format(localDate);
  }
  return dateStr;
}

export function TodayView() {
  const {
    profile,
    displayName,
    todayLog,
    allLogs,
    habits,
    toggleTopTask,
    addHabit,
    updateHabit,
    deleteHabit,
    incrementHabit,
    toggleBadDayMode,
    toggleBadDayItem,
    setCheckInOpen,
  } = useApp();

  const [habitModalOpen, setHabitModalOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<HabitDef | null>(null);
  const [showAllHabits, setShowAllHabits] = useState(false);

  const { current, next, progressPct } = getRankForXp(profile.total_xp);
  const activeTasks = todayLog.top_tasks.filter((t) => t.title.trim().length > 0);
  const completedTasks = activeTasks.filter((t) => t.done).length;

  const dueHabits = useMemo(
    () => habits.filter((h) => isHabitScheduledForDate(h, todayLog.log_date)),
    [habits, todayLog.log_date]
  );
  const visibleHabits = showAllHabits ? habits : dueHabits;
  const completedHabits = dueHabits.filter((h) => isHabitCompletedOnDate(h, todayLog)).length;

  const totalActionItems = activeTasks.length + dueHabits.length;
  const completedActionItems = completedTasks + completedHabits;
  const dailyPct =
    totalActionItems === 0 ? 0 : Math.round((completedActionItems / totalActionItems) * 100);
  const nextTaskId = activeTasks.find((t) => !t.done)?.id ?? null;

  const weeklyData = useMemo(() => getWeeklyActivityData(allLogs, habits), [allLogs, habits]);
  const boostRemaining = formatRemainingTime(profile.xp_boost_until);
  const habitXpAmount = computeXpGain(POINTS.HABIT_XP, profile);
  const taskXpAmount = computeXpGain(POINTS.TOP_TASK_XP, profile);

  const handleToggleTopTask = (taskId: string, currentlyDone: boolean) => {
    toggleTopTask(taskId);
    if (!currentlyDone && completedTasks + 1 === activeTasks.length && activeTasks.length > 0) {
      celebrateSoft();
    }
  };

  const handleIncrementHabit = (habitId: string, delta: number, becameComplete: boolean) => {
    incrementHabit(habitId, delta);
    if (becameComplete) {
      celebrateHabit();
    }
  };

  return (
    <div className="mx-auto max-w-2xl">
      {/* Header with Greeting + Strategic Low-Energy Mode Toggle */}
      <header className="flex flex-col gap-3 px-0.5 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="font-serif text-[30px] font-bold italic leading-tight tracking-[-0.015em] text-ink sm:text-[34px]">
            {profile.bad_day_mode ? `Rest Gently, ${displayName}` : getGreeting(displayName)}
          </h1>
          <p className="mt-1 text-[14px] font-semibold text-subink">
            {getMotivationLine(completedActionItems, totalActionItems, profile.bad_day_mode)}
          </p>
          <p className="mt-1 text-[13px] font-semibold tabular-nums text-subink/85">
            {formatReadableDate(todayLog.log_date)} ·{' '}
            <NumberFlow value={profile.streak_count} suffix="d streak" /> ·{' '}
            <NumberFlow
              value={profile.weekly_freezes_left}
              suffix={profile.weekly_freezes_left === 1 ? ' freeze' : ' freezes'}
            />
          </p>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={profile.bad_day_mode}
          onClick={toggleBadDayMode}
          className={`inline-flex min-h-[42px] shrink-0 items-center gap-2 self-start rounded-full px-4 py-2 text-[13px] font-bold transition-all ${
            profile.bad_day_mode
              ? 'bg-winfill text-white shadow-md ring-2 ring-win/40'
              : 'neu-btn text-ink'
          }`}
        >
          <ShieldIcon className="h-4 w-4 shrink-0" weight={profile.bad_day_mode ? 'fill' : 'regular'} />
          <span>{profile.bad_day_mode ? 'Low-Energy: ON' : 'Low-Energy Mode'}</span>
        </button>
      </header>

      {/* Low-Energy Banner */}
      {profile.bad_day_mode && (
        <div className="liquid-glass-card mt-4 flex items-center gap-3 rounded-[18px] border-win/40 bg-win/10 px-4 py-3 text-[13px] font-bold text-win">
          <ShieldIcon className="h-5 w-5 shrink-0" weight="fill" />
          <span>
            Low-Energy Mode Active: Work tasks hidden, streak frozen, and chats muted.
          </span>
        </div>
      )}

      {/* Hero Liquid Glass Progress Card */}
      <section aria-label="Daily progress" className="coquette-hero mt-5 rounded-[26px] p-5">
        <div className="flex items-center justify-between gap-5">
          <div className="min-w-0 flex-1 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-2">
                <RankBadge rankId={current.id} size={28} />
                <span className="text-[14px] font-bold text-ink">{current.name} Rank</span>
              </div>
              {boostRemaining && (
                <span className="inline-flex items-center gap-1 rounded-full bg-accentfill px-2.5 py-0.5 text-[11px] font-bold text-white">
                  <SparkleIcon className="h-3 w-3" weight="fill" />
                  2x XP ({boostRemaining})
                </span>
              )}
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-[13px]">
                <span className="font-bold tabular-nums text-ink">
                  <NumberFlow value={profile.weekly_xp} suffix=" wk XP" />
                </span>
                <span className="font-semibold tabular-nums text-subink">
                  {next ? `${next.minXp - profile.total_xp} XP to ${next.name}` : 'Max Rank'}
                </span>
              </div>
              <ProgressBar value={progressPct} max={100} tone="win" heightClass="h-2" />
            </div>

            <p className="text-[13px] font-semibold text-subink">
              {profile.bad_day_mode
                ? 'Rest checklist active below'
                : totalActionItems === 0
                ? 'Add priority tasks or habits to start tracking today'
                : `${completedActionItems} of ${totalActionItems} daily focus items complete`}
            </p>
          </div>

          <ProgressRing
            pct={profile.bad_day_mode ? 100 : dailyPct}
            size={80}
            stroke={7}
            label={profile.bad_day_mode ? 'Rest' : `${dailyPct}%`}
            value={profile.bad_day_mode ? undefined : dailyPct}
            suffix="%"
            sublabel={profile.bad_day_mode ? 'paused' : 'today'}
          />
        </div>
      </section>

      {/* Elevate-Style Visual Progress Charts */}
      <TodayCharts weeklyData={weeklyData} streakCount={profile.streak_count} />

      <AnimatePresence mode="wait">
        {profile.bad_day_mode ? (
          <motion.div
            key="bad-day-sanctuary"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
          >
            <section className="mt-7 space-y-3">
              <div className="px-0.5">
                <h2 className="text-[18px] font-bold tracking-[-0.015em] text-ink">
                  Low-Energy Checklist
                </h2>
                <p className="mt-0.5 text-[13px] text-subink">
                  Work tasks are hidden. Zero pressure today.
                </p>
              </div>

              <div className="space-y-2.5">
                {todayLog.bad_day_items.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    role="checkbox"
                    aria-checked={item.done}
                    onClick={() => toggleBadDayItem(item.id)}
                    className={`flex min-h-[56px] w-full items-center gap-3.5 rounded-[18px] px-4 py-3 text-left transition-all ${
                      item.done
                        ? 'neu-inset border border-win/35 bg-win/10'
                        : 'neu-card hover-row'
                    }`}
                  >
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full transition-colors ${
                        item.done
                          ? 'bg-winfill text-white'
                          : 'border-2 border-subink/45 bg-surface'
                      }`}
                    >
                      {item.done && <CheckIcon className="h-3.5 w-3.5" weight="bold" />}
                    </span>
                    <span
                      className={`text-[15px] font-semibold ${
                        item.done ? 'line-through text-win' : 'text-ink'
                      }`}
                    >
                      {item.label}
                    </span>
                  </button>
                ))}
              </div>
            </section>
          </motion.div>
        ) : (
          <motion.div
            key="normal-day"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
          >
            {/* High-Contrast Priority Tasks */}
            <section className="mt-7 space-y-3">
              <div className="flex items-center justify-between px-0.5">
                <div className="flex items-center gap-2.5">
                  <h2 className="text-[18px] font-bold tracking-[-0.015em] text-ink">
                    Priority Tasks
                  </h2>
                  <span className="rounded-full bg-accent/15 px-2.5 py-0.5 text-[11px] font-bold text-accent">
                    Top 3
                  </span>
                  <span className="text-[13px] font-semibold tabular-nums text-subink">
                    {completedTasks}/{activeTasks.length || 3} done
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setCheckInOpen(true)}
                  className="neu-btn inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-3.5 text-[13px] font-bold text-accent"
                >
                  <PencilSimpleIcon className="h-3.5 w-3.5" weight="bold" />
                  <span>Edit Priorities</span>
                </button>
              </div>

              {activeTasks.length === 0 ? (
                <div className="neu-card rounded-[22px] p-6 text-center">
                  <p className="text-[15px] font-semibold text-subink">
                    No priority tasks set for today yet.
                  </p>
                  <button
                    type="button"
                    onClick={() => setCheckInOpen(true)}
                    className="coquette-btn mt-4 inline-flex min-h-[44px] items-center justify-center rounded-[14px] px-5 py-2.5 text-[14px] font-bold"
                  >
                    Set Today’s Top 3
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {activeTasks.map((task, idx) => {
                    const isUpNext = task.id === nextTaskId;
                    return (
                      <motion.button
                        key={task.id}
                        type="button"
                        role="checkbox"
                        aria-checked={task.done}
                        whileTap={{ scale: 0.985 }}
                        onClick={() => handleToggleTopTask(task.id, task.done)}
                        className={`flex min-h-[68px] w-full items-start gap-3.5 rounded-[20px] px-4 py-4 text-left transition-all ${
                          task.done
                            ? 'neu-inset border border-win/35 bg-win/10'
                            : isUpNext
                            ? 'neu-card border-2 border-accent ring-4 ring-accent/10'
                            : 'neu-card hover-row'
                        }`}
                      >
                        <span
                          className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[12px] font-bold transition-colors ${
                            task.done
                              ? 'bg-winfill text-white shadow-sm'
                              : isUpNext
                              ? 'bg-accentfill text-white shadow-sm'
                              : 'neu-inset text-ink'
                          }`}
                        >
                          {task.done ? <CheckIcon className="h-4 w-4" weight="bold" /> : idx + 1}
                        </span>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p
                              className={`text-[16px] font-bold leading-snug ${
                                task.done ? 'line-through text-win' : 'text-ink'
                              }`}
                            >
                              {task.title}
                            </p>
                            <div className="flex items-center gap-1.5">
                              {isUpNext && (
                                <span className="rounded-full bg-accentfill px-2.5 py-0.5 text-[11px] font-bold text-white">
                                  Up Next
                                </span>
                              )}
                              <span
                                className={`rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums ${
                                  task.done ? 'bg-win/15 text-win' : 'bg-muted text-subink'
                                }`}
                              >
                                {task.done ? 'Done' : `+${taskXpAmount} XP`}
                              </span>
                            </div>
                          </div>
                          <p className="mt-1 text-[13px] font-medium text-subink">
                            First Step: {task.firstStep || 'Start for 2 minutes'}
                          </p>
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              )}
            </section>

            {/* TickTick-Style Editable Daily Habits */}
            <section className="mt-8 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 px-0.5">
                <div className="flex items-baseline gap-2.5">
                  <h2 className="text-[18px] font-bold tracking-[-0.015em] text-ink">
                    Daily Habits
                  </h2>
                  <span className="text-[13px] font-semibold tabular-nums text-subink">
                    {completedHabits}/{dueHabits.length} due today
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {habits.length > dueHabits.length && (
                    <button
                      type="button"
                      onClick={() => setShowAllHabits((v) => !v)}
                      className="neu-btn rounded-full px-3 py-1.5 text-[12px] font-bold text-subink hover:text-ink"
                    >
                      {showAllHabits ? 'Due Today' : `Show All (${habits.length})`}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setEditingHabit(null);
                      setHabitModalOpen(true);
                    }}
                    className="neu-btn inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-3.5 text-[13px] font-bold text-accent"
                  >
                    <PlusIcon className="h-3.5 w-3.5" weight="bold" />
                    <span>New Habit</span>
                  </button>
                </div>
              </div>

              {habits.length === 0 ? (
                <div className="neu-card rounded-[22px] p-6 text-center">
                  <p className="text-[15px] font-semibold text-subink">
                    No habits created yet. Build habits with custom schedules, goals, and icons.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingHabit(null);
                      setHabitModalOpen(true);
                    }}
                    className="coquette-btn mt-4 inline-flex min-h-[44px] items-center gap-1.5 rounded-[14px] px-5 py-2.5 text-[14px] font-bold"
                  >
                    <PlusIcon className="h-4 w-4" weight="bold" />
                    Create Your First Habit
                  </button>
                </div>
              ) : visibleHabits.length === 0 ? (
                <div className="neu-card rounded-[20px] p-5 text-center">
                  <p className="text-[14px] font-semibold text-subink">
                    No habits scheduled for today.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {visibleHabits.map((habit) => (
                    <HabitTile
                      key={habit.id}
                      habit={habit}
                      progress={getHabitProgressOnDate(habit, todayLog)}
                      weeklyDoneCount={getHabitWeeklyCompletions(habit, allLogs, todayLog.log_date)}
                      xpAmount={habitXpAmount}
                      onIncrement={handleIncrementHabit}
                      onEdit={(h) => {
                        setEditingHabit(h);
                        setHabitModalOpen(true);
                      }}
                    />
                  ))}
                </div>
              )}
            </section>
          </motion.div>
        )}
      </AnimatePresence>

      <HabitModal
        open={habitModalOpen}
        habit={editingHabit}
        onClose={() => setHabitModalOpen(false)}
        onSave={(data) => {
          if (editingHabit) {
            updateHabit(editingHabit.id, data);
          } else {
            addHabit(data);
          }
        }}
        onDelete={editingHabit ? () => deleteHabit(editingHabit.id) : undefined}
      />
    </div>
  );
}
