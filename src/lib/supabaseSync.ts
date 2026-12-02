import { SupabaseClient } from '@supabase/supabase-js';
import {
  ArenaState,
  DailyLog,
  HabitDef,
  KanbanTask,
  Project,
  RewardVoucher,
  UserProfile,
} from '../types/cadence';
import { EPOCH_ISO } from './storage';

export interface CloudSnapshot {
  profile: UserProfile;
  dailyLogs: Record<string, DailyLog>;
  habits: HabitDef[];
  deletedHabitIds: string[];
  projects: Project[];
  deletedProjectIds: string[];
  kanban: KanbanTask[];
  deletedKanbanIds: string[];
  arena: ArenaState;
}

function isNewer(remoteIso: string | undefined, localIso: string | undefined): boolean {
  if (!remoteIso) return false;
  if (!localIso) return true;
  return new Date(remoteIso).getTime() > new Date(localIso).getTime();
}

function isBlankDefaultProfile(p: UserProfile): boolean {
  return (
    p.updated_at === EPOCH_ISO ||
    (p.total_xp === 0 &&
      p.weekly_xp === 0 &&
      p.coins === 0 &&
      p.streak_count === 0 &&
      !p.last_active_date &&
      (p.vouchers?.length ?? 0) === 0)
  );
}

function isBlankDefaultArena(a: ArenaState): boolean {
  return (
    a.updated_at === EPOCH_ISO ||
    (a.unlocked_achievements.length === 0 &&
      a.purchased_themes.length <= 1 &&
      a.trash_talk_log.length === 0)
  );
}

function mergeVouchers(
  localVouchers: RewardVoucher[] | undefined,
  remoteVouchers: RewardVoucher[] | undefined
): RewardVoucher[] {
  const map = new Map<string, RewardVoucher>();
  for (const v of remoteVouchers ?? []) map.set(v.id, v);
  for (const v of localVouchers ?? []) map.set(v.id, v);
  return Array.from(map.values());
}

