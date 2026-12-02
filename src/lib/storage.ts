import {
  DEFAULT_BAD_DAY_ITEMS,
  generateWeeklyRivals,
} from '../data/constants';
import {
  ArenaState,
  AuthUser,
  DailyLog,
  HabitDef,
  KanbanTask,
  Project,
  UserProfile,
  WorkspaceSnapshot,
} from '../types/cadence';

function userKey(userId: string, suffix: string): string {
  return `cadence_${userId}_${suffix}`;
}

export function getTodayKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getMondayWeekKey(date = new Date()): string {
  const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = copy.getDay();
  const diffToMonday = day === 0 ? -6 : 1 - day;
  copy.setDate(copy.getDate() + diffToMonday);
  return getTodayKey(copy);
}

export function daysBetweenDateKeys(olderKey: string, newerKey: string): number {
  const [oy, om, od] = olderKey.split('-').map(Number);
  const [ny, nm, nd] = newerKey.split('-').map(Number);
  const olderUtc = Date.UTC(oy, om - 1, od);
  const newerUtc = Date.UTC(ny, nm - 1, nd);
  return Math.round((newerUtc - olderUtc) / 86400000);
}

export function getDailyPromptId(dateKey: string): number {
  const digits = dateKey.replace(/-/g, '');
  const num = Number(digits) || 1;
  return num % 30;
}

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function createDefaultProfile(userId = 'guest'): UserProfile {
  const now = new Date().toISOString();
  return {
    user_id: userId,
    display_name: '',
    total_xp: 0,
    weekly_xp: 0,
    weekly_reset_at: getMondayWeekKey(),
    coins: 0,
    streak_count: 0,
    weekly_freezes_left: 2,
    last_active_date: '',
    bad_day_mode: false,
    active_theme: 'default',
    xp_boost_until: null,
    mute_rivals_until: null,
    custom_reward_title: 'Slow Coffee + Pastry',
    custom_reward_price: 90,
    vouchers: [],
    updated_at: now,
  };
}

export function createDailyLog(dateKey: string): DailyLog {
  const now = new Date().toISOString();
  return {
    id: `log_${dateKey}`,
    log_date: dateKey,
    top_tasks: [
      { id: 't1', title: '', firstStep: '', done: false },
      { id: 't2', title: '', firstStep: '', done: false },
      { id: 't3', title: '', firstStep: '', done: false },
    ],
    habits: [],
    habit_progress: {},
    paper_prompt_id: getDailyPromptId(dateKey),
    paper_prompt_done: false,
    freeze_used: false,
    bad_day_items: DEFAULT_BAD_DAY_ITEMS.map((item) => ({ ...item })),
    updated_at: now,
  };
}

export function createDefaultArena(weekKey = getMondayWeekKey()): ArenaState {
  const now = new Date().toISOString();
  return {
    id: `arena_${weekKey}`,
    week_key: weekKey,
    bots: generateWeeklyRivals(weekKey),
    trash_talk_log: [],
    unlocked_achievements: [],
    purchased_themes: ['default'],
    updated_at: now,
  };
}

export function loadProfile(userId: string): UserProfile {
  const raw = safeRead<UserProfile>(userKey(userId, 'profile'), createDefaultProfile(userId));
  return {
    ...createDefaultProfile(userId),
    ...raw,
    user_id: userId,
    vouchers: Array.isArray(raw.vouchers) ? raw.vouchers : [],
    display_name: raw.display_name ?? '',
  };
}

export function saveProfile(userId: string, profile: UserProfile): void {
  safeWrite(userKey(userId, 'profile'), profile);
}

export function loadDailyLogs(userId: string): Record<string, DailyLog> {
  const logs = safeRead<Record<string, DailyLog>>(userKey(userId, 'daily_logs'), {});
  const migrated: Record<string, DailyLog> = {};
  for (const [k, log] of Object.entries(logs)) {
    migrated[k] = {
      ...log,
      habit_progress: log.habit_progress ?? {},
    };
  }
  return migrated;
}

export function saveDailyLogs(userId: string, logs: Record<string, DailyLog>): void {
  safeWrite(userKey(userId, 'daily_logs'), logs);
}

export function loadHabits(userId: string): HabitDef[] {
  return safeRead<HabitDef[]>(userKey(userId, 'habits'), []);
}

export function saveHabits(userId: string, habits: HabitDef[]): void {
  safeWrite(userKey(userId, 'habits'), habits);
}

export function loadProjects(userId: string): Project[] {
  return safeRead<Project[]>(userKey(userId, 'projects'), []);
}

export function saveProjects(userId: string, projects: Project[]): void {
  safeWrite(userKey(userId, 'projects'), projects);
}

