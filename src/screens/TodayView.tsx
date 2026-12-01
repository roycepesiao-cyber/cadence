import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRightIcon,
  CheckIcon,
  KanbanIcon,
  LightningIcon,
  PencilSimpleIcon,
  PlusIcon,
  ShieldIcon,
  SparkleIcon,
} from '@phosphor-icons/react';
import NumberFlow from '@number-flow/react';
import { FocusTimerBar } from '../components/FocusTimerBar';
import { HabitModal } from '../components/HabitModal';
import { HabitTile } from '../components/HabitTile';
import { POINTS } from '../data/constants';
import { useApp } from '../context/AppContext';
import { celebrateHabit, celebrateSoft } from '../lib/celebrate';
import {
  computeXpGain,
  formatRemainingTime,
  getRankForXp,
} from '../lib/gameEngine';
import {
  getHabitLast7Days,
  getHabitProgressOnDate,
  getHabitStreak,
  getHabitWeeklyCompletions,
  getYesterdayKey,
  isHabitCompletedOnDate,
  isHabitScheduledForDate,
} from '../lib/habitEngine';
import { createDailyLog } from '../lib/storage';
import { HabitDef } from '../types/cadence';

function getGreeting(name: string): string {
  const h = new Date().getHours();
  if (h < 12) return `Good morning, ${name}!`;
  if (h < 18) return `Good afternoon, ${name}!`;
  return `Good evening, ${name}!`;
}

