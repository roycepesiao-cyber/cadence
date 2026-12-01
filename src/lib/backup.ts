import {
  ArenaState,
  DailyLog,
  HabitDef,
  KanbanTask,
  Project,
  RewardVoucher,
  UserProfile,
  WorkspaceBackupPayload,
  WorkspaceSnapshot,
} from '../types/cadence';
import { createDefaultArena, createDefaultProfile } from './storage';

function mergeById<T extends { id: string; updated_at: string }>(
  base: T[],
  incoming: T[]
): T[] {
  const map = new Map<string, T>();
  for (const item of base) map.set(item.id, item);
  for (const item of incoming) {
    const existing = map.get(item.id);
    if (!existing || new Date(item.updated_at).getTime() > new Date(existing.updated_at).getTime()) {
      map.set(item.id, item);
    }
  }
  return Array.from(map.values());
}

export function buildWorkspaceBackup(snapshot: WorkspaceSnapshot): WorkspaceBackupPayload {
  return {
    version: 1,
    exported_at: new Date().toISOString(),
    data: snapshot,
  };
}

export function parseWorkspaceBackup(raw: string): {
  payload: WorkspaceBackupPayload | null;
  error: string | null;
} {
  try {
    const parsed = JSON.parse(raw) as Partial<WorkspaceBackupPayload>;
    if (!parsed || typeof parsed !== 'object') {
      return { payload: null, error: 'Invalid JSON file.' };
    }
    if (parsed.version !== 1 || !parsed.data || typeof parsed.data !== 'object') {
      return { payload: null, error: 'Unsupported backup format or version.' };
    }
    const d = parsed.data as Partial<WorkspaceSnapshot>;
    if (
      !d.profile ||
      typeof d.profile !== 'object' ||
      !d.dailyLogs ||
      typeof d.dailyLogs !== 'object' ||
      !Array.isArray(d.habits) ||
      !Array.isArray(d.projects) ||
      !Array.isArray(d.kanban) ||
      !d.arena ||
      typeof d.arena !== 'object'
    ) {
      return { payload: null, error: 'Backup file is missing required Cadence data.' };
    }

    const defaultProf = createDefaultProfile(d.profile.user_id ?? 'local');
    const defaultArena = createDefaultArena();

    return {
      payload: {
        version: 1,
        exported_at: typeof parsed.exported_at === 'string' ? parsed.exported_at : new Date().toISOString(),
        data: {
          profile: {
            ...defaultProf,
            ...d.profile,
            vouchers: Array.isArray(d.profile.vouchers) ? d.profile.vouchers : [],
          },
          dailyLogs: d.dailyLogs,
          habits: d.habits,
          projects: d.projects,
          kanban: d.kanban.map((t) => ({
            ...t,
            description: t.description ?? '',
            priority: t.priority ?? 'medium',
            due_date: t.due_date ?? null,
            labels: Array.isArray(t.labels) ? t.labels : [],
            subtasks: Array.isArray(t.subtasks) ? t.subtasks : [],
          })),
          arena: {
            ...defaultArena,
            ...d.arena,
            bots: Array.isArray(d.arena.bots) ? d.arena.bots : defaultArena.bots,
            trash_talk_log: Array.isArray(d.arena.trash_talk_log) ? d.arena.trash_talk_log : [],
            unlocked_achievements: Array.isArray(d.arena.unlocked_achievements)
              ? d.arena.unlocked_achievements
              : [],
            purchased_themes: Array.isArray(d.arena.purchased_themes)
              ? d.arena.purchased_themes
              : ['default'],
          },
        },
      },
      error: null,
    };
  } catch {
    return { payload: null, error: 'Could not read JSON file. Check that it is a valid Cadence backup.' };
  }
}

export function mergeGuestIntoAccount(
  guest: WorkspaceSnapshot,
  account: WorkspaceSnapshot,
  targetUserId: string
): WorkspaceSnapshot {
  const nowIso = new Date().toISOString();

  const habits = mergeById<HabitDef>(account.habits, guest.habits);
  const projects = mergeById<Project>(account.projects, guest.projects);
  const kanban = mergeById<KanbanTask>(account.kanban, guest.kanban);

  const dailyLogs: Record<string, DailyLog> = { ...account.dailyLogs };
  for (const [dateKey, guestLog] of Object.entries(guest.dailyLogs)) {
    const accLog = dailyLogs[dateKey];
    if (!accLog) {
      dailyLogs[dateKey] = guestLog;
      continue;
    }

    const mergedProgress: Record<string, number> = { ...(accLog.habit_progress ?? {}) };
    for (const [hId, val] of Object.entries(guestLog.habit_progress ?? {})) {
      mergedProgress[hId] = Math.max(mergedProgress[hId] ?? 0, val);
    }

    const existingTitles = new Set(
      accLog.top_tasks.map((t) => t.title.trim().toLowerCase()).filter(Boolean)
    );
    const mergedTasks = accLog.top_tasks.map((t) => ({ ...t }));
    for (const gTask of guestLog.top_tasks) {
      const title = gTask.title.trim();
      if (!title || existingTitles.has(title.toLowerCase())) continue;
      const emptyIdx = mergedTasks.findIndex((t) => !t.title.trim());
      if (emptyIdx !== -1) {
        mergedTasks[emptyIdx] = { ...gTask, id: mergedTasks[emptyIdx].id };
        existingTitles.add(title.toLowerCase());
      }
    }

    dailyLogs[dateKey] = {
      ...accLog,
      top_tasks: mergedTasks,
      habit_progress: mergedProgress,
      freeze_used: accLog.freeze_used || guestLog.freeze_used,
      updated_at: nowIso,
    };
  }

  const voucherMap = new Map<string, RewardVoucher>();
  for (const v of [...(account.profile.vouchers ?? []), ...(guest.profile.vouchers ?? [])]) {
    voucherMap.set(v.id, v);
  }

  const profile: UserProfile = {
    ...account.profile,
    user_id: targetUserId,
    display_name: account.profile.display_name?.trim() || guest.profile.display_name?.trim() || '',
    total_xp: account.profile.total_xp + guest.profile.total_xp,
    weekly_xp: account.profile.weekly_xp + guest.profile.weekly_xp,
    coins: account.profile.coins + guest.profile.coins,
    streak_count: Math.max(account.profile.streak_count, guest.profile.streak_count),
    vouchers: Array.from(voucherMap.values()),
    updated_at: nowIso,
  };

  const chatMap = new Map(
    [...account.arena.trash_talk_log, ...guest.arena.trash_talk_log].map((m) => [m.id, m])
  );
  const arena: ArenaState = {
    ...account.arena,
    unlocked_achievements: Array.from(
      new Set([...account.arena.unlocked_achievements, ...guest.arena.unlocked_achievements])
    ),
    purchased_themes: Array.from(
      new Set([...account.arena.purchased_themes, ...guest.arena.purchased_themes])
    ),
    trash_talk_log: Array.from(chatMap.values())
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .slice(0, 30),
    updated_at: nowIso,
  };

  return { profile, dailyLogs, habits, projects, kanban, arena };
}
