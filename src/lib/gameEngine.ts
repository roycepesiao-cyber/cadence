import { RANKS, ACHIEVEMENTS, generateWeeklyRivals } from '../data/constants';
import { shuffleRivalStandings } from './rivalEngine';
import {
  ArenaState,
  DailyLog,
  HabitDef,
  KanbanTask,
  RankDef,
  UserProfile,
} from '../types/cadence';
import { isHabitActiveOnDate, isHabitCompletedOnDate, isHabitScheduledForDate } from './habitEngine';
import { daysBetweenDateKeys, EPOCH_ISO, getMondayWeekKey, getTodayKey } from './storage';

export function isBoostActive(profile: UserProfile, now = Date.now()): boolean {
  if (!profile.xp_boost_until) return false;
  return new Date(profile.xp_boost_until).getTime() > now;
}

export function isRivalMuteActive(profile: UserProfile, now = Date.now()): boolean {
  if (profile.bad_day_mode) return true;
  if (!profile.mute_rivals_until) return false;
  return new Date(profile.mute_rivals_until).getTime() > now;
}

export function formatRemainingTime(isoUntil: string | null, now = Date.now()): string | null {
  if (!isoUntil) return null;
  const diffMs = new Date(isoUntil).getTime() - now;
  if (diffMs <= 0) return null;
  const totalMins = Math.ceil(diffMs / 60000);
  const hrs = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  if (hrs > 0) return `${hrs}h ${mins}m left`;
  return `${mins}m left`;
}

export function computeXpGain(baseXp: number, profile: UserProfile): number {
  return isBoostActive(profile) ? baseXp * 2 : baseXp;
}

export function getRankForXp(totalXp: number): {
  current: RankDef;
  next: RankDef | null;
  progressPct: number;
} {
  let current = RANKS[0];
  let next: RankDef | null = RANKS[1] ?? null;

  for (let i = 0; i < RANKS.length; i++) {
    if (totalXp >= RANKS[i].minXp) {
      current = RANKS[i];
      next = RANKS[i + 1] ?? null;
    }
  }

  if (!next) {
    return { current, next: null, progressPct: 100 };
  }

  const span = next.minXp - current.minXp;
  const gained = totalXp - current.minXp;
  const progressPct = Math.min(100, Math.max(0, Math.round((gained / span) * 100)));
  return { current, next, progressPct };
}

export interface DayActivityPoint {
  dateKey: string;
  dayLabel: string;
  shortLabel: string;
  completedCount: number;
  totalCount: number;
  pct: number;
  isToday: boolean;
  frozen: boolean;
}

export function getWeeklyActivityData(
  logs: Record<string, DailyLog>,
  habits: HabitDef[]
): DayActivityPoint[] {
  const today = new Date();
  const todayKey = getTodayKey(today);
  const points: DayActivityPoint[] = [];

  for (let offset = 6; offset >= 0; offset--) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - offset);
    const key = getTodayKey(d);
    const log = logs[key];
    const dayLabel = new Intl.DateTimeFormat('en-US', { weekday: 'short' }).format(d);
    const shortLabel = dayLabel.slice(0, 1);

    const scheduledHabits = habits.filter((h) => isHabitScheduledForDate(h, key));
    const activeTasks = log ? log.top_tasks.filter((t) => t.title.trim().length > 0) : [];
    const doneTasks = activeTasks.filter((t) => t.done).length;
    const doneHabits = scheduledHabits.filter((h) => isHabitCompletedOnDate(h, log)).length;

    const totalCount = activeTasks.length + scheduledHabits.length;
    const completedCount = doneTasks + doneHabits;
    const pct = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

    points.push({
      dateKey: key,
      dayLabel,
      shortLabel,
      completedCount,
      totalCount,
      pct,
      isToday: key === todayKey,
      frozen: Boolean(log?.freeze_used),
    });
  }

  return points;
}

export function getFourWeekActivityData(
  logs: Record<string, DailyLog>,
  habits: HabitDef[]
): { days: DayActivityPoint[]; activeDays: number } {
  const today = new Date();
  const todayKey = getTodayKey(today);
  const days: DayActivityPoint[] = [];
  let activeDays = 0;

  for (let offset = 27; offset >= 0; offset--) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - offset);
    const key = getTodayKey(d);
    const log = logs[key];
    const dayLabel = new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
    }).format(d);
    const shortLabel = new Intl.DateTimeFormat('en-US', { weekday: 'short' })
      .format(d)
      .slice(0, 1);

    const scheduledHabits = habits.filter((h) => isHabitScheduledForDate(h, key));
    const activeTasks = log ? log.top_tasks.filter((t) => t.title.trim().length > 0) : [];
    const doneTasks = activeTasks.filter((t) => t.done).length;
    const doneHabits = scheduledHabits.filter((h) => isHabitCompletedOnDate(h, log)).length;

    const totalCount = activeTasks.length + scheduledHabits.length;
    const completedCount = doneTasks + doneHabits;
    const pct = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);
    const frozen = Boolean(log?.freeze_used);

    if (completedCount > 0 || frozen) {
      activeDays += 1;
    }

    days.push({
      dateKey: key,
      dayLabel,
      shortLabel,
      completedCount,
      totalCount,
      pct,
      isToday: key === todayKey,
      frozen,
    });
  }

  return { days, activeDays };
}