function formatReadableDate(dateStr: string): string {
  const parts = dateStr.split('-').map(Number);
  if (parts.length === 3 && parts.every((n) => !Number.isNaN(n))) {
    const localDate = new Date(parts[0], parts[1] - 1, parts[2]);
    return new Intl.DateTimeFormat('en-US', {
      weekday: 'long',
      month: 'long',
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
    projects,
    kanban,
    setScreen,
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
  const [habitViewDay, setHabitViewDay] = useState<'today' | 'yesterday'>('today');

  const { current } = getRankForXp(profile.total_xp);
  const activeTasks = todayLog.top_tasks.filter((t) => t.title.trim().length > 0);
  const completedTasks = activeTasks.filter((t) => t.done).length;

  const yesterdayKey = getYesterdayKey(todayLog.log_date);
  const habitDateKey = habitViewDay === 'today' ? todayLog.log_date : yesterdayKey;
  const habitViewLog =
    habitViewDay === 'today' ? todayLog : allLogs[yesterdayKey] ?? createDailyLog(yesterdayKey);

  const dueHabits = useMemo(
    () => habits.filter((h) => isHabitScheduledForDate(h, todayLog.log_date)),
    [habits, todayLog.log_date]
  );
  const dueForSelectedDay = useMemo(
    () =>
      habits.filter((h) => {
        const evalHabit =
          habitViewDay === 'yesterday' && h.startDate > yesterdayKey
            ? { ...h, startDate: yesterdayKey }
            : h;
        return isHabitScheduledForDate(evalHabit, habitDateKey);
      }),
    [habitDateKey, habitViewDay, habits, yesterdayKey]
  );
  const visibleHabits = showAllHabits ? habits : dueForSelectedDay;
  const completedHabits = dueHabits.filter((h) => isHabitCompletedOnDate(h, todayLog)).length;
  const completedSelectedDayHabits = dueForSelectedDay.filter((h) =>
    isHabitCompletedOnDate(h, habitViewLog)
  ).length;

  const totalActionItems = activeTasks.length + dueHabits.length;
  const completedActionItems = completedTasks + completedHabits;
  const dailyPct =
    totalActionItems === 0 ? 0 : Math.round((completedActionItems / totalActionItems) * 100);

  const nextTask = activeTasks.find((t) => !t.done) ?? null;
  const boostRemaining = formatRemainingTime(profile.xp_boost_until);
  const habitXpAmount = computeXpGain(POINTS.HABIT_XP, profile);
  const taskXpAmount = computeXpGain(POINTS.TOP_TASK_XP, profile);

  const remainingTaskXp = (activeTasks.length - completedTasks) * taskXpAmount;
  const remainingHabitXp = (dueHabits.length - completedHabits) * habitXpAmount;
  const remainingFocusXp = remainingTaskXp + remainingHabitXp;

  const activeProject = useMemo(() => {
    if (projects.length === 0) return null;
    return [...projects].sort((a, b) => b.updated_at.localeCompare(a.updated_at))[0];
  }, [projects]);

  const nextProjectTask = useMemo(() => {
    if (!activeProject) return null;
    const tasks = kanban.filter((t) => t.project_key === activeProject.id && t.status !== 'done');
    const doing = tasks.find((t) => t.status === 'doing');
    return doing ?? tasks[0] ?? null;
  }, [activeProject, kanban]);

  const activeProjectDoneCount = useMemo(() => {
    if (!activeProject) return { done: 0, total: 0 };
    const all = kanban.filter((t) => t.project_key === activeProject.id);
    return { done: all.filter((t) => t.status === 'done').length, total: all.length };
  }, [activeProject, kanban]);

  const dueProjectTasks = useMemo(() => {
    return kanban
      .filter((t) => t.status !== 'done' && t.due_date && t.due_date <= todayLog.log_date)
      .sort((a, b) => (a.due_date ?? '').localeCompare(b.due_date ?? ''));
  }, [kanban, todayLog.log_date]);

  const overdueTaskCount = dueProjectTasks.filter(
    (t) => t.due_date && t.due_date < todayLog.log_date
  ).length;
  const dueTodayTaskCount = dueProjectTasks.length - overdueTaskCount;

  const handleToggleTopTask = (taskId: string, currentlyDone: boolean) => {
    toggleTopTask(taskId);
    if (!currentlyDone && completedTasks + 1 === activeTasks.length && activeTasks.length > 0) {
      celebrateSoft();
    }
  };

  const handleIncrementHabit = (habitId: string, delta: number, becameComplete: boolean) => {
    incrementHabit(habitId, delta, habitDateKey);
    if (becameComplete) {
      celebrateHabit();
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      {/* Greeting Header + Low-Energy Switch */}
      <header className="flex flex-col gap-3 px-0.5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[13px] font-semibold text-subink">
            {formatReadableDate(todayLog.log_date)}
          </p>
          <h1 className="mt-0.5 font-serif text-[30px] font-bold leading-tight tracking-[-0.015em] text-ink sm:text-[34px]">
            {profile.bad_day_mode ? `Rest Gently, ${displayName}` : getGreeting(displayName)}
          </h1>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={profile.bad_day_mode}
          onClick={toggleBadDayMode}
          className={`inline-flex min-h-[38px] shrink-0 items-center gap-1.5 self-start rounded-full px-3.5 py-1.5 text-[12px] font-bold transition-colors sm:self-auto ${
            profile.bad_day_mode
              ? 'bg-winfill text-white'
              : 'neu-btn text-subink hover:text-ink'
          }`}
        >
          <ShieldIcon className="h-3.5 w-3.5 shrink-0" weight={profile.bad_day_mode ? 'fill' : 'regular'} />
          <span>{profile.bad_day_mode ? 'Low-Energy: ON' : 'Low-Energy Mode'}</span>
        </button>
      </header>

      <AnimatePresence mode="wait">
        {profile.bad_day_mode ? (
          <motion.div
            key="bad-day-sanctuary"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
            className="space-y-5"
          >
            <div className="rounded-[20px] border border-win/40 bg-win/10 p-4 text-[13px] font-bold text-win">
              <div className="flex items-center gap-2.5">
                <ShieldIcon className="h-5 w-5 shrink-0" weight="fill" />
                <span>Low-Energy Mode active. Work tasks paused, streak frozen, and chats muted.</span>
              </div>
            </div>

            <section className="space-y-2.5">
              <h2 className="px-0.5 text-[16px] font-bold text-ink">Low-Energy Checklist</h2>
              <div className="neu-card divide-y divide-separator overflow-hidden rounded-[20px]">
                {todayLog.bad_day_items.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    role="checkbox"
                    aria-checked={item.done}
                    onClick={() => toggleBadDayItem(item.id)}
                    className="flex min-h-[56px] w-full items-center gap-3.5 px-4 py-3 text-left transition-colors hover:bg-muted/35"
                  >
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full transition-colors ${
                        item.done
                          ? 'bg-winfill text-white'
                          : 'border-2 border-subink/40 bg-surface'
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
            className="space-y-6"
          >
            {/* 1. Hero Daily Focus Card (Larpr Daily Challenge style) */}
            <section aria-label="Daily focus" className="larpr-hero rounded-[24px] p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="flex h-10 w-10 items-center justify-center rounded-[12px] bg-white/15">
                  <LightningIcon className="h-5 w-5 text-white" weight="fill" />
                </span>
                {boostRemaining && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-1 text-[11px] font-bold text-white">
                    <SparkleIcon className="h-3 w-3" weight="fill" />
                    2x XP ({boostRemaining})
                  </span>
                )}
              </div>

              <h2 className="mt-4 text-[24px] font-bold leading-tight tracking-tight text-white">
                {nextTask
                  ? nextTask.title
                  : activeTasks.length > 0 && completedTasks === activeTasks.length
                  ? 'All daily priorities complete'
                  : "Lock in today's Top 3"}
              </h2>

              <p className="mt-1 text-[12px] font-bold uppercase tracking-[0.08em] text-white/80">
                Daily Focus · {completedActionItems}/{totalActionItems} items done
              </p>

              <p className="mt-2.5 text-[14px] font-medium leading-snug text-white/90">
                {nextTask
                  ? `First step: ${nextTask.firstStep || 'Start for 2 minutes'}`
                  : activeTasks.length > 0
                  ? 'Everything on your priority list is checked off. Keep your habits steady.'
                  : 'Pick up to 3 high-impact tasks to stay focused without overwhelm.'}
              </p>

              <div className="mt-4 flex flex-wrap gap-1.5">
                <span className="rounded-lg bg-white/18 px-2.5 py-1 text-[12px] font-bold text-white">
                  {current.name} Rank
                </span>
                <span className="rounded-lg bg-white/18 px-2.5 py-1 text-[12px] font-bold text-white">
                  {activeTasks.length} priorities
                </span>
                <span className="rounded-lg bg-white/18 px-2.5 py-1 text-[12px] font-bold text-white">
                  {dueHabits.length} habits
                </span>
                {remainingFocusXp > 0 && (
                  <span className="rounded-lg bg-white/18 px-2.5 py-1 text-[12px] font-bold tabular-nums text-white">
                    Up to {remainingFocusXp} XP left
                  </span>
                )}
              </div>

              <FocusTimerBar />

              <button
                type="button"
                onClick={() => {
                  if (nextTask) {
                    handleToggleTopTask(nextTask.id, nextTask.done);
                  } else {
                    setCheckInOpen(true);
                  }
                }}
                className="larpr-cta mt-5 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full px-5 text-[14px] font-bold"
              >
                <span className="truncate">
                  {nextTask
                    ? `Complete "${nextTask.title}"`
                    : activeTasks.length > 0
                    ? 'Review priorities'
                    : "Set today's Top 3"}
                </span>
                <ArrowRightIcon className="h-4 w-4 shrink-0" weight="bold" />
              </button>
            </section>

            {/* 2. Continue Active Project Card (Larpr Continue Roadmap style) */}
            <section aria-label="Continue project" className="neu-card rounded-[22px] p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-3">
                  <span className="neu-inset flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] text-accent">
                    <KanbanIcon className="h-5 w-5" weight="bold" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-extrabold uppercase tracking-[0.09em] text-subink">
                      Continue Project
                    </p>
                    <div className="mt-0.5 flex items-center gap-2">
                      {activeProject && (
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: activeProject.color }}
                        />
                      )}
                      <h2 className="truncate text-[17px] font-bold text-ink">
                        {activeProject ? activeProject.name : 'No active project yet'}
                      </h2>
                    </div>
                  </div>
                </div>

                {dueProjectTasks.length > 0 && (
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold tabular-nums ${
                      overdueTaskCount > 0
                        ? 'bg-danger/12 text-danger'
                        : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                    }`}
                  >
                    {overdueTaskCount > 0
                      ? `${overdueTaskCount} overdue`
                      : `${dueTodayTaskCount} due today`}
                  </span>
                )}
              </div>

              <div className="mt-3 rounded-[14px] border border-separator bg-muted/45 px-3.5 py-3">
                {activeProject ? (
                  <>
                    <p className="text-[11px] font-semibold tabular-nums text-subink">
                      {activeProjectDoneCount.done} of {activeProjectDoneCount.total} milestones done · +50 XP each
                    </p>
                    <p className="mt-0.5 truncate text-[15px] font-bold text-ink">
                      {nextProjectTask
                        ? nextProjectTask.title
                        : activeProjectDoneCount.total > 0
                        ? 'All milestones complete!'
                        : 'Add your first milestone on the board'}
                    </p>
                  </>
                ) : (
                  <p className="text-[13px] font-medium text-subink">
                    Create a board in Projects to track tasks, subtasks, and +50 XP milestones.
                  </p>
                )}

                {dueProjectTasks.length > 0 && (
                  <div className="mt-2.5 space-y-1.5 border-t border-separator pt-2">
                    {dueProjectTasks.slice(0, 2).map((task) => {
                      const proj = projects.find((p) => p.id === task.project_key);
                      const isOverdue = Boolean(task.due_date && task.due_date < todayLog.log_date);
                      return (
                        <div
                          key={task.id}
                          className="flex items-center justify-between gap-2 text-[12px]"
                        >
                          <span className="flex min-w-0 items-center gap-1.5 font-semibold text-ink">
                            <span
                              className="h-2 w-2 shrink-0 rounded-full"
                              style={{ backgroundColor: proj?.color ?? '#E0628A' }}
                            />
                            <span className="truncate">{task.title}</span>
                          </span>
                          <span
                            className={`shrink-0 font-bold tabular-nums ${
                              isOverdue ? 'text-danger' : 'text-amber-700 dark:text-amber-300'
                            }`}
                          >
                            {isOverdue ? `Overdue (${task.due_date})` : 'Due today'}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => setScreen('projects')}
                className="larpr-cta mt-3.5 flex min-h-[44px] w-full items-center justify-center rounded-full px-5 text-[14px] font-bold"
              >
                {activeProject ? 'Open board' : 'Create project'}
              </button>
            </section>

            {/* 3. Your Progress 2x2 Bento Stat Grid */}
            <section className="space-y-2.5">
              <h2 className="px-0.5 text-[16px] font-bold tracking-[-0.01em] text-ink">
                Your progress
              </h2>

              <div className="neu-card grid grid-cols-2 divide-x divide-y divide-separator overflow-hidden rounded-[22px]">
                <div className="p-4">
                  <p className="text-[11px] font-extrabold uppercase tracking-[0.09em] text-subink">
                    Today
                  </p>
                  <p className="mt-1.5 text-[24px] font-bold leading-none tabular-nums text-ink">
                    <NumberFlow value={completedActionItems} />
                    <span className="text-[16px] font-semibold text-subink">
                      {' '}
                      / {totalActionItems}
                    </span>
                  </p>
                  <p className="mt-1.5 text-[12px] font-medium text-subink">
                    {dailyPct}% complete
                  </p>
                </div>

                <div className="p-4">
                  <p className="text-[11px] font-extrabold uppercase tracking-[0.09em] text-subink">
                    Streak
                  </p>
                  <p className="mt-1.5 text-[24px] font-bold leading-none tabular-nums text-ink">
                    <NumberFlow value={profile.streak_count} />{' '}
                    <span className="text-[16px] font-semibold text-subink">
                      {profile.streak_count === 1 ? 'day' : 'days'}
                    </span>
                  </p>
                  <p className="mt-1.5 text-[12px] font-medium text-subink">
                    Complete a task to keep it going
                  </p>
                </div>

                <div className="p-4">
                  <p className="text-[11px] font-extrabold uppercase tracking-[0.09em] text-subink">
                    This week
                  </p>
                  <p className="mt-1.5 text-[24px] font-bold leading-none tabular-nums text-ink">
                    <NumberFlow value={profile.weekly_xp} />{' '}
                    <span className="text-[16px] font-semibold text-subink">XP</span>
                  </p>
                  <button
                    type="button"
                    onClick={() => setScreen('arena')}
                    className="mt-1.5 text-[12px] font-bold text-ink underline underline-offset-2 hover:text-accent"
                  >
                    See leaderboard
                  </button>
                </div>

                <div className="p-4">
                  <p className="text-[11px] font-extrabold uppercase tracking-[0.09em] text-subink">
                    Freezes
                  </p>
                  <p className="mt-1.5 text-[24px] font-bold leading-none tabular-nums text-ink">
                    <NumberFlow value={profile.weekly_freezes_left} />{' '}
                    <span className="text-[16px] font-semibold text-subink">left</span>
                  </p>
                  <p className="mt-1.5 text-[12px] font-medium text-subink">
                    Protects your streak
                  </p>
                </div>
              </div>
            </section>

            {/* 4. Priority Tasks (Today's goals grouped list) */}
            <section className="space-y-2.5">
              <div className="flex items-center justify-between px-0.5">
                <h2 className="text-[16px] font-bold tracking-[-0.01em] text-ink">
                  Today&apos;s priorities
                </h2>
                <button
                  type="button"
                  onClick={() => setCheckInOpen(true)}
                  className="inline-flex items-center gap-1 text-[13px] font-bold text-accent hover:underline"
                >
                  <PencilSimpleIcon className="h-3.5 w-3.5" weight="bold" />
                  <span>Edit Top 3</span>
                </button>
              </div>

              {activeTasks.length === 0 ? (
                <div className="neu-card rounded-[20px] p-6 text-center">
                  <p className="text-[14px] font-semibold text-subink">
                    No priority tasks set for today yet.
                  </p>
                  <button
                    type="button"
                    onClick={() => setCheckInOpen(true)}
                    className="larpr-cta mt-4 inline-flex min-h-[42px] items-center justify-center rounded-full px-5 text-[13px] font-bold"
                  >
                    Set Today&apos;s Top 3
                  </button>
                </div>
              ) : (
                <div className="neu-card divide-y divide-separator overflow-hidden rounded-[22px]">
                  {activeTasks.map((task, idx) => (
                    <button
                      key={task.id}
                      type="button"
                      role="checkbox"
                      aria-checked={task.done}
                      onClick={() => handleToggleTopTask(task.id, task.done)}
                      className="flex min-h-[64px] w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors hover:bg-muted/35"
                    >
                      <div className="flex min-w-0 flex-1 items-center gap-3">
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px] text-[13px] font-bold transition-colors ${
                            task.done
                              ? 'bg-winfill text-white'
                              : 'border border-separator bg-muted/70 text-ink'
                          }`}
                        >
                          {task.done ? <CheckIcon className="h-4 w-4" weight="bold" /> : idx + 1}
                        </span>

                        <div className="min-w-0 flex-1">
                          <p
                            className={`truncate text-[15px] font-bold ${
                              task.done ? 'line-through text-win' : 'text-ink'
                            }`}
                          >
                            {task.title}
                          </p>
                          <p className="truncate text-[12px] font-semibold text-subink">
                            {task.done ? 'Completed' : `+${taskXpAmount} XP · ${task.firstStep || 'Start for 2 minutes'}`}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`shrink-0 text-[13px] font-bold tabular-nums ${
                          task.done ? 'text-win' : 'text-subink'
                        }`}
                      >
                        {task.done ? '1/1' : '0/1'}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </section>

            {/* 5. Daily Habits with 10-Segment Progress Bars */}
            <section className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 px-0.5">
                <div className="flex items-baseline gap-2">
                  <h2 className="text-[16px] font-bold tracking-[-0.01em] text-ink">
                    Daily habits
                  </h2>
                  <span className="text-[12px] font-semibold tabular-nums text-subink">
                    {completedSelectedDayHabits}/{dueForSelectedDay.length} due
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {habits.length > 0 && (
                    <div
                      role="group"
                      aria-label="Habit log date"
                      className="neu-inset inline-flex rounded-full p-0.5"
                    >
                      <button
                        type="button"
                        onClick={() => setHabitViewDay('today')}
                        className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors ${
                          habitViewDay === 'today' ? 'neu-card text-ink' : 'text-subink'
                        }`}
                      >
                        Today
                      </button>
                      <button
                        type="button"
                        onClick={() => setHabitViewDay('yesterday')}
                        className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors ${
                          habitViewDay === 'yesterday' ? 'neu-card text-ink' : 'text-subink'
                        }`}
                      >
                        Yesterday
                      </button>
                    </div>
                  )}
                  {habits.length > dueForSelectedDay.length && (
                    <button
                      type="button"
                      onClick={() => setShowAllHabits((v) => !v)}
                      className="neu-btn rounded-full px-3 py-1 text-[12px] font-bold text-subink hover:text-ink"
                    >
                      {showAllHabits ? 'Due' : `Show All (${habits.length})`}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setEditingHabit(null);
                      setHabitModalOpen(true);
                    }}
                    className="neu-btn inline-flex min-h-[34px] items-center gap-1 rounded-full px-3 text-[12px] font-bold text-accent"
                  >
                    <PlusIcon className="h-3.5 w-3.5" weight="bold" />
                    <span>New Habit</span>
                  </button>
                </div>
              </div>

              {habits.length === 0 ? (
                <div className="neu-card rounded-[20px] p-6 text-center">
                  <p className="text-[14px] font-semibold text-subink">
                    No habits created yet. Build daily routines with custom schedules and targets.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingHabit(null);
                      setHabitModalOpen(true);
                    }}
                    className="larpr-cta mt-4 inline-flex min-h-[42px] items-center gap-1.5 rounded-full px-5 text-[13px] font-bold"
                  >
                    <PlusIcon className="h-4 w-4" weight="bold" />
                    <span>Create Your First Habit</span>
                  </button>
                </div>
              ) : visibleHabits.length === 0 ? (
                <div className="neu-card rounded-[20px] p-5 text-center">
                  <p className="text-[13px] font-semibold text-subink">
                    {habitViewDay === 'yesterday'
                      ? 'No habits scheduled for yesterday.'
                      : 'No habits scheduled for today.'}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {visibleHabits.map((habit) => {
                    const evalHabit =
                      habitViewDay === 'yesterday' && habit.startDate > yesterdayKey
                        ? { ...habit, startDate: yesterdayKey }
                        : habit;
                    const isScheduledOnDay = isHabitScheduledForDate(evalHabit, habitDateKey);
                    const isEnded = Boolean(habit.endDate && habitDateKey > habit.endDate);
                    return (
                      <HabitTile
                        key={`${habit.id}_${habitDateKey}`}
                        habit={habit}
                        progress={getHabitProgressOnDate(habit, habitViewLog)}
                        weeklyDoneCount={getHabitWeeklyCompletions(habit, allLogs, habitDateKey)}
                        xpAmount={habitXpAmount}
                        streak={getHabitStreak(habit, allLogs, todayLog.log_date)}
                        last7Days={getHabitLast7Days(habit, allLogs, todayLog.log_date)}
                        isScheduledToday={isScheduledOnDay}
                        isEnded={isEnded}
                        onIncrement={handleIncrementHabit}
                        onEdit={(h) => {
                          setEditingHabit(h);
                          setHabitModalOpen(true);
                        }}
                      />
                    );
                  })}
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
