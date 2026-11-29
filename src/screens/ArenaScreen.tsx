import { useState } from 'react';
import { motion } from 'framer-motion';
import NumberFlow from '@number-flow/react';
import {
  CheckIcon,
  LockIcon,
  PaletteIcon,
  ShoppingBagIcon,
  SnowflakeIcon,
  SparkleIcon,
  SpeakerSlashIcon,
} from '@phosphor-icons/react';
import { MessageSquare, Ticket } from 'lucide-react';
import {
  BlossomIcon,
  HeartCheckIcon,
  PearlIcon,
  SparkleMotif,
  SwanIcon,
  TiaraIcon,
} from '../components/CoquetteMotifs';
import { ProgressRing } from '../components/ProgressBar';
import { RankBadge } from '../components/RankBadges';
import { useApp } from '../context/AppContext';
import { ACHIEVEMENTS, RANKS, SHOP_ITEMS } from '../data/constants';
import { formatRemainingTime, getRankForXp } from '../lib/gameEngine';
import { ThemeId } from '../types/cadence';

type ArenaTab = 'leaderboard' | 'ranks' | 'shop';

const AVATAR_TONES: Record<string, string> = {
  user: 'from-[#F47292] to-[#C8426F] text-white',
  bot_mika: 'from-[#F9B4CB] to-[#D66892] text-white',
  bot_zane: 'from-[#7BC496] to-[#3B8B5C] text-white',
  bot_kira: 'from-[#C8A8E9] to-[#8B68B8] text-white',
  bot_devon: 'from-[#8CBCE8] to-[#4A7EB8] text-white',
  bot_tessa: 'from-[#F3B997] to-[#C67A52] text-white',
};

const THEME_DOTS: Record<ThemeId, string[]> = {
  default: ['#FCEEF2', '#227646', '#D64472'],
  matcha: ['#EDF3EC', '#246940', '#93542C'],
  espresso: ['#F2ECE6', '#2A6A42', '#9E442A'],
  dusk: ['#ECF0F8', '#1A743A', '#0066CC'],
};

function getInitials(name: string): string {
  return name.slice(0, 2).toUpperCase();
}

function getShopIcon(kind: string) {
  if (kind === 'freeze') return SnowflakeIcon;
  if (kind === 'boost') return SparkleIcon;
  if (kind === 'mute') return SpeakerSlashIcon;
  if (kind === 'theme') return PaletteIcon;
  return ShoppingBagIcon;
}

function getAchievementBadgeMeta(id: string, coinReward: number) {
  const icon =
    id === 'first_blood'
      ? SparkleMotif
      : id === 'iron_week'
      ? HeartCheckIcon
      : id === 'king_of_the_hill'
      ? TiaraIcon
      : id === 'habit_sweep'
      ? BlossomIcon
      : id === 'builder'
      ? SwanIcon
      : PearlIcon;

  if (coinReward >= 150) {
    return {
      Icon: icon,
      rarity: 'Gold',
      medalClass:
        'bg-[radial-gradient(circle_at_35%_30%,#fff,#F7E3C5)] text-[#A67830] ring-2 ring-[#E7C68E] shadow-[0_0_16px_-2px_#E7C68E]',
    };
  }
  if (coinReward >= 100) {
    return {
      Icon: icon,
      rarity: 'Silver',
      medalClass:
        'bg-[radial-gradient(circle_at_35%_30%,#fff,#E9E2F4)] text-[#7D69B5] ring-2 ring-[#D6CCEB]',
    };
  }
  return {
    Icon: icon,
    rarity: 'Bronze',
    medalClass:
      'bg-[radial-gradient(circle_at_35%_30%,#fff,#FFD3E0)] text-[#C8426F] ring-2 ring-[#F7B8CB]',
  };
}

