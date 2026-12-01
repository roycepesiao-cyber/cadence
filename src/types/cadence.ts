export type ScreenId = 'today' | 'projects' | 'arena' | 'profile';

export type ThemeId = 'default' | 'matcha' | 'espresso' | 'dusk';

export type ProjectKey = string;

export type KanbanStatus = 'todo' | 'doing' | 'done';

export type TaskPriority = 'low' | 'medium' | 'high';

export type HabitFrequencyType = 'days_of_week' | 'interval' | 'weekly_target';

export type HabitGoalType = 'check' | 'number';

export type HabitDurationType = 'forever' | '7d' | '21d' | '30d' | '90d' | 'custom';

export type HabitIconId =
  | 'droplet'
  | 'book'
  | 'dumbbell'
  | 'flame'
  | 'moon'
  | 'heart'
  | 'coffee'
  | 'brain'
  | 'laptop'
  | 'music'
  | 'sun'
  | 'target'
  | 'footprints'
  | 'pen'
  | 'sparkles'
  | 'leaf';

export interface HabitDef {
  id: string;
  name: string;
  icon: HabitIconId;
  color: string;
  frequencyType: HabitFrequencyType;
  daysOfWeek: number[];
  intervalDays: number;
  weeklyTarget: number;
  goalType: HabitGoalType;
  targetValue: number;
  unit: string;
  durationType: HabitDurationType;
  endDate: string | null;
  startDate: string;
  created_at: string;
  updated_at: string;
}

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  mode: 'supabase' | 'local' | 'guest';
}

export interface Subtask {
  id: string;
  title: string;
  done: boolean;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  color: string;
  created_at: string;
  updated_at: string;
}

export interface TopTask {
  id: string;
  title: string;
  firstStep: string;
  done: boolean;
}

export interface HabitCheck {
  id: string;
  label: string;
  done: boolean;
}

export interface BadDayItem {
  id: string;
  label: string;
  done: boolean;
}

export interface RewardVoucher {
  id: string;
  title: string;
  price: number;
  redeemed_at: string;
  used: boolean;
}

export interface DailyLog {
  id: string;
  log_date: string;
  top_tasks: TopTask[];
  habits: HabitCheck[];
  habit_progress?: Record<string, number>;
  paper_prompt_id: number;
  paper_prompt_done: boolean;
  freeze_used: boolean;
  bad_day_items: BadDayItem[];
  updated_at: string;
}

export interface UserProfile {
  user_id: string;
  display_name?: string;
  total_xp: number;
  weekly_xp: number;
  weekly_reset_at: string;
  coins: number;
  streak_count: number;
  weekly_freezes_left: number;
  last_active_date: string;
  bad_day_mode: boolean;
  active_theme: ThemeId;
  xp_boost_until: string | null;
  mute_rivals_until: string | null;
  custom_reward_title: string;
  custom_reward_price: number;
  vouchers?: RewardVoucher[];
  updated_at: string;
}

export interface KanbanTask {
  id: string;
  project_key: ProjectKey;
  title: string;
  status: KanbanStatus;
  rewarded_done: boolean;
  sort_order: number;
  description?: string;
  priority?: TaskPriority;
  due_date?: string | null;
  labels?: string[];
  subtasks?: Subtask[];
  updated_at: string;
}

export interface RivalBot {
  id: string;
  name: string;
  handle: string;
  weekly_xp: number;
  last_delta: number;
}

export interface TrashTalkEntry {
  id: string;
  bot_name: string;
  bot_id?: string;
  sender?: 'bot' | 'user';
  message: string;
  trigger: string;
  read?: boolean;
  created_at: string;
}

export interface ArenaState {
  id: string;
  week_key: string;
  bots: RivalBot[];
  trash_talk_log: TrashTalkEntry[];
  unlocked_achievements: string[];
  purchased_themes: ThemeId[];
  updated_at: string;
}

export interface RankDef {
  id: string;
  name: string;
  minXp: number;
}

export interface AchievementDef {
  id: string;
  name: string;
  description: string;
  coinReward: number;
}

export interface ShopItemDef {
  id: string;
  title: string;
  description: string;
  price: number;
  kind: 'freeze' | 'boost' | 'mute' | 'theme' | 'joy';
  themeId?: ThemeId;
}

export type SyncStatus = 'idle' | 'syncing' | 'synced' | 'offline' | 'error' | 'local';

export interface FocusTimerState {
  presetMinutes: 15 | 25 | 50;
  durationSec: number;
  remainingSec: number;
  running: boolean;
  endsAtMs: number | null;
}

export interface WorkspaceSnapshot {
  profile: UserProfile;
  dailyLogs: Record<string, DailyLog>;
  habits: HabitDef[];
  projects: Project[];
  kanban: KanbanTask[];
  arena: ArenaState;
}

export interface WorkspaceBackupPayload {
  version: 1;
  exported_at: string;
  data: WorkspaceSnapshot;
}
