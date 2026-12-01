import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import NumberFlow from '@number-flow/react';
import {
  CheckCircleIcon,
  GearIcon,
  LockIcon,
  TrophyIcon,
} from '@phosphor-icons/react';
import { CadenceLogo } from '../components/CadenceLogo';
import {
  BlossomIcon,
  HeartCheckIcon,
  PearlIcon,
  SparkleMotif,
  SwanIcon,
  TiaraIcon,
} from '../components/CoquetteMotifs';
import { HabitIcon } from '../components/HabitIcon';
import { RankBadge } from '../components/RankBadges';
import { useApp } from '../context/AppContext';
import { ACHIEVEMENTS } from '../data/constants';
import {
  getFourWeekActivityData,
  getHabitConsistencyStats,
  getMemberCode,
  getRankForXp,
} from '../lib/gameEngine';
import { AchievementDef } from '../types/cadence';

interface ProfileScreenProps {
  onOpenSettings: () => void;
}

function getAchievementMeta(id: string, coinReward: number) {
  const Icon =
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
      Icon,
      rarity: 'Gold',
      unlockedMedal:
        'bg-[radial-gradient(circle_at_35%_30%,#fff7e6,#f0cf93_55%,#b88635)] text-[#4e340c] ring-2 ring-[#e7c68e]',
    };
  }
  if (coinReward >= 100) {
    return {
      Icon,
      rarity: 'Silver',
      unlockedMedal:
        'bg-[radial-gradient(circle_at_35%_30%,#ffffff,#d8dce4_55%,#8a92a2)] text-[#242936] ring-2 ring-[#cfd5e2]',
    };
  }
  return {
    Icon,
    rarity: 'Bronze',
    unlockedMedal:
      'bg-[radial-gradient(circle_at_35%_30%,#fff5f8,#f7bed0_55%,#c8426f)] text-white ring-2 ring-[#f4a7c0]',
  };
}

const BARCODE_WEIGHTS = [2, 1, 3, 1, 2, 1, 1, 3, 2, 1, 2, 3, 1, 1, 2, 1, 3, 1, 2, 1, 2, 3, 1, 2, 1];