export interface HabitConsistencyStat {
  habit: HabitDef;
  pct: number;
  completedDays: number;
  scheduledDays: number;
}

export function getHabitConsistencyStats(
  logs: Record<string, DailyLog>,
  habits: HabitDef[],
  lookbackDays = 14
): HabitConsistencyStat[] {
  const today = new Date();

  return habits.map((habit) => {
    let scheduledDays = 0;
    let completedDays = 0;

    if (habit.frequencyType === 'weekly_target') {
      let activeDays = 0;
      for (let offset = lookbackDays - 1; offset >= 0; offset--) {
        const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - offset);
        const key = getTodayKey(d);
        if (!isHabitActiveOnDate(habit, key)) continue;
        activeDays += 1;
        if (isHabitCompletedOnDate(habit, logs[key])) {
          completedDays += 1;
        }
      }
      const expectedCompletions =
        activeDays === 0 ? 0 : Math.max(1, Math.round((activeDays / 7) * habit.weeklyTarget));
      const pct =
        expectedCompletions === 0
          ? 0
          : Math.min(100, Math.round((completedDays / expectedCompletions) * 100));
      return { habit, pct, completedDays, scheduledDays: expectedCompletions };
    }

    for (let offset = lookbackDays - 1; offset >= 0; offset--) {
      const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - offset);
      const key = getTodayKey(d);
      if (!isHabitScheduledForDate(habit, key)) continue;
      scheduledDays += 1;
      if (isHabitCompletedOnDate(habit, logs[key])) {
        completedDays += 1;
      }
    }

    const pct = scheduledDays === 0 ? 0 : Math.round((completedDays / scheduledDays) * 100);
    return { habit, pct, completedDays, scheduledDays };
  });
}

