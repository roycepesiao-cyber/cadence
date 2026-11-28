import {
  BEHIND_USER_LINES,
  IDLE_CHECK_LINES,
  OVERTAKE_LINES,
  REPLY_REACTIONS,
  ZERO_XP_6PM_LINES,
} from '../data/rivalLines';
import { ArenaState, RivalBot, TrashTalkEntry, UserProfile } from '../types/cadence';
import { isRivalMuteActive } from './gameEngine';

function pickLine(pool: string[], seed: number): string {
  return pool[Math.abs(seed) % pool.length];
}

function formatLine(template: string, displayName: string): string {
  return template.replace(/\{name\}/g, displayName).replace(/\u2014/g, '-').trim();
}

export function getMuteNotice(profile: UserProfile): string | null {
  if (profile.bad_day_mode) {
    return 'Low-Energy Mode active. Rivals paused.';
  }
  if (isRivalMuteActive(profile)) {
    return 'Rivals muted. Quiet pass active.';
  }
  return null;
}

export function rubberBandBots(
  bots: RivalBot[],
  userWeeklyXp: number
): { bots: RivalBot[]; overtookUserBot: RivalBot | null } {
  let overtookUserBot: RivalBot | null = null;
  const prevTop = Math.max(0, ...bots.map((b) => b.weekly_xp));
  const userWasAhead = userWeeklyXp >= prevTop;

  const updated = bots.map((bot, idx) => {
    const targetOffsets = [18, 8, -10, -24, -40];
    const target = Math.max(5, userWeeklyXp + (targetOffsets[idx] ?? -15));
    const diff = target - bot.weekly_xp;

    let step = 0;
    if (diff > 5) {
      step = Math.min(20, Math.max(5, Math.round(diff * 0.45)));
    } else if (diff < -15 && bot.weekly_xp > userWeeklyXp + 45) {
      step = 0;
    } else {
      step = idx === 0 ? 5 : 0;
    }

    const nextXp = Math.max(0, bot.weekly_xp + step);
    if (userWasAhead && nextXp > userWeeklyXp && !overtookUserBot) {
      overtookUserBot = { ...bot, weekly_xp: nextXp, last_delta: step };
    }

    return {
      ...bot,
      weekly_xp: nextXp,
      last_delta: step,
    };
  });

  return { bots: updated, overtookUserBot };
}

export function maybeGenerateTrashTalk(
  profile: UserProfile,
  arena: ArenaState,
  triggerHint: 'overtake' | 'xp_gain' | 'idle',
  displayName = 'Royce'
): { arena: ArenaState; newEntry: TrashTalkEntry | null } {
  if (isRivalMuteActive(profile)) {
    return { arena, newEntry: null };
  }

  const now = new Date();
  const hour = now.getHours();
  const sortedBots = [...arena.bots].sort((a, b) => b.weekly_xp - a.weekly_xp);
  const topBot = sortedBots[0];
  if (!topBot) return { arena, newEntry: null };

  let template = '';
  let trigger = 'status';

  if (hour >= 18 && profile.weekly_xp === 0) {
    template = pickLine(ZERO_XP_6PM_LINES, now.getDate() + now.getMinutes() + now.getSeconds());
    trigger = 'zero_xp_6pm';
  } else if (triggerHint === 'overtake' || topBot.weekly_xp > profile.weekly_xp) {
    template = pickLine(OVERTAKE_LINES, now.getMinutes() + topBot.weekly_xp + now.getSeconds());
    trigger = 'overtake';
  } else if (triggerHint === 'idle') {
    template = pickLine(IDLE_CHECK_LINES, now.getMinutes() + now.getHours() + now.getSeconds());
    trigger = 'idle';
  } else {
    template = pickLine(BEHIND_USER_LINES, profile.weekly_xp + now.getSeconds());
    trigger = 'chase';
  }

  const cleanMsg = formatLine(template, displayName);
  const latestBotEntry = arena.trash_talk_log.find((e) => e.sender !== 'user');
  if (latestBotEntry && latestBotEntry.message === cleanMsg) {
    return { arena, newEntry: null };
  }

  const entry: TrashTalkEntry = {
    id: `tt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    bot_name: topBot.name,
    bot_id: topBot.id,
    sender: 'bot',
    message: cleanMsg,
    trigger,
    read: false,
    created_at: now.toISOString(),
  };

  return {
    arena: {
      ...arena,
      trash_talk_log: [entry, ...arena.trash_talk_log].slice(0, 30),
      updated_at: now.toISOString(),
    },
    newEntry: entry,
  };
}

export function appendReplyExchange(
  arena: ArenaState,
  replyText: string,
  replyKind: 'watch_me' | 'five_mins' | 'muted',
  displayName = 'Royce'
): ArenaState {
  const now = new Date();
  const sortedBots = [...arena.bots].sort((a, b) => b.weekly_xp - a.weekly_xp);
  const topBot = sortedBots[0] ?? arena.bots[0];

  const userMsg: TrashTalkEntry = {
    id: `tt_u_${Date.now()}`,
    bot_name: 'You',
    sender: 'user',
    message: replyText,
    trigger: 'reply',
    read: true,
    created_at: now.toISOString(),
  };

  const reactionTemplate = pickLine(REPLY_REACTIONS[replyKind], now.getSeconds() + now.getMinutes());
  const botMsg: TrashTalkEntry = {
    id: `tt_b_${Date.now() + 1}`,
    bot_name: topBot ? topBot.name : 'Mika',
    bot_id: topBot?.id ?? 'bot_mika',
    sender: 'bot',
    message: formatLine(reactionTemplate, displayName),
    trigger: 'reply_reaction',
    read: true,
    created_at: new Date(now.getTime() + 400).toISOString(),
  };

  return {
    ...arena,
    trash_talk_log: [botMsg, userMsg, ...arena.trash_talk_log].slice(0, 30),
    updated_at: now.toISOString(),
  };
}