export async function syncWithSupabase(
  client: SupabaseClient,
  userId: string,
  local: CloudSnapshot
): Promise<{ merged: CloudSnapshot; error: string | null }> {
  try {
    // 1. User Profile
    const { data: remoteProfiles, error: pErr } = await client
      .from('user_profile')
      .select('*')
      .eq('user_id', userId)
      .limit(1);

    if (pErr) return { merged: local, error: pErr.message };

    let mergedProfile = { ...local.profile, user_id: userId };
    const remoteProfile = remoteProfiles?.[0];
    const remoteVouchers: RewardVoucher[] = Array.isArray(remoteProfile?.vouchers_json)
      ? remoteProfile.vouchers_json
      : [];
    const combinedVouchers = mergeVouchers(local.profile.vouchers, remoteVouchers);
    const remoteHasProgress = Boolean(
      remoteProfile &&
        (remoteProfile.total_xp > 0 ||
          remoteProfile.coins > 0 ||
          remoteProfile.streak_count > 0 ||
          Boolean(remoteProfile.last_active_date))
    );
    const shouldTakeRemoteProfile = Boolean(
      remoteProfile &&
        (isBlankDefaultProfile(local.profile) ||
          isNewer(remoteProfile.updated_at, local.profile.updated_at) ||
          (remoteHasProgress && local.profile.total_xp === 0 && local.profile.coins === 0))
    );

    if (shouldTakeRemoteProfile && remoteProfile) {
      mergedProfile = {
        ...mergedProfile,
        ...remoteProfile,
        vouchers: combinedVouchers,
        user_id: userId,
      };
    } else {
      mergedProfile.vouchers = combinedVouchers;
      const upsertTimestamp =
        mergedProfile.updated_at === EPOCH_ISO ? new Date().toISOString() : mergedProfile.updated_at;
      mergedProfile.updated_at = upsertTimestamp;
      const profilePayload = {
        user_id: userId,
        display_name: mergedProfile.display_name ?? '',
        total_xp: mergedProfile.total_xp,
        weekly_xp: mergedProfile.weekly_xp,
        weekly_reset_at: mergedProfile.weekly_reset_at,
        coins: mergedProfile.coins,
        streak_count: mergedProfile.streak_count,
        weekly_freezes_left: mergedProfile.weekly_freezes_left,
        last_active_date: mergedProfile.last_active_date,
        bad_day_mode: mergedProfile.bad_day_mode,
        active_theme: mergedProfile.active_theme,
        xp_boost_until: mergedProfile.xp_boost_until,
        mute_rivals_until: mergedProfile.mute_rivals_until,
        custom_reward_title: mergedProfile.custom_reward_title,
        custom_reward_price: mergedProfile.custom_reward_price,
        vouchers_json: combinedVouchers,
        updated_at: upsertTimestamp,
      };
      let { error: upErr } = await client
        .from('user_profile')
        .upsert(profilePayload, { onConflict: 'user_id' });
      if (upErr && upErr.message.toLowerCase().includes('vouchers_json')) {
        const { vouchers_json: _ignored, ...legacyPayload } = profilePayload;
        const retry = await client
          .from('user_profile')
          .upsert(legacyPayload, { onConflict: 'user_id' });
        upErr = retry.error;
      }
      if (upErr) return { merged: local, error: upErr.message };
    }

    // 2. Daily Logs
    const { data: remoteLogs, error: lErr } = await client
      .from('daily_logs')
      .select('*')
      .eq('user_id', userId);
    if (lErr) return { merged: local, error: lErr.message };

    const mergedLogs: Record<string, DailyLog> = { ...local.dailyLogs };
    for (const row of remoteLogs ?? []) {
      const existing = mergedLogs[row.log_date];
      if (!existing || existing.updated_at === EPOCH_ISO || isNewer(row.updated_at, existing.updated_at)) {
        mergedLogs[row.log_date] = {
          id: row.id,
          log_date: row.log_date,
          top_tasks: row.top_tasks_json ?? [],
          habits: row.habits_json ?? [],
          habit_progress: row.habit_progress_json ?? {},
          paper_prompt_id: row.paper_prompt_id ?? 0,
          paper_prompt_done: Boolean(row.paper_prompt_done),
          freeze_used: Boolean(row.freeze_used),
          bad_day_items: row.bad_day_items_json ?? [],
          updated_at: row.updated_at,
        };
      }
    }

    const logRowsToUpsert = Object.values(mergedLogs)
      .filter((log) => log.updated_at !== EPOCH_ISO)
      .map((log) => ({
        id: log.id,
        user_id: userId,
        log_date: log.log_date,
        top_tasks_json: log.top_tasks,
        habits_json: log.habits,
        habit_progress_json: log.habit_progress ?? {},
        paper_prompt_id: log.paper_prompt_id,
        paper_prompt_done: log.paper_prompt_done,
        freeze_used: log.freeze_used,
        bad_day_items_json: log.bad_day_items,
        updated_at: log.updated_at,
      }));
    if (logRowsToUpsert.length > 0) {
      const { error } = await client
        .from('daily_logs')
        .upsert(logRowsToUpsert, { onConflict: 'user_id,log_date' });
      if (error) return { merged: local, error: error.message };
    }

    // 3. Habits (explicit deletes first so deleted habits never resurrect)
    const deletedHabitSet = new Set(local.deletedHabitIds);
    let remainingHabitTombstones = [...local.deletedHabitIds];
    if (local.deletedHabitIds.length > 0) {
      const { error: delHabErr } = await client
        .from('habits')
        .delete()
        .eq('user_id', userId)
        .in('id', local.deletedHabitIds);
      if (!delHabErr) {
        remainingHabitTombstones = [];
      }
    }

    let mergedHabits = local.habits.filter((h) => !deletedHabitSet.has(h.id));
    const { data: remoteHabits, error: hErr } = await client
      .from('habits')
      .select('*')
      .eq('user_id', userId);
    if (!hErr && remoteHabits) {
      const habitMap = new Map<string, HabitDef>();
      for (const h of mergedHabits) habitMap.set(h.id, h);
      for (const row of remoteHabits) {
        if (deletedHabitSet.has(row.id)) continue;
        const existing = habitMap.get(row.id);
        if (!existing || isNewer(row.updated_at, existing.updated_at)) {
          habitMap.set(row.id, {
            id: row.id,
            name: row.name,
            icon: row.icon ?? 'sparkles',
            color: row.color ?? '#D64472',
            frequencyType: row.frequency_type ?? 'days_of_week',
            daysOfWeek: row.days_of_week_json ?? [0, 1, 2, 3, 4, 5, 6],
            intervalDays: row.interval_days ?? 1,
            weeklyTarget: row.weekly_target ?? 3,
            goalType: row.goal_type ?? 'check',
            targetValue: row.target_value ?? 1,
            unit: row.unit ?? '',
            durationType: row.duration_type ?? 'forever',
            endDate: row.end_date ?? null,
            startDate: row.start_date,
            created_at: row.created_at,
            updated_at: row.updated_at,
          });
        }
      }
      mergedHabits = Array.from(habitMap.values());
      if (mergedHabits.length > 0) {
        await client.from('habits').upsert(
          mergedHabits.map((h) => ({
            id: h.id,
            user_id: userId,
            name: h.name,
            icon: h.icon,
            color: h.color,
            frequency_type: h.frequencyType,
            days_of_week_json: h.daysOfWeek,
            interval_days: h.intervalDays,
            weekly_target: h.weeklyTarget,
            goal_type: h.goalType,
            target_value: h.targetValue,
            unit: h.unit,
            duration_type: h.durationType,
            end_date: h.endDate,
            start_date: h.startDate,
            created_at: h.created_at,
            updated_at: h.updated_at,
          })),
          { onConflict: 'id' }
        );
      }
    }

    // 4. Projects (explicit deletes first so deleted projects never resurrect)
    const deletedProjectSet = new Set(local.deletedProjectIds);
    let remainingProjectTombstones = [...local.deletedProjectIds];
    if (local.deletedProjectIds.length > 0) {
      const { error: delProjErr } = await client
        .from('projects')
        .delete()
        .eq('user_id', userId)
        .in('id', local.deletedProjectIds);
      if (!delProjErr) {
        remainingProjectTombstones = [];
      }
    }

    let mergedProjects = local.projects.filter((p) => !deletedProjectSet.has(p.id));
    const { data: remoteProjects, error: prErr } = await client
      .from('projects')
      .select('*')
      .eq('user_id', userId);
    if (!prErr && remoteProjects) {
      const projectMap = new Map<string, Project>();
      for (const p of mergedProjects) projectMap.set(p.id, p);
      for (const row of remoteProjects) {
        if (deletedProjectSet.has(row.id)) continue;
        const existing = projectMap.get(row.id);
        if (!existing || isNewer(row.updated_at, existing.updated_at)) {
          projectMap.set(row.id, {
            id: row.id,
            name: row.name,
            description: row.description ?? '',
            color: row.color ?? '#E0628A',
            created_at: row.created_at,
            updated_at: row.updated_at,
          });
        }
      }
      mergedProjects = Array.from(projectMap.values());
      if (mergedProjects.length > 0) {
        await client.from('projects').upsert(
          mergedProjects.map((p) => ({ ...p, user_id: userId })),
          { onConflict: 'id' }
        );
      }
    }

    // 5. Kanban Tasks (explicit deletes first so deleted tasks never resurrect)
    const deletedSet = new Set(local.deletedKanbanIds);
    let remainingTombstones = [...local.deletedKanbanIds];
    if (local.deletedKanbanIds.length > 0) {
      const { error: delErr } = await client
        .from('kanban_tasks')
        .delete()
        .eq('user_id', userId)
        .in('id', local.deletedKanbanIds);
      if (!delErr) {
        remainingTombstones = [];
      }
    }

    const { data: remoteKanban, error: kErr } = await client
      .from('kanban_tasks')
      .select('*')
      .eq('user_id', userId);
    if (kErr) return { merged: local, error: kErr.message };

    const kanbanMap = new Map<string, KanbanTask>();
    for (const item of local.kanban) {
      if (!deletedSet.has(item.id)) {
        kanbanMap.set(item.id, item);
      }
    }
    for (const row of remoteKanban ?? []) {
      if (deletedSet.has(row.id)) continue;
      const existing = kanbanMap.get(row.id);
      if (!existing || isNewer(row.updated_at, existing.updated_at)) {
        kanbanMap.set(row.id, {
          id: row.id,
          project_key: row.project_key,
          title: row.title,
          status: row.status,
          rewarded_done: Boolean(row.rewarded_done),
          sort_order: row.sort_order ?? 0,
          description: row.description ?? '',
          priority: row.priority ?? 'medium',
          due_date: row.due_date ?? null,
          labels: row.labels_json ?? [],
          subtasks: row.subtasks_json ?? [],
          updated_at: row.updated_at,
        });
      }
    }
    const mergedKanban = Array.from(kanbanMap.values());
    if (mergedKanban.length > 0) {
      const { error } = await client.from('kanban_tasks').upsert(
        mergedKanban.map((t) => ({
          id: t.id,
          user_id: userId,
          project_key: t.project_key,
          title: t.title,
          status: t.status,
          rewarded_done: t.rewarded_done,
          sort_order: t.sort_order,
          description: t.description ?? '',
          priority: t.priority ?? 'medium',
          due_date: t.due_date ?? null,
          labels_json: t.labels ?? [],
          subtasks_json: t.subtasks ?? [],
          updated_at: t.updated_at,
        })),
        { onConflict: 'id' }
      );
      if (error) return { merged: local, error: error.message };
    }

    // 6. Arena State
    const { data: remoteArenas, error: aErr } = await client
      .from('arena_state')
      .select('*')
      .eq('user_id', userId)
      .eq('week_key', local.arena.week_key)
      .limit(1);
    if (aErr) return { merged: local, error: aErr.message };

    let mergedArena = { ...local.arena };
    const remoteArena = remoteArenas?.[0];
    const unionAchievements = Array.from(
      new Set([
        ...(remoteArena?.unlocked_achievements_json ?? []),
        ...local.arena.unlocked_achievements,
      ])
    );
    const unionThemes = Array.from(
      new Set([
        'default',
        ...(remoteArena?.purchased_themes_json ?? []),
        ...local.arena.purchased_themes,
      ])
    ) as ArenaState['purchased_themes'];

    const shouldTakeRemoteArena = Boolean(
      remoteArena &&
        (isBlankDefaultArena(local.arena) ||
          isNewer(remoteArena.updated_at, local.arena.updated_at))
    );

    if (shouldTakeRemoteArena && remoteArena) {
      mergedArena = {
        id: remoteArena.id,
        week_key: remoteArena.week_key,
        bots: remoteArena.bots_json ?? local.arena.bots,
        trash_talk_log: remoteArena.trash_talk_log_json ?? [],
        unlocked_achievements: unionAchievements,
        purchased_themes: unionThemes,
        updated_at: remoteArena.updated_at,
      };
    } else {
      const arenaTimestamp =
        mergedArena.updated_at === EPOCH_ISO ? new Date().toISOString() : mergedArena.updated_at;
      mergedArena = {
        ...mergedArena,
        unlocked_achievements: unionAchievements,
        purchased_themes: unionThemes,
        updated_at: arenaTimestamp,
      };
      const { error } = await client.from('arena_state').upsert(
        {
          id: mergedArena.id,
          user_id: userId,
          week_key: mergedArena.week_key,
          bots_json: mergedArena.bots,
          trash_talk_log_json: mergedArena.trash_talk_log,
          unlocked_achievements_json: mergedArena.unlocked_achievements,
          purchased_themes_json: mergedArena.purchased_themes,
          updated_at: arenaTimestamp,
        },
        { onConflict: 'user_id,week_key' }
      );
      if (error) return { merged: local, error: error.message };
    }

    return {
      merged: {
        profile: mergedProfile,
        dailyLogs: mergedLogs,
        habits: mergedHabits,
        deletedHabitIds: remainingHabitTombstones,
        projects: mergedProjects,
        deletedProjectIds: remainingProjectTombstones,
        kanban: mergedKanban,
        deletedKanbanIds: remainingTombstones,
        arena: mergedArena,
      },
      error: null,
    };
  } catch (err) {
    return {
      merged: local,
      error: err instanceof Error ? err.message : 'Sync failed',
    };
  }
}