export function ProfileScreen({ onOpenSettings }: ProfileScreenProps) {
  const {
    authUser,
    profile,
    displayName,
    allLogs,
    habits,
    kanban,
    arena,
    setScreen,
  } = useApp();

  const [selectedBadge, setSelectedBadge] = useState<AchievementDef | null>(null);

  const memberCode = useMemo(
    () => getMemberCode(profile.user_id || authUser?.id || displayName),
    [authUser?.id, displayName, profile.user_id]
  );

  const { current, next, progressPct } = useMemo(
    () => getRankForXp(profile.total_xp),
    [profile.total_xp]
  );

  const { days: fourWeekDays, activeDays } = useMemo(
    () => getFourWeekActivityData(allLogs, habits),
    [allLogs, habits]
  );

  const habitStats = useMemo(
    () => getHabitConsistencyStats(allLogs, habits, 14),
    [allLogs, habits]
  );

  const recentActivity = useMemo(() => {
    const items: { id: string; title: string; meta: string; kind: 'task' | 'project' | 'badge' }[] = [];

    Object.values(allLogs)
      .sort((a, b) => b.log_date.localeCompare(a.log_date))
      .slice(0, 7)
      .forEach((log) => {
        log.top_tasks
          .filter((t) => t.done && t.title.trim())
          .forEach((t) => {
            items.push({
              id: `task_${log.log_date}_${t.id}`,
              title: t.title,
              meta: `Priority task · ${log.log_date}`,
              kind: 'task',
            });
          });
      });

    kanban
      .filter((t) => t.status === 'done')
      .slice(-3)
      .reverse()
      .forEach((t) => {
        items.push({
          id: `kb_${t.id}`,
          title: t.title,
          meta: 'Project milestone done',
          kind: 'project',
        });
      });

    arena.unlocked_achievements.forEach((achId) => {
      const def = ACHIEVEMENTS.find((a) => a.id === achId);
      if (def) {
        items.push({
          id: `badge_${def.id}`,
          title: `Unlocked ${def.name}`,
          meta: `+${def.coinReward} Coins badge`,
          kind: 'badge',
        });
      }
    });

    return items.slice(0, 5);
  }, [allLogs, arena.unlocked_achievements, kanban]);

  const unlockedCount = arena.unlocked_achievements.length;
  const initials = displayName.slice(0, 2).toUpperCase();

  return (
    <div className="mx-auto max-w-2xl space-y-7">
      {/* 1. Larpr-Style Vertical Lanyard Access Card */}
      <section aria-label="Cadence Access Card" className="pt-1">
        <div className="mx-auto flex max-w-[330px] flex-col items-center">
          {/* Lanyard strap + clip */}
          <div className="flex flex-col items-center" aria-hidden="true">
            <div className="h-5 w-4 rounded-t-sm bg-ink/85" />
            <div className="h-2.5 w-8 rounded-md border border-separator bg-muted" />
          </div>

          <div className="-mt-1 w-full overflow-hidden rounded-[22px] border border-separator bg-surface shadow-sm">
            {/* Card punch slot */}
            <div className="flex justify-center pt-3">
              <span className="h-2 w-12 rounded-full border border-separator bg-muted/80" />
            </div>

            <div className="px-5 pb-5 pt-3">
              <div className="flex items-center justify-between border-b border-separator pb-3">
                <div className="flex items-center gap-2">
                  <CadenceLogo className="h-5 w-5" />
                  <span className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-ink">
                    Cadence
                  </span>
                </div>
                <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-subink">
                  Access Card
                </span>
              </div>

              <div className="mt-4 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-[20px] font-bold tracking-tight text-ink">
                    {displayName}
                  </p>
                  <p className="truncate text-[12px] font-medium text-subink">
                    {authUser?.email || 'Local Workspace'}
                  </p>
                </div>
                <RankBadge rankId={current.id} size={28} />
              </div>

              <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-separator pt-3.5 tabular-nums">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-subink">
                    Member ID
                  </p>
                  <p className="mt-0.5 text-[13px] font-bold text-ink">{memberCode}</p>
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-subink">
                    Rank
                  </p>
                  <p className="mt-0.5 text-[13px] font-bold text-ink">{current.name}</p>
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-subink">
                    XP
                  </p>
                  <p className="mt-0.5 text-[14px] font-bold text-ink">
                    <NumberFlow value={profile.total_xp} />
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-subink">
                    Streak
                  </p>
                  <p className="mt-0.5 text-[14px] font-bold text-ink">
                    <NumberFlow value={profile.streak_count} suffix={profile.streak_count === 1 ? ' day' : ' days'} />
                  </p>
                </div>
              </div>
            </div>

            {/* Bottom Dark Barcode Strip */}
            <div className="flex items-center justify-between gap-4 bg-ink px-5 py-3 text-bg">
              <div className="flex h-6 items-stretch gap-[2px]" aria-hidden="true">
                {BARCODE_WEIGHTS.map((w, idx) => (
                  <span
                    key={idx}
                    className="rounded-[0.5px] bg-bg/90"
                    style={{ width: `${w === 1 ? 1.5 : w === 2 ? 2.5 : 4}px` }}
                  />
                ))}
              </div>
              <div className="text-right leading-tight">
                <p className="text-[10px] font-bold tracking-wide opacity-90">cadence.app</p>
                <p className="text-[9px] font-semibold tabular-nums opacity-65">{memberCode}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Identity Row + Settings Button */}
      <section className="space-y-3">
        <div className="flex items-center gap-3.5">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-accent to-accentfill text-[18px] font-bold text-white">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="truncate font-serif text-[26px] font-bold leading-tight text-ink">
              {displayName}
            </h1>
            <p className="truncate text-[13px] font-medium text-subink">
              {authUser?.mode === 'guest' ? 'Guest Mode (Local)' : authUser?.email || 'Local Workspace'} · {next ? `${next.minXp - profile.total_xp} XP to ${next.name}` : 'Max Rank'} ({progressPct}%)
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenSettings}
          className="larpr-cta-outline inline-flex min-h-[40px] items-center gap-2 rounded-full px-4 text-[13px] font-bold"
        >
          <GearIcon className="h-4 w-4 text-subink" />
          <span>Settings</span>
        </button>
      </section>

      {/* 3. Last 4 Weeks 28-Day Activity Grid */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between px-0.5">
          <h2 className="text-[11px] font-extrabold uppercase tracking-[0.1em] text-subink">
            Last 4 Weeks
          </h2>
          <span className="text-[12px] font-semibold tabular-nums text-subink">
            {activeDays} active {activeDays === 1 ? 'day' : 'days'}
          </span>
        </div>

        <div className="neu-card rounded-[20px] p-4">
          <div className="grid grid-cols-7 gap-2">
            {fourWeekDays.map((day) => {
              const cellStyle = day.frozen
                ? 'border-sky-400/50 bg-sky-500/20'
                : day.pct >= 80
                ? 'border-win/50 bg-winfill text-white'
                : day.pct > 0
                ? 'border-accent/40 bg-accent/25'
                : 'border-separator bg-muted/60';

              return (
                <div
                  key={day.dateKey}
                  title={`${day.dayLabel}: ${day.completedCount}/${day.totalCount} done${day.frozen ? ' (Freeze)' : ''}`}
                  aria-label={`${day.dayLabel}: ${day.pct}%`}
                  className={`aspect-square w-full rounded-[8px] border transition-colors ${cellStyle} ${
                    day.isToday ? 'ring-2 ring-ink ring-offset-1 ring-offset-surface' : ''
                  }`}
                />
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Habit Consistency (Segmented Progress Rows) */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between px-0.5">
          <h2 className="text-[11px] font-extrabold uppercase tracking-[0.1em] text-subink">
            Habit Consistency
          </h2>
          <span className="text-[12px] font-semibold text-subink">14d avg</span>
        </div>

        {habitStats.length === 0 ? (
          <div className="neu-card flex items-center justify-between gap-3 rounded-[20px] p-4">
            <p className="text-[13px] font-medium text-subink">
              Create daily habits on Today to track consistency here.
            </p>
            <button
              type="button"
              onClick={() => setScreen('today')}
              className="larpr-cta-outline shrink-0 rounded-full px-3.5 py-1.5 text-[12px] font-bold"
            >
              Go to Today
            </button>
          </div>
        ) : (
          <div className="neu-card divide-y divide-separator overflow-hidden rounded-[20px]">
            {habitStats.map(({ habit, pct }) => {
              const filledSegments = Math.round((pct / 100) * 10);
              return (
                <div
                  key={habit.id}
                  className="flex items-center justify-between gap-3 px-4 py-3.5"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-2.5">
                    <span
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px]"
                      style={{
                        backgroundColor: `${habit.color}1F`,
                        color: habit.color,
                      }}
                    >
                      <HabitIcon icon={habit.icon} className="h-4 w-4" />
                    </span>
                    <span className="truncate text-[14px] font-bold text-ink">
                      {habit.name}
                    </span>
                  </div>

                  <div className="flex shrink-0 items-center gap-3">
                    <div className="flex items-center gap-1" aria-hidden="true">
                      {Array.from({ length: 10 }).map((_, i) => (
                        <span
                          key={i}
                          className="h-2.5 w-2 rounded-[2px] transition-colors"
                          style={{
                            backgroundColor:
                              i < filledSegments ? habit.color : 'rgb(var(--muted-rgb))',
                          }}
                        />
                      ))}
                    </div>
                    <span className="w-9 text-right text-[13px] font-bold tabular-nums text-subink">
                      {pct}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 5. Clickable 2-Column Metallic Badges */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between px-0.5">
          <h2 className="text-[11px] font-extrabold uppercase tracking-[0.1em] text-subink">
            Badges
          </h2>
          <span className="text-[12px] font-semibold tabular-nums text-subink">
            {unlockedCount}/{ACHIEVEMENTS.length}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {ACHIEVEMENTS.map((ach) => {
            const unlocked = arena.unlocked_achievements.includes(ach.id);
            const meta = getAchievementMeta(ach.id, ach.coinReward);
            const BadgeIcon = meta.Icon;

            return (
              <button
                key={ach.id}
                type="button"
                onClick={() => setSelectedBadge(ach)}
                className={`neu-card pressable flex flex-col items-center rounded-[20px] px-4 py-5 text-center transition-colors hover:border-accent/45 ${
                  unlocked ? '' : 'opacity-70'
                }`}
              >
                <div
                  className={`flex h-16 w-16 items-center justify-center rounded-full shadow-sm ${
                    unlocked
                      ? meta.unlockedMedal
                      : 'bg-[radial-gradient(circle_at_35%_30%,#f5f6f8,#cfd4dc_60%,#9aa1ae)] text-[#4e5563]'
                  }`}
                >
                  {unlocked ? (
                    <BadgeIcon className="h-7 w-7" />
                  ) : (
                    <LockIcon className="h-5 w-5" weight="bold" />
                  )}
                </div>
                <p className="mt-3 text-[14px] font-bold leading-snug text-ink">{ach.name}</p>
                <p className="mt-0.5 text-[11px] font-semibold text-subink">
                  {unlocked ? 'Earned' : `+${ach.coinReward} Coins`}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* 6. Recent Activity */}
      <section className="space-y-2.5">
        <h2 className="px-0.5 text-[11px] font-extrabold uppercase tracking-[0.1em] text-subink">
          Recent Activity
        </h2>

        <div className="neu-card divide-y divide-separator overflow-hidden rounded-[20px]">
          {recentActivity.length === 0 ? (
            <p className="px-4 py-6 text-center text-[13px] font-medium text-subink">
              Completed tasks, habits, and badges appear here.
            </p>
          ) : (
            recentActivity.map((item) => (
              <div key={item.id} className="flex items-center gap-3 px-4 py-3.5">
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                    item.kind === 'badge'
                      ? 'bg-accent/15 text-accent'
                      : 'bg-win/15 text-win'
                  }`}
                >
                  {item.kind === 'badge' ? (
                    <TrophyIcon className="h-4 w-4" weight="fill" />
                  ) : (
                    <CheckCircleIcon className="h-4 w-4" weight="fill" />
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14px] font-bold text-ink">{item.title}</p>
                  <p className="text-[12px] font-medium text-subink">{item.meta}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Badge Detail Modal */}
      <AnimatePresence>
        {selectedBadge && (() => {
          const unlocked = arena.unlocked_achievements.includes(selectedBadge.id);
          const meta = getAchievementMeta(selectedBadge.id, selectedBadge.coinReward);
          const BadgeIcon = meta.Icon;

          return (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center p-4"
              role="dialog"
              aria-modal="true"
              aria-labelledby="badge-modal-title"
            >
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setSelectedBadge(null)}
                className="fixed inset-0 bg-black/45 backdrop-blur-sm"
              />

              <motion.div
                initial={{ opacity: 0, scale: 0.94, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: 6 }}
                transition={{ type: 'spring', bounce: 0.14, duration: 0.25 }}
                className="liquid-glass-modal relative z-10 w-full max-w-sm rounded-[26px] p-6 text-center"
              >
                <div
                  className={`mx-auto flex h-24 w-24 items-center justify-center rounded-full shadow-md ${
                    unlocked
                      ? meta.unlockedMedal
                      : 'bg-[radial-gradient(circle_at_35%_30%,#f5f6f8,#cfd4dc_60%,#9aa1ae)] text-[#4e5563]'
                  }`}
                >
                  {unlocked ? (
                    <BadgeIcon className="h-10 w-10" />
                  ) : (
                    <LockIcon className="h-8 w-8" weight="bold" />
                  )}
                </div>

                <h3
                  id="badge-modal-title"
                  className="mt-4 text-[22px] font-bold tracking-tight text-ink"
                >
                  {selectedBadge.name}
                </h3>
                <p className="mt-1.5 text-[14px] font-medium text-subink">
                  {selectedBadge.description}
                </p>

                <div className="mt-3.5 flex items-center justify-center gap-2">
                  <span
                    className={`rounded-full px-3 py-1 text-[12px] font-bold ${
                      unlocked
                        ? 'bg-win/15 text-win'
                        : 'border border-separator bg-muted text-subink'
                    }`}
                  >
                    {unlocked ? 'Earned' : 'Locked'}
                  </span>
                  <span className="rounded-full border border-separator bg-muted/60 px-3 py-1 text-[12px] font-bold tabular-nums text-ink">
                    +{selectedBadge.coinReward} Coins
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedBadge(null)}
                  className="larpr-cta mt-6 min-h-[46px] w-full rounded-full text-[14px] font-bold"
                >
                  Done
                </button>
              </motion.div>
            </div>
          );
        })()}
      </AnimatePresence>
    </div>
  );
}
