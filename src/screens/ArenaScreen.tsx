import { useState } from 'react';
import { motion } from 'framer-motion';
import NumberFlow from '@number-flow/react';
import {
  CheckIcon,
  PaletteIcon,
  ShoppingBagIcon,
  SnowflakeIcon,
  SparkleIcon,
  SpeakerSlashIcon,
  TrophyIcon,
} from '@phosphor-icons/react';
import { Ticket } from 'lucide-react';
import { PearlIcon } from '../components/CoquetteMotifs';
import { useApp } from '../context/AppContext';
import { getRivalAvatarTone, SHOP_ITEMS, SHOP_LIMITS } from '../data/constants';
import { formatRemainingTime } from '../lib/gameEngine';
import { ThemeId } from '../types/cadence';

type ArenaTab = 'leaderboard' | 'shop';

const AVATAR_TONES: Record<string, string> = {
  user: 'from-[#F47292] to-[#C8426F] text-white',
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

export function ArenaScreen() {
  const {
    profile,
    displayName,
    arena,
    buyShopItem,
    updateCustomReward,
    redeemCustomReward,
    toggleVoucherUsed,
  } = useApp();

  const [tab, setTab] = useState<ArenaTab>('leaderboard');
  const [customTitle, setCustomTitle] = useState(profile.custom_reward_title);
  const [customPrice, setCustomPrice] = useState(String(profile.custom_reward_price));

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
      <header className="px-0.5">
        <h1 className="font-serif text-[31px] font-bold leading-tight tracking-[-0.015em] text-ink sm:text-[35px]">
          Arena
        </h1>
      </header>

      <div
        role="tablist"
        aria-label="Arena sections"
        className="neu-inset mt-5 grid grid-cols-2 gap-1.5 rounded-[16px] p-1.5"
      >
        {[
          { id: 'leaderboard' as const, label: 'Leaderboard' },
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
              className="pressable relative flex min-h-[42px] items-center justify-center rounded-[12px] px-2 text-[13px] font-bold transition-colors sm:text-[14px]"
            >
              {active && (
                <motion.span
                  layoutId="arena-tab-pill"
                  transition={{ type: 'spring', bounce: 0, duration: 0.28 }}
                  className="neu-card absolute inset-0 rounded-[12px]"
                />
              )}
              <span className={`relative z-10 inline-flex items-center gap-1.5 whitespace-nowrap ${active ? 'text-ink' : 'text-subink'}`}>
                {item.id === 'leaderboard' ? (
                  <TrophyIcon className={`h-4 w-4 ${active ? 'text-accent' : 'text-subink'}`} weight={active ? 'fill' : 'regular'} />
                ) : (
                  <ShoppingBagIcon className={`h-4 w-4 ${active ? 'text-accent' : 'text-subink'}`} weight={active ? 'fill' : 'regular'} />
                )}
                <span>{item.label}</span>
              </span>
            </button>
          );
        })}
      </div>

      {/* Tab A: Weekly Leaderboard */}
      {tab === 'leaderboard' && (
        <div className="mt-6 space-y-5">
          <div className="flex items-baseline justify-between px-0.5">
            <div>
              <h2 className="text-[17px] font-bold tracking-[-0.015em] text-ink">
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

          <div className="neu-card divide-y divide-separator overflow-hidden rounded-[22px]">
            {standings.map((row, idx) => (
              <div
                key={row.id}
                className={`flex min-h-[68px] items-center justify-between px-4 py-3 ${
                  row.isUser ? 'bg-win/[0.08]' : ''
                }`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[12px] font-bold tabular-nums ${
                      idx === 0
                        ? 'bg-gradient-to-br from-amber-300 to-amber-600 text-white'
                        : idx === 1
                        ? 'bg-gradient-to-br from-slate-200 to-slate-500 text-white'
                        : idx === 2
                        ? 'bg-gradient-to-br from-orange-300 to-amber-800 text-white'
                        : 'neu-inset text-subink'
                    }`}
                  >
                    {idx + 1}
                  </span>

                  <span
                    aria-hidden="true"
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br text-[12px] font-bold tracking-wide ${
                      row.isUser ? AVATAR_TONES.user : getRivalAvatarTone(row.id)
                    }`}
                  >
                    {getInitials(row.name)}
                  </span>

                  <div className="min-w-0">
                    <p className="truncate text-[15px] font-bold text-ink">
                      {row.name}
                      {row.isUser && (
                        <span className="ml-2 rounded-full bg-winfill px-2 py-0.5 text-[10px] font-bold text-white">
                          You
                        </span>
                      )}
                    </p>
                    <p className="truncate text-[12px] font-medium text-subink">{row.handle}</p>
                  </div>
                </div>

                <span className="shrink-0 font-sans text-[16px] font-bold tabular-nums text-ink">
                  <NumberFlow value={row.weekly_xp} />{' '}
                  <span className="text-[12px] font-semibold text-subink">XP</span>
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab B: Shop & Vouchers */}
      {tab === 'shop' && (
        <div className="mt-6 space-y-6">
          <div className="larpr-hero flex flex-wrap items-center justify-between gap-3 rounded-[22px] p-5">
            <div>
              <p className="text-[13px] font-semibold text-white/85">
                Available balance
              </p>
              <p className="mt-1 flex items-center gap-2 font-sans text-[30px] font-bold leading-none tabular-nums text-white">
                <PearlIcon className="h-7 w-7 text-white" />
                <NumberFlow value={profile.coins} />
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {boostRemaining && (
                <span className="rounded-full bg-white/20 px-3 py-1 text-[13px] font-bold text-white">
                  2x XP: {boostRemaining}
                </span>
              )}
              {muteRemaining && (
                <span className="rounded-full bg-white/20 px-3 py-1 text-[13px] font-bold text-white">
                  Muted: {muteRemaining}
                </span>
              )}
              {!boostRemaining && !muteRemaining && (
                <p className="text-[13px] font-semibold text-white/85">
                  Spending coins never lowers XP
                </p>
              )}
            </div>
          </div>

          {vouchers.length > 0 && (
            <section className="space-y-2.5">
              <h2 className="flex items-center gap-2 px-0.5 text-[16px] font-bold text-ink">
                <Ticket className="h-4 w-4 text-accent" />
                <span>My Reward Vouchers</span>
              </h2>
              <div className="neu-card divide-y divide-separator overflow-hidden rounded-[20px]">
                {vouchers.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => toggleVoucherUsed(v.id)}
                    className={`flex min-h-[54px] w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-muted/35 ${
                      v.used ? 'opacity-60' : ''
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

          <section className="space-y-2.5">
            <h2 className="px-0.5 text-[16px] font-bold tracking-[-0.015em] text-ink">
              Boosts, Themes &amp; Rewards
            </h2>
            <div className="neu-card divide-y divide-separator overflow-hidden rounded-[22px]">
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
                const isFreezeCapped =
                  item.kind === 'freeze' &&
                  profile.weekly_freezes_left >= SHOP_LIMITS.MAX_FREEZES_HELD;
                const isVoucherHeld =
                  item.kind === 'joy' &&
                  vouchers.some((v) => !v.used && v.title === item.title);
                const blockedByLimit =
                  isActiveBoost || isActiveMute || isFreezeCapped || isVoucherHeld;
                const swatches = item.themeId ? THEME_DOTS[item.themeId] : null;

                return (
                  <div
                    key={item.id}
                    className="flex min-h-[72px] items-center justify-between gap-3 px-4 py-3.5"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="neu-inset flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] text-accent">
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
                                  className="h-3.5 w-3.5 rounded-full border border-surface"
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
                      className={`min-h-[38px] shrink-0 rounded-full px-4 py-1.5 text-[13px] font-bold ${
                        isActiveTheme
                          ? 'bg-win/15 text-win'
                          : ownedTheme
                          ? 'larpr-cta-outline'
                          : blockedByLimit
                          ? 'neu-inset text-subink'
                          : profile.coins >= item.price
                          ? 'larpr-cta'
                          : 'neu-inset text-subink'
                      }`}
                    >
                      {isActiveTheme
                        ? 'Active'
                        : ownedTheme
                        ? 'Apply'
                        : isFreezeCapped
                        ? `Max ${SHOP_LIMITS.MAX_FREEZES_HELD} held`
                        : isActiveBoost || isActiveMute
                        ? 'Active'
                        : isVoucherHeld
                        ? 'In wallet'
                        : `${item.price} Coins`}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="space-y-2.5">
            <h2 className="px-0.5 text-[16px] font-bold tracking-[-0.015em] text-ink">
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
                    className="larpr-cta min-h-[44px] flex-1 rounded-full px-4 py-2.5 text-[14px] font-bold"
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
