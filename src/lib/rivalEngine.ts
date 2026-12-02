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

export function shuffleRivalStandings(bots: RivalBot[], userWeeklyXp: number): RivalBot[] {
  const nowBucket = Math.floor(Date.now() / (3 * 3600 * 1000));
  const offsets = [26, 14, 2, -12, -26];
  let seed = nowBucket * 2654435761 + bots.length * 31;
  for (let i = offsets.length - 1; i > 0; i--) {
    seed = Math.imul(seed ^ (seed >>> 15), 2246822519);
    const j = (seed >>> 0) % (i + 1);
    [offsets[i], offsets[j]] = [offsets[j], offsets[i]];
  }
  return bots.map((bot, idx) => {
    const target = Math.max(5, userWeeklyXp + (offsets[idx] ?? 0));
    const delta = target - bot.weekly_xp;
    return {
      ...bot,
      weekly_xp: target,
      last_delta: delta,
    };
  });
}

export function rubberBandBots(
  bots: RivalBot[],
  userWeeklyXp: number
): { bots: RivalBot[]; overtookUserBot: RivalBot | null } {
  let overtookUserBot: RivalBot | null = null;
  const prevTop = Math.max(0, ...bots.map((b) => b.weekly_xp));
  const userWasAhead = userWeeklyXp >= prevTop;

  // Shuffle target rank offsets across bots every 4-hour bucket so #1 rotates naturally
  const offsets = [22, 10, -6, -20, -35];
  let bucketSeed = Math.floor(Date.now() / (4 * 3600 * 1000)) + bots.length * 17;
  for (let i = offsets.length - 1; i > 0; i--) {
    bucketSeed = Math.imul(bucketSeed ^ (bucketSeed >>> 15), 2246822519);
    const j = (bucketSeed >>> 0) % (i + 1);
    [offsets[i], offsets[j]] = [offsets[j], offsets[i]];
  }

  const updated = bots.map((bot, idx) => {
    const target = Math.max(5, userWeeklyXp + (offsets[idx] ?? -15));
    const diff = target - bot.weekly_xp;

    let step = 0;
    if (diff > 5) {
      step = Math.min(24, Math.max(5, Math.round(diff * 0.45)));
    } else if (diff < -15 && bot.weekly_xp > userWeeklyXp + 45) {
      step = 0;
    } else if (offsets[idx] > 0) {
      step = 6;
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
  displayName = 'there',
  preferredBotId?: string
): { arena: ArenaState; newEntry: TrashTalkEntry | null } {
  if (isRivalMuteActive(profile)) {
    return { arena, newEntry: null };
  }

  if (arena.bots.length === 0) return { arena, newEntry: null };

  const now = new Date();
  const hour = now.getHours();
  const sortedBots = [...arena.bots].sort((a, b) => b.weekly_xp - a.weekly_xp);
  const lastSpeakerId = arena.trash_talk_log.find((e) => e.sender !== 'user')?.bot_id;

  let speaker: RivalBot | undefined = preferredBotId
    ? arena.bots.find((b) => b.id === preferredBotId)
    : undefined;
  if (!speaker) {
    const candidates = arena.bots.filter((b) => b.id !== lastSpeakerId);
    const pool = candidates.length > 0 ? candidates : arena.bots;
    speaker = pool[Math.floor(Math.random() * pool.length)] ?? sortedBots[0];
  }

  let linesPool = IDLE_CHECK_LINES;
  let trigger = 'idle';

  if (hour >= 18 && profile.weekly_xp === 0) {
    linesPool = ZERO_XP_6PM_LINES;
    trigger = 'zero_xp_6pm';
  } else if (triggerHint === 'overtake' || (sortedBots[0]?.weekly_xp ?? 0) > profile.weekly_xp) {
    linesPool = OVERTAKE_LINES;
    trigger = 'overtake';
  } else if (triggerHint === 'xp_gain') {
    linesPool = BEHIND_USER_LINES;
    trigger = 'chase';
  } else if (profile.weekly_xp > 0 && Math.random() < 0.35) {
    linesPool = BEHIND_USER_LINES;
    trigger = 'chase';
  }

  const recentMessages = new Set(
    arena.trash_talk_log.slice(0, 10).map((e) => e.message)
  );
  let cleanMsg = '';
  const baseSeed = Math.floor(Math.random() * linesPool.length);
  for (let attempt = 0; attempt < linesPool.length; attempt++) {
    const candidate = formatLine(pickLine(linesPool, baseSeed + attempt), displayName);
    if (!recentMessages.has(candidate)) {
      cleanMsg = candidate;
      break;
    }
  }
  if (!cleanMsg) {
    cleanMsg = formatLine(pickLine(linesPool, baseSeed), displayName);
  }

  const entry: TrashTalkEntry = {
    id: `tt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    bot_name: speaker.name,
    bot_id: speaker.id,
    sender: 'bot',
    message: cleanMsg,
    trigger,
    read: false,
    created_at: now.toISOString(),
  };

  return {
    arena: {
      ...arena,
      trash_talk_log: [entry, ...arena.trash_talk_log].slice(0, 60),
      updated_at: now.toISOString(),
    },
    newEntry: entry,
  };
}

export function appendReplyExchange(
  arena: ArenaState,
  replyText: string,
  replyKind: 'watch_me' | 'five_mins' | 'muted',
  displayName = 'there',
  preferredBotId?: string
): ArenaState {
  const now = new Date();
  const sortedBots = [...arena.bots].sort((a, b) => b.weekly_xp - a.weekly_xp);
  const lastBotId = arena.trash_talk_log.find((e) => e.sender !== 'user')?.bot_id;
  const targetBot =
    (preferredBotId && arena.bots.find((b) => b.id === preferredBotId)) ||
    (lastBotId && arena.bots.find((b) => b.id === lastBotId)) ||
    sortedBots[0] ||
    arena.bots[0];

  const userMsg: TrashTalkEntry = {
    id: `tt_u_${Date.now()}`,
    bot_name: targetBot ? targetBot.name : 'Rivals',
    bot_id: targetBot?.id,
    sender: 'user',
    message: replyText,
    trigger: 'reply',
    read: true,
    created_at: now.toISOString(),
  };

  const reactionPool = REPLY_REACTIONS[replyKind];
  const reactionTemplate = pickLine(reactionPool, Math.floor(Math.random() * reactionPool.length));
  const botMsg: TrashTalkEntry = {
    id: `tt_b_${Date.now() + 1}`,
    bot_name: targetBot ? targetBot.name : 'Rival',
    bot_id: targetBot?.id ?? 'bot_mika',
    sender: 'bot',
    message: formatLine(reactionTemplate, displayName),
    trigger: 'reply_reaction',
    read: true,
    created_at: new Date(now.getTime() + 400).toISOString(),
  };

  return {
    ...arena,
    trash_talk_log: [botMsg, userMsg, ...arena.trash_talk_log].slice(0, 60),
    updated_at: now.toISOString(),
  };
}
