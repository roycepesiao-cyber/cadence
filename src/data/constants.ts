import {
  AchievementDef,
  BadDayItem,
  HabitCheck,
  HabitIconId,
  Project,
  RankDef,
  RivalBot,
  ShopItemDef,
  ThemeId,
} from '../types/cadence';

export const POINTS = {
  HABIT_XP: 10,
  HABIT_COINS: 10,
  TOP_TASK_XP: 25,
  TOP_TASK_COINS: 25,
  KANBAN_DONE_XP: 50,
  KANBAN_DONE_COINS: 50,
  FOCUS_SESSION_XP: 20,
  FOCUS_SESSION_COINS: 20,
} as const;

export const DEFAULT_HABITS: HabitCheck[] = [];

export const DEFAULT_BAD_DAY_ITEMS: BadDayItem[] = [
  { id: 'bd_meals', label: 'Eat small meals', done: false },
  { id: 'bd_water', label: 'Drink water', done: false },
  { id: 'bd_joy', label: 'Guilt-free joy: Music or Rest', done: false },
];

export const RANKS: RankDef[] = [
  { id: 'bronze', name: 'Bronze', minXp: 0 },
  { id: 'silver', name: 'Silver', minXp: 500 },
  { id: 'gold', name: 'Gold', minXp: 1500 },
  { id: 'platinum', name: 'Platinum', minXp: 3000 },
  { id: 'diamond', name: 'Diamond', minXp: 6000 },
  { id: 'master', name: 'Master', minXp: 10000 },
];

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first_blood',
    name: 'First Step',
    description: 'Complete your first priority task or daily habit.',
    coinReward: 50,
  },
  {
    id: 'iron_week',
    name: '7-Day Streak',
    description: 'Reach a 7-day active streak.',
    coinReward: 100,
  },
  {
    id: 'king_of_the_hill',
    name: 'Top of the Board',
    description: 'Hold #1 on the weekly Arena leaderboard.',
    coinReward: 150,
  },
  {
    id: 'habit_sweep',
    name: 'Full Sweep',
    description: 'Complete all scheduled habits in one day.',
    coinReward: 100,
  },
  {
    id: 'builder',
    name: 'Shipper',
    description: 'Move 3 project tasks to Done.',
    coinReward: 200,
  },
  {
    id: 'comeback',
    name: 'Bounce Back',
    description: 'Keep your streak alive using a Streak Freeze.',
    coinReward: 75,
  },
];

export const SHOP_ITEMS: ShopItemDef[] = [
  {
    id: 'extra_freeze',
    title: 'Extra Streak Freeze',
    description: 'Adds +1 Streak Freeze to your safety buffer right away.',
    price: 100,
    kind: 'freeze',
  },
  {
    id: 'xp_boost_24h',
    title: '2x XP Boost (24h)',
    description: 'Doubles all XP earned from tasks, habits, and projects for 24h.',
    price: 150,
    kind: 'boost',
  },
  {
    id: 'rival_mute_1d',
    title: 'Mute Chats Pass (24h)',
    description: 'Silences all rival messages and pop-ups for 24 hours.',
    price: 75,
    kind: 'mute',
  },
  {
    id: 'theme_matcha',
    title: 'Theme: Soft Matcha',
    description: 'Calm botanical sage color palette.',
    price: 250,
    kind: 'theme',
    themeId: 'matcha',
  },
  {
    id: 'theme_espresso',
    title: 'Theme: Warm Espresso',
    description: 'Cozy cream and roasted cocoa color palette.',
    price: 250,
    kind: 'theme',
    themeId: 'espresso',
  },
  {
    id: 'theme_dusk',
    title: 'Theme: Twilight Dusk',
    description: 'Cool slate twilight color palette.',
    price: 250,
    kind: 'theme',
    themeId: 'dusk',
  },
  {
    id: 'makeup_music_night',
    title: 'Guilt-Free Break Night',
    description: 'Creates a redeemable voucher for an offline evening reset.',
    price: 120,
    kind: 'joy',
  },
];

export const THEME_LABELS: Record<ThemeId, string> = {
  default: 'Rose Quartz (Default)',
  matcha: 'Soft Matcha',
  espresso: 'Warm Espresso',
  dusk: 'Twilight Dusk',
};

export const PROJECT_COLORS: { name: string; hex: string }[] = [
  { name: 'Rose', hex: '#E0628A' },
  { name: 'Emerald', hex: '#2B7A4B' },
  { name: 'Amber', hex: '#D97706' },
  { name: 'Cobalt', hex: '#2563EB' },
  { name: 'Plum', hex: '#7C3AED' },
  { name: 'Coral', hex: '#EA580C' },
];

export const HABIT_COLORS: { name: string; hex: string }[] = [
  { name: 'Rose', hex: '#D64472' },
  { name: 'Emerald', hex: '#227646' },
  { name: 'Cobalt', hex: '#2563EB' },
  { name: 'Amber', hex: '#D97706' },
  { name: 'Plum', hex: '#7C3AED' },
  { name: 'Teal', hex: '#0D9488' },
];

export const HABIT_ICONS: { id: HabitIconId; label: string }[] = [
  { id: 'droplet', label: 'Water' },
  { id: 'book', label: 'Read' },
  { id: 'dumbbell', label: 'Workout' },
  { id: 'flame', label: 'Streak' },
  { id: 'moon', label: 'Sleep' },
  { id: 'heart', label: 'Health' },
  { id: 'coffee', label: 'Morning' },
  { id: 'brain', label: 'Focus' },
  { id: 'laptop', label: 'Deep Work' },
  { id: 'music', label: 'Music' },
  { id: 'sun', label: 'Sunlight' },
  { id: 'target', label: 'Goal' },
  { id: 'footprints', label: 'Steps' },
  { id: 'pen', label: 'Journal' },
  { id: 'sparkles', label: 'Routine' },
  { id: 'leaf', label: 'Mindful' },
];

export const TASK_LABELS: string[] = ['Design', 'Build', 'Admin', 'Urgent', 'Research'];

export function createDefaultProjects(): Project[] {
  return [];
}

export const DEFAULT_RIVAL_BOTS: RivalBot[] = [
  { id: 'bot_mika', name: 'Mika', handle: '@mika.locks', weekly_xp: 35, last_delta: 0 },
  { id: 'bot_zane', name: 'Zane', handle: '@zane.sprint', weekly_xp: 25, last_delta: 0 },
  { id: 'bot_kira', name: 'Kira', handle: '@kira.vibe', weekly_xp: 20, last_delta: 0 },
  { id: 'bot_devon', name: 'Devon', handle: '@devon.build', weekly_xp: 10, last_delta: 0 },
  { id: 'bot_tessa', name: 'Tessa', handle: '@tessa.pace', weekly_xp: 5, last_delta: 0 },
];