export function loadKanbanTasks(userId: string): KanbanTask[] {
  const existing = safeRead<KanbanTask[]>(userKey(userId, 'kanban'), []);
  return existing.map((t) => ({
    ...t,
    description: t.description ?? '',
    priority: t.priority ?? 'medium',
    due_date: t.due_date ?? null,
    labels: Array.isArray(t.labels) ? t.labels : [],
    subtasks: Array.isArray(t.subtasks) ? t.subtasks : [],
  }));
}

export function saveKanbanTasks(userId: string, tasks: KanbanTask[]): void {
  safeWrite(userKey(userId, 'kanban'), tasks);
}

export function loadDeletedKanbanIds(userId: string): string[] {
  return safeRead<string[]>(userKey(userId, 'deleted_kanban'), []);
}

export function saveDeletedKanbanIds(userId: string, ids: string[]): void {
  safeWrite(userKey(userId, 'deleted_kanban'), Array.from(new Set(ids)));
}

export function loadDeletedProjectIds(userId: string): string[] {
  return safeRead<string[]>(userKey(userId, 'deleted_projects'), []);
}

export function saveDeletedProjectIds(userId: string, ids: string[]): void {
  safeWrite(userKey(userId, 'deleted_projects'), Array.from(new Set(ids)));
}

export function loadDeletedHabitIds(userId: string): string[] {
  return safeRead<string[]>(userKey(userId, 'deleted_habits'), []);
}

export function saveDeletedHabitIds(userId: string, ids: string[]): void {
  safeWrite(userKey(userId, 'deleted_habits'), Array.from(new Set(ids)));
}

export function isCheckInDismissedToday(userId: string, dateKey = getTodayKey()): boolean {
  try {
    return localStorage.getItem(userKey(userId, 'checkin_dismissed')) === dateKey;
  } catch {
    return false;
  }
}

export function dismissCheckInToday(userId: string, dateKey = getTodayKey()): void {
  try {
    localStorage.setItem(userKey(userId, 'checkin_dismissed'), dateKey);
  } catch {
    // ignore storage errors
  }
}

export function loadArenaState(userId: string): ArenaState {
  const raw = safeRead<ArenaState>(userKey(userId, 'arena'), createDefaultArena());
  return {
    ...raw,
    trash_talk_log: (raw.trash_talk_log ?? []).map((entry) => ({
      ...entry,
      sender: entry.sender ?? 'bot',
      read: entry.read ?? true,
    })),
  };
}

export function saveArenaState(userId: string, state: ArenaState): void {
  safeWrite(userKey(userId, 'arena'), state);
}

export function extractFirstName(raw: string | undefined | null): string {
  const clean = (raw ?? '').trim();
  if (!clean) return '';
  const firstToken = clean.split(/\s+/)[0] ?? '';
  if (!firstToken) return '';
  return firstToken.charAt(0).toUpperCase() + firstToken.slice(1);
}

export function resolveDisplayName(profile: UserProfile, authUser: AuthUser | null): string {
  const manual = profile.display_name?.trim();
  if (manual) return manual;

  const accountName = extractFirstName(authUser?.name);
  if (accountName) return accountName;

  const email = authUser?.email?.trim();
  if (email && email.includes('@')) {
    const localPart = email.split('@')[0];
    const firstChunk = localPart.split(/[._-]+/).find((p) => p.length > 0);
    if (firstChunk) {
      return firstChunk.charAt(0).toUpperCase() + firstChunk.slice(1);
    }
  }
  return 'there';
}

export function loadGuestSnapshot(): WorkspaceSnapshot {
  return {
    profile: loadProfile('guest'),
    dailyLogs: loadDailyLogs('guest'),
    habits: loadHabits('guest'),
    projects: loadProjects('guest'),
    kanban: loadKanbanTasks('guest'),
    arena: loadArenaState('guest'),
  };
}

export function hasMeaningfulGuestData(): boolean {
  const guest = loadGuestSnapshot();
  if (guest.habits.length > 0 || guest.projects.length > 0 || guest.kanban.length > 0) {
    return true;
  }
  if (guest.profile.total_xp > 0 || guest.profile.coins > 0 || (guest.profile.vouchers?.length ?? 0) > 0) {
    return true;
  }
  return Object.values(guest.dailyLogs).some(
    (log) =>
      log.top_tasks.some((t) => t.title.trim().length > 0) ||
      Object.values(log.habit_progress ?? {}).some((v) => v > 0)
  );
}

export function clearGuestData(): void {
  const suffixes = [
    'profile',
    'daily_logs',
    'habits',
    'deleted_habits',
    'projects',
    'deleted_projects',
    'kanban',
    'deleted_kanban',
    'arena',
    'checkin_dismissed',
  ];
  try {
    for (const suffix of suffixes) {
      localStorage.removeItem(userKey('guest', suffix));
    }
  } catch {
    // ignore storage errors
  }
}