export function ArenaScreen() {
  const {
    profile,
    displayName,
    arena,
    buyShopItem,
    updateCustomReward,
    redeemCustomReward,
    toggleVoucherUsed,
    openRivalChat,
    unreadRivalCount,
    totalChatCount,
  } = useApp();

  const [tab, setTab] = useState<ArenaTab>('leaderboard');
  const [customTitle, setCustomTitle] = useState(profile.custom_reward_title);
  const [customPrice, setCustomPrice] = useState(String(profile.custom_reward_price));

  const { current, next, progressPct } = getRankForXp(profile.total_xp);
  const boostRemaining = formatRemainingTime(profile.xp_boost_until);
  const muteRemaining = formatRemainingTime(profile.mute_rivals_until);
  const vouchers = profile.vouchers ?? [];

  const standings = [
    {
      id: 'user',
      name: displayName,
      handle: '@you',
      weekly_xp: profile.weekly_xp,
      isUser: true,
    },
    ...arena.bots.map((b) => ({ ...b, isUser: false })),
  ].sort((a, b) => b.weekly_xp - a.weekly_xp);

  const handleSaveCustom = () => {
    updateCustomReward(customTitle, Number(customPrice));
  };

  return (
    <div className="mx-auto max-w-2xl">
      <header className="flex items-center justify-between gap-3 px-0.5">
        <h1 className="font-serif text-[31px] font-bold italic leading-tight tracking-[-0.015em] text-ink sm:text-[35px]">
          Arena
        </h1>

        <button
          type="button"
          onClick={openRivalChat}
          className="neu-btn inline-flex min-h-[40px] items-center gap-2 rounded-full px-4 text-[13px] font-bold text-ink"
        >
          <MessageSquare className="h-4 w-4 text-accent" />
          <span>Chats</span>
          {totalChatCount > 0 && (
            <span
              className={`inline-flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 text-[10px] font-bold tabular-nums ${
                unreadRivalCount > 0
                  ? 'bg-accentfill text-white'
                  : 'neu-inset text-subink'
              }`}
            >
              {totalChatCount}
            </span>
          )}
        </button>
      </header>

      <div
        role="tablist"
        aria-label="Arena sections"
        className="neu-inset mt-5 grid grid-cols-3 gap-1.5 rounded-[16px] p-1.5"
      >
        {[
          { id: 'leaderboard' as const, label: 'Leaderboard' },
          { id: 'ranks' as const, label: 'Ranks & Badges' },
          { id: 'shop' as const, label: 'Shop' },
        ].map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(item.id)}
              className="pressable relative flex min-h-[42px] items-center justify-center rounded-[12px] px-1.5 text-[12px] font-bold transition-colors sm:px-2 sm:text-[14px]"
            >
              {active && (
                <motion.span
                  layoutId="arena-tab-pill"
                  transition={{ type: 'spring', bounce: 0, duration: 0.28 }}
                  className="neu-card absolute inset-0 rounded-[12px]"
                />
              )}
              <span className={`relative z-10 whitespace-nowrap ${active ? 'text-ink' : 'text-subink'}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Tab A: Leaderboard */}
      {tab === 'leaderboard' && (
        <div className="mt-7 space-y-6">
          <section className="space-y-3">
            <div className="flex items-baseline justify-between px-0.5">
              <div>
                <h2 className="text-[18px] font-bold tracking-[-0.015em] text-ink">
                  Weekly Standings
                </h2>
                <p className="text-[13px] font-medium text-subink">
                  Resets every Monday. Stay on top.
                </p>
              </div>
              <span className="neu-inset rounded-full px-3 py-1 text-[12px] font-bold tabular-nums text-ink">
                Week {arena.week_key}
              </span>
            </div>

            <div className="space-y-2.5">
              {standings.map((row, idx) => (
                <motion.div
                  layout
                  key={row.id}
                  transition={{ type: 'spring', bounce: 0, duration: 0.28 }}
                  className={`flex min-h-[64px] items-center justify-between rounded-[18px] px-4 py-3 ${
                    row.isUser
                      ? 'neu-card border-2 border-win bg-win/10'
                      : 'neu-card'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[12px] font-bold ${
                        idx === 0
                          ? 'bg-gradient-to-br from-amber-300 to-amber-600 text-white shadow-sm'
                          : idx === 1
                          ? 'bg-gradient-to-br from-slate-200 to-slate-500 text-white shadow-sm'
                          : idx === 2
                          ? 'bg-gradient-to-br from-orange-300 to-amber-800 text-white shadow-sm'
                          : 'neu-inset text-subink'
                      }`}
                    >
                      {idx + 1}
                    </span>

                    <span
                      aria-hidden="true"
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br text-[12px] font-bold tracking-wide shadow-sm ${
                        AVATAR_TONES[row.id] ?? 'from-accent to-accentfill text-white'
                      }`}
                    >
                      {getInitials(row.name)}
                    </span>

                    <div>
                      <p className="text-[15px] font-bold text-ink">
                        {row.name}
                        {row.isUser && (
                          <span className="ml-2 rounded-full bg-winfill px-2 py-0.5 text-[10px] font-bold text-white">
                            You
                          </span>
                        )}
                      </p>
                      <p className="text-[12px] font-medium text-subink">{row.handle}</p>
                    </div>
                  </div>

                  <span className="font-sans text-[16px] font-bold tabular-nums text-ink">
                    <NumberFlow value={row.weekly_xp} />{' '}
                    <span className="text-[12px] font-semibold text-subink">XP</span>
                  </span>
                </motion.div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* Tab B: Custom Metallic Ranks & Achievements */}
      {tab === 'ranks' && (
        <div className="mt-7 space-y-8">
          <div className="coquette-hero flex items-center justify-between gap-4 rounded-[26px] p-5">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-3.5">
                <div className="neu-card flex h-16 w-16 shrink-0 items-center justify-center rounded-[18px]">
                  <RankBadge rankId={current.id} size={46} />
                </div>
                <div>
                  <p className="text-[12px] font-bold uppercase tracking-wider text-subink">
                    Current Rank
                  </p>
                  <h2 className="font-serif text-[28px] font-bold italic leading-tight text-ink">
                    {current.name}
                  </h2>
                </div>
              </div>

              <p className="mt-3 text-[13px] font-semibold tabular-nums text-subink">
                <NumberFlow value={profile.total_xp} suffix=" Total XP" />
                {next ? ` · ${next.minXp - profile.total_xp} XP to ${next.name}` : ' · Max Tier'}
              </p>

              <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
                {RANKS.map((r) => {
                  const unlocked = profile.total_xp >= r.minXp;
                  return (
                    <div
                      key={r.id}
                      className={`flex flex-col items-center rounded-[14px] px-2 py-2 text-center ${
                        unlocked ? 'neu-card border border-win/35' : 'neu-inset opacity-55'
                      }`}
                    >
                      <RankBadge rankId={r.id} size={28} />
                      <span className="mt-1 text-[11px] font-bold text-ink">{r.name}</span>
                      <span className="text-[10px] font-semibold tabular-nums text-subink">
                        {r.minXp}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="hidden sm:block">
              <ProgressRing
                pct={progressPct}
                size={88}
                label={`${progressPct}%`}
                value={progressPct}
                suffix="%"
                sublabel="next tier"
              />
            </div>
          </div>

          <section className="space-y-3">
            <div className="flex items-baseline justify-between px-0.5">
              <h2 className="text-[18px] font-bold tracking-[-0.015em] text-ink">
                Achievements
              </h2>
              <span className="text-[13px] font-semibold tabular-nums text-subink">
                {arena.unlocked_achievements.length}/{ACHIEVEMENTS.length} unlocked
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {ACHIEVEMENTS.map((ach) => {
                const unlocked = arena.unlocked_achievements.includes(ach.id);
                const meta = getAchievementBadgeMeta(ach.id, ach.coinReward);
                const BadgeIcon = meta.Icon;
                return (
                  <div
                    key={ach.id}
                    className={`neu-card flex flex-col items-center rounded-[22px] px-3 py-4 text-center transition-opacity ${
                      unlocked ? '' : 'opacity-65'
                    }`}
                  >
                    <div
                      className={`flex h-14 w-14 items-center justify-center rounded-full ${
                        unlocked ? meta.medalClass : 'neu-inset text-subink'
                      }`}
                    >
                      {unlocked ? (
                        <BadgeIcon className="h-7 w-7" />
                      ) : (
                        <LockIcon className="h-5 w-5" />
                      )}
                    </div>
                    <p className="mt-3 text-[14px] font-bold leading-snug text-ink">{ach.name}</p>
                    <p className="mt-1 text-[12px] leading-snug text-subink">{ach.description}</p>
                    <div className="mt-auto flex items-center gap-1.5 pt-3 text-[11px] font-bold uppercase tracking-wider text-subink">
                      <span>{meta.rarity}</span>
                      <span>·</span>
                      <span className="tabular-nums text-accent">+{ach.coinReward}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* Tab C: Functional Shop & Vouchers */}
      {tab === 'shop' && (
        <div className="mt-7 space-y-7">
          <div className="coquette-hero flex flex-wrap items-center justify-between gap-3 rounded-[26px] p-5">
            <div>
              <p className="text-[12px] font-bold uppercase tracking-wider text-subink">
                Available Balance
              </p>
              <p className="mt-1 flex items-center gap-2 font-sans text-[30px] font-bold leading-none tabular-nums text-ink">
                <PearlIcon className="h-7 w-7 text-accent" />
                <NumberFlow value={profile.coins} />
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {boostRemaining && (
                <span className="rounded-full bg-accentfill px-3 py-1 text-[12px] font-bold text-white">
                  2x XP: {boostRemaining}
                </span>
              )}
              {muteRemaining && (
                <span className="rounded-full bg-winfill px-3 py-1 text-[12px] font-bold text-white">
                  Muted: {muteRemaining}
                </span>
              )}
              {!boostRemaining && !muteRemaining && (
                <span className="neu-inset rounded-full px-3 py-1.5 text-[12px] font-semibold text-subink">
                  Spending Coins never lowers XP
                </span>
              )}
            </div>
          </div>

          {vouchers.length > 0 && (
            <section className="space-y-2.5">
              <h2 className="flex items-center gap-2 px-0.5 text-[18px] font-bold text-ink">
                <Ticket className="h-4 w-4 text-accent" />
                <span>My Reward Vouchers</span>
              </h2>
              <div className="space-y-2">
                {vouchers.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => toggleVoucherUsed(v.id)}
                    className={`flex min-h-[54px] w-full items-center justify-between gap-3 rounded-[16px] px-4 py-3 text-left transition-all ${
                      v.used ? 'neu-inset opacity-60' : 'neu-card border border-accent/35'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                          v.used ? 'bg-winfill text-white' : 'border-2 border-accent'
                        }`}
                      >
                        {v.used && <CheckIcon className="h-3.5 w-3.5" weight="bold" />}
                      </span>
                      <div>
                        <p className={`text-[14px] font-bold text-ink ${v.used ? 'line-through' : ''}`}>
                          {v.title}
                        </p>
                        <p className="text-[11px] font-medium text-subink">
                          Redeemed for {v.price} Coins · {v.used ? 'Used' : 'Tap to mark as used'}
                        </p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          )}

          <section className="space-y-3">
            <h2 className="px-0.5 text-[18px] font-bold tracking-[-0.015em] text-ink">
              Boosts, Themes &amp; Rewards
            </h2>
            <div className="space-y-2.5">
              {SHOP_ITEMS.map((item) => {
                const Icon = getShopIcon(item.kind);
                const ownedTheme =
                  item.kind === 'theme' &&
                  item.themeId &&
                  arena.purchased_themes.includes(item.themeId);
                const isActiveTheme =
                  item.kind === 'theme' && item.themeId === profile.active_theme;
                const isActiveBoost = item.kind === 'boost' && Boolean(boostRemaining);
                const isActiveMute = item.kind === 'mute' && Boolean(muteRemaining);
                const swatches = item.themeId ? THEME_DOTS[item.themeId] : null;

                return (
                  <div
                    key={item.id}
                    className="neu-card flex min-h-[72px] items-center justify-between gap-3 rounded-[18px] px-4 py-3.5"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="neu-inset flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] text-accent">
                        <Icon className="h-5 w-5" weight="bold" />
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-[15px] font-bold text-ink">{item.title}</p>
                          {swatches && (
                            <span className="inline-flex items-center -space-x-1">
                              {swatches.map((hex) => (
                                <span
                                  key={hex}
                                  className="h-3.5 w-3.5 rounded-full border border-surface shadow-sm"
                                  style={{ backgroundColor: hex }}
                                />
                              ))}
                            </span>
                          )}
                          {isActiveBoost && (
                            <span className="rounded-full bg-win/15 px-2 py-0.5 text-[10px] font-bold text-win">
                              {boostRemaining}
                            </span>
                          )}
                          {isActiveMute && (
                            <span className="rounded-full bg-win/15 px-2 py-0.5 text-[10px] font-bold text-win">
                              {muteRemaining}
                            </span>
                          )}
                        </div>
                        <p className="text-[13px] text-subink">{item.description}</p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => buyShopItem(item.id)}
                      className={`min-h-[40px] shrink-0 rounded-full px-4 py-2 text-[13px] font-bold ${
                        isActiveTheme
                          ? 'bg-win/15 text-win'
                          : ownedTheme
                          ? 'neu-btn text-ink'
                          : profile.coins >= item.price
                          ? 'coquette-btn'
                          : 'neu-inset text-subink'
                      }`}
                    >
                      {isActiveTheme
                        ? 'Active'
                        : ownedTheme
                        ? 'Apply'
                        : `${item.price} Coins`}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="space-y-2.5">
            <h2 className="px-0.5 text-[18px] font-bold tracking-[-0.015em] text-ink">
              Custom Reward
            </h2>
            <div className="neu-card rounded-[22px] p-5">
              <p className="mb-3 text-[13px] font-medium text-subink">
                Set your own guilt-free reward. Redeeming creates a voucher above.
              </p>
              <div className="space-y-3">
                <input
                  type="text"
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  onBlur={handleSaveCustom}
                  placeholder="Reward title"
                  aria-label="Custom reward title"
                  className="neu-inset min-h-[44px] w-full rounded-[12px] px-3.5 py-2.5 text-base font-semibold text-ink outline-none focus:ring-2 focus:ring-accent"
                />
                <div className="flex gap-2">
                  <input
                    type="number"
                    min={10}
                    max={5000}
                    value={customPrice}
                    onChange={(e) => setCustomPrice(e.target.value)}
                    onBlur={handleSaveCustom}
                    aria-label="Custom reward coin price"
                    className="neu-inset min-h-[44px] w-28 rounded-[12px] px-3.5 py-2.5 text-base font-bold tabular-nums text-ink outline-none focus:ring-2 focus:ring-accent"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      handleSaveCustom();
                      redeemCustomReward();
                    }}
                    className="pressable min-h-[44px] flex-1 rounded-[12px] bg-winfill px-4 py-2.5 text-[14px] font-bold text-white shadow-sm hover:opacity-90"
                  >
                    Redeem ({Number(customPrice) || profile.custom_reward_price} Coins)
                  </button>
                </div>
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