export function getMemberCode(userId: string): string {
  const src = userId || 'cadence';
  let hash = 2166136261;
  for (let i = 0; i < src.length; i++) {
    hash ^= src.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const num = (hash >>> 0) % 1000000;
  return `CAD-${String(num).padStart(6, '0')}`;
}

export function applyWeeklyResetAndAutoFreeze(
  profile: UserProfile,
  logs: Record<string, DailyLog>,
  arena: ArenaState
): {
  profile: UserProfile;
  logs: Record<string, DailyLog>;
  arena: ArenaState;
  autoFrozeYesterday: boolean;
} {
  const todayKey = getTodayKey();
  const weekKey = getMondayWeekKey();
  const nowIso = new Date().toISOString();

  let nextProfile = { ...profile };
  let nextArena = { ...arena };
  let nextLogs = { ...logs };
  let autoFrozeYesterday = false;

  const profileIsUntouched = profile.updated_at === EPOCH_ISO;
  const arenaIsUntouched = arena.updated_at === EPOCH_ISO;

  if (nextProfile.weekly_reset_at !== weekKey) {
    nextProfile = {
      ...nextProfile,
      weekly_xp: 0,
      weekly_reset_at: weekKey,
      weekly_freezes_left: Math.max(2, nextProfile.weekly_freezes_left),
      updated_at: profileIsUntouched ? EPOCH_ISO : nowIso,
    };
  }

  const LEGACY_FIVE_IDS = new Set(['bot_mika', 'bot_zane', 'bot_kira', 'bot_devon', 'bot_tessa']);
  const isLegacyFive =
    nextArena.bots.length === 5 && nextArena.bots.every((b) => LEGACY_FIVE_IDS.has(b.id));

  if (nextArena.week_key !== weekKey) {
    nextArena = {
      ...nextArena,
      id: `arena_${weekKey}`,
      week_key: weekKey,
      bots: generateWeeklyRivals(weekKey),
      trash_talk_log: [],
      updated_at: arenaIsUntouched ? EPOCH_ISO : nowIso,
    };
  } else if (isLegacyFive) {
    nextArena = {
      ...nextArena,
      bots: generateWeeklyRivals(weekKey),
      updated_at: arenaIsUntouched ? EPOCH_ISO : nowIso,
    };
  } else if (!arenaIsUntouched && Date.now() - new Date(nextArena.updated_at).getTime() >= 3 * 3600 * 1000) {
    nextArena = {
      ...nextArena,
      bots: shuffleRivalStandings(nextArena.bots, nextProfile.weekly_xp),
      updated_at: nowIso,
    };
  }

  if (nextProfile.last_active_date && nextProfile.last_active_date < todayKey) {
    const gap = daysBetweenDateKeys(nextProfile.last_active_date, todayKey);
    if (gap === 2 && nextProfile.streak_count > 0) {
      if (nextProfile.weekly_freezes_left > 0) {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yKey = getTodayKey(yesterday);
        const yLog = nextLogs[yKey];

        if (!yLog || !yLog.freeze_used) {
          nextProfile.weekly_freezes_left -= 1;
          nextProfile.last_active_date = yKey;
          nextProfile.updated_at = nowIso;
          if (yLog) {
            nextLogs[yKey] = { ...yLog, freeze_used: true, updated_at: nowIso };
          }
          autoFrozeYesterday = true;
        }
      } else {
        nextProfile.streak_count = 0;
        nextProfile.updated_at = nowIso;
      }
    } else if (gap > 2 && nextProfile.streak_count > 0) {
      nextProfile.streak_count = 0;
      nextProfile.updated_at = nowIso;
    }
  }

  return { profile: nextProfile, logs: nextLogs, arena: nextArena, autoFrozeYesterday };
}

export function touchActiveStreak(profile: UserProfile): UserProfile {
  const todayKey = getTodayKey();
  if (profile.last_active_date === todayKey) return profile;

  const nowIso = new Date().toISOString();
  if (!profile.last_active_date) {
    return {
      ...profile,
      streak_count: 1,
      last_active_date: todayKey,
      updated_at: nowIso,
    };
  }

  const gap = daysBetweenDateKeys(profile.last_active_date, todayKey);
  const nextStreak = gap <= 1 ? profile.streak_count + 1 : 1;

  return {
    ...profile,
    streak_count: nextStreak,
    last_active_date: todayKey,
    updated_at: nowIso,
  };
}

export function evaluateAchievements(
  profile: UserProfile,
  logs: Record<string, DailyLog>,
  kanban: KanbanTask[],
  arena: ArenaState,
  habits: HabitDef[] = []
): { profile: UserProfile; arena: ArenaState; newlyUnlocked: string[] } {
  const unlocked = new Set(arena.unlocked_achievements);
  const newlyUnlocked: string[] = [];

  const allLogs = Object.values(logs);
  const anyTaskOrHabitDone = allLogs.some(
    (l) =>
      l.top_tasks.some((t) => t.done) ||
      habits.some((h) => isHabitCompletedOnDate(h, l))
  );

  const fullHabitDay = allLogs.some((l) => {
    const due = habits.filter((h) => isHabitScheduledForDate(h, l.log_date));
    return due.length > 0 && due.every((h) => isHabitCompletedOnDate(h, l));
  });

  const freezeCount = allLogs.some((l) => l.freeze_used) || profile.bad_day_mode;
  const doneKanbanCount = kanban.filter((k) => k.rewarded_done || k.status === 'done').length;

  const topBotXp = Math.max(0, ...arena.bots.map((b) => b.weekly_xp));
  const isRankOne = profile.weekly_xp > 0 && profile.weekly_xp >= topBotXp;

  const checks: Record<string, boolean> = {
    first_blood: anyTaskOrHabitDone,
    iron_week: profile.streak_count >= 7,
    king_of_the_hill: isRankOne,
    habit_sweep: fullHabitDay,
    builder: doneKanbanCount >= 3,
    comeback: Boolean(freezeCount) && profile.streak_count >= 1,
  };

  let bonusCoins = 0;
  for (const def of ACHIEVEMENTS) {
    if (!unlocked.has(def.id) && checks[def.id]) {
      unlocked.add(def.id);
      newlyUnlocked.push(def.name);
      bonusCoins += def.coinReward;
    }
  }

  if (newlyUnlocked.length === 0) {
    return { profile, arena, newlyUnlocked };
  }

  const nowIso = new Date().toISOString();
  return {
    profile: {
      ...profile,
      coins: profile.coins + bonusCoins,
      updated_at: nowIso,
    },
    arena: {
      ...arena,
      unlocked_achievements: Array.from(unlocked),
      updated_at: nowIso,
    },
    newlyUnlocked,
  };
}
