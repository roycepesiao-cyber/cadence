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
  HABIT_COINS: 4,
  TOP_TASK_XP: 25,
  TOP_TASK_COINS: 10,
  KANBAN_DONE_XP: 50,
  KANBAN_DONE_COINS: 20,
  FOCUS_SESSION_XP: 20,
  FOCUS_SESSION_COINS: 8,
} as const;

export const SHOP_LIMITS = {
  MAX_FREEZES_HELD: 3,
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
    coinReward: 20,
  },
  {
    id: 'iron_week',
    name: '7-Day Streak',
    description: 'Reach a 7-day active streak.',
    coinReward: 40,
  },
  {
    id: 'king_of_the_hill',
    name: 'Top of the Board',
    description: 'Hold #1 on the weekly Arena leaderboard.',
    coinReward: 60,
  },
  {
    id: 'habit_sweep',
    name: 'Full Sweep',
    description: 'Complete all scheduled habits in one day.',
    coinReward: 35,
  },
  {
    id: 'builder',
    name: 'Shipper',
    description: 'Move 3 project tasks to Done.',
    coinReward: 75,
  },
  {
    id: 'comeback',
    name: 'Bounce Back',
    description: 'Keep your streak alive using a Streak Freeze.',
    coinReward: 30,
  },
];

export const SHOP_ITEMS: ShopItemDef[] = [
  {
    id: 'extra_freeze',
    title: 'Extra Streak Freeze',
    description: 'Emergency backup: adds +1 Streak Freeze (max 3 held at once).',
    price: 220,
    kind: 'freeze',
  },
  {
    id: 'xp_boost_24h',
    title: '2x XP Boost (24h)',
    description: 'Doubles all XP earned for 24h (cannot stack while active).',
    price: 260,
    kind: 'boost',
  },
  {
    id: 'rival_mute_1d',
    title: 'Mute Chats Pass (24h)',
    description: 'Silences all rival messages for 24h (cannot stack while active).',
    price: 180,
    kind: 'mute',
  },
  {
    id: 'theme_matcha',
    title: 'Theme: Soft Matcha',
    description: 'Calm botanical sage color palette.',
    price: 350,
    kind: 'theme',
    themeId: 'matcha',
  },
  {
    id: 'theme_espresso',
    title: 'Theme: Warm Espresso',
    description: 'Cozy cream and roasted cocoa color palette.',
    price: 350,
    kind: 'theme',
    themeId: 'espresso',
  },
  {
    id: 'theme_dusk',
    title: 'Theme: Twilight Dusk',
    description: 'Cool slate twilight color palette.',
    price: 350,
    kind: 'theme',
    themeId: 'dusk',
  },
  {
    id: 'makeup_music_night',
    title: 'Guilt-Free Break Night',
    description: 'Creates a voucher for an offline reset (use current voucher first).',
    price: 250,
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

export const RIVAL_ROSTER_POOL: Omit<RivalBot, 'weekly_xp' | 'last_delta'>[] = [
  { id: 'bot_mika', name: 'Mika', handle: '@mika.locks' },
  { id: 'bot_zane', name: 'Zane', handle: '@zane.sprint' },
  { id: 'bot_kira', name: 'Kira', handle: '@kira.vibe' },
  { id: 'bot_devon', name: 'Devon', handle: '@devon.build' },
  { id: 'bot_tessa', name: 'Tessa', handle: '@tessa.pace' },
  { id: 'bot_sora', name: 'Sora', handle: '@sora.ship' },
  { id: 'bot_leo', name: 'Leo', handle: '@leo.grind' },
  { id: 'bot_nina', name: 'Nina', handle: '@nina.flow' },
  { id: 'bot_kai', name: 'Kai', handle: '@kai.focus' },
  { id: 'bot_maya', name: 'Maya', handle: '@maya.clock' },
  { id: 'bot_eli', name: 'Eli', handle: '@eli.stack' },
  { id: 'bot_chloe', name: 'Chloe', handle: '@chloe.wins' },
  { id: 'bot_ravi', name: 'Ravi', handle: '@ravi.deep' },
  { id: 'bot_hana', name: 'Hana', handle: '@hana.peak' },
  { id: 'bot_noah', name: 'Noah', handle: '@noah.push' },
  { id: 'bot_jules', name: 'Jules', handle: '@jules.run' },
  { id: 'bot_omar', name: 'Omar', handle: '@omar.core' },
  { id: 'bot_ivy', name: 'Ivy', handle: '@ivy.streak' },
  { id: 'bot_cole', name: 'Cole', handle: '@cole.rank' },
  { id: 'bot_yuna', name: 'Yuna', handle: '@yuna.zen' },
  { id: 'bot_theo', name: 'Theo', handle: '@theo.fast' },
  { id: 'bot_aria', name: 'Aria', handle: '@aria.glow' },
  { id: 'bot_mateo', name: 'Mateo', handle: '@mateo.go' },
  { id: 'bot_claire', name: 'Claire', handle: '@claire.up' },
  { id: 'bot_ren', name: 'Ren', handle: '@ren.shift' },
];

export const RIVAL_AVATAR_TONES: string[] = [
  'from-[#F9B4CB] to-[#D66892] text-white',
  'from-[#7BC496] to-[#3B8B5C] text-white',
  'from-[#C8A8E9] to-[#8B68B8] text-white',
  'from-[#8CBCE8] to-[#4A7EB8] text-white',
  'from-[#F3B997] to-[#C67A52] text-white',
  'from-[#F59E0B] to-[#B45309] text-white',
  'from-[#5EEAD4] to-[#0F766E] text-white',
  'from-[#FDA4AF] to-[#BE123C] text-white',
];

export function getRivalAvatarTone(botId: string): string {
  let h = 2166136261;
  for (let i = 0; i < botId.length; i++) {
    h ^= botId.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return RIVAL_AVATAR_TONES[(h >>> 0) % RIVAL_AVATAR_TONES.length];
}

export function generateWeeklyRivals(weekKey: string): RivalBot[] {
  let seed = 2166136261;
  for (let i = 0; i < weekKey.length; i++) {
    seed ^= weekKey.charCodeAt(i);
    seed = Math.imul(seed, 16777619);
  }
  const pool = [...RIVAL_ROSTER_POOL];
  for (let i = pool.length - 1; i > 0; i--) {
    seed = Math.imul(seed ^ (seed >>> 15), 2246822519);
    const j = (seed >>> 0) % (i + 1);
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const xpOrder = [40, 30, 22, 15, 8];
  for (let i = xpOrder.length - 1; i > 0; i--) {
    seed = Math.imul(seed ^ (seed >>> 13), 3266489917);
    const j = (seed >>> 0) % (i + 1);
    [xpOrder[i], xpOrder[j]] = [xpOrder[j], xpOrder[i]];
  }
  return pool.slice(0, 5).map((bot, idx) => ({
    ...bot,
    weekly_xp: xpOrder[idx] ?? 10,
    last_delta: 0,
  }));
}

export const DEFAULT_RIVAL_BOTS: RivalBot[] = generateWeeklyRivals('2026-11-30');
