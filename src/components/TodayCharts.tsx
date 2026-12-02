import { motion } from 'framer-motion';
import { SnowflakeIcon, TrendUpIcon } from '@phosphor-icons/react';
import { DayActivityPoint } from '../lib/gameEngine';

interface TodayChartsProps {
  weeklyData: DayActivityPoint[];
  streakCount: number;
}

export function TodayCharts({ weeklyData, streakCount }: TodayChartsProps) {
  const totalCompletedWeek = weeklyData.reduce((sum, d) => sum + d.completedCount, 0);
  const avgPct =
    weeklyData.length === 0
      ? 0
      : Math.round(weeklyData.reduce((sum, d) => sum + d.pct, 0) / weeklyData.length);

  return (
    <section aria-label="Weekly progress charts" className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-5">
      {/* Elevate-Style 7-Day Activity Bar Chart */}
      <div className="neu-card rounded-[22px] p-4 sm:col-span-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-1.5 text-[14px] font-bold text-ink">
              <TrendUpIcon className="h-4 w-4 text-accent" weight="bold" />
              <span>7-Day Activity</span>
            </h2>
            <p className="text-[12px] text-subink">
              {totalCompletedWeek} completed items this week
            </p>
          </div>
          <span className="neu-inset rounded-full px-2.5 py-1 text-[12px] font-bold tabular-nums text-ink">
            {avgPct}% avg
          </span>
        </div>

        <div className="mt-4 flex h-[96px] items-end justify-between gap-2 px-1">
          {weeklyData.map((day, idx) => {
            const barHeight = Math.max(10, Math.round((day.pct / 100) * 68));
            return (
              <div key={day.dateKey} className="flex flex-1 flex-col items-center gap-1.5">
                <span className="text-[10px] font-bold tabular-nums text-subink">
                  {day.completedCount > 0 ? day.completedCount : ''}
                </span>
                <div className="neu-inset relative flex h-[68px] w-full max-w-[26px] items-end overflow-hidden rounded-full p-[2px]">
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: day.pct === 0 ? 6 : barHeight }}
                    transition={{ duration: 0.45, delay: idx * 0.04, ease: [0.23, 1, 0.32, 1] }}
                    className={`w-full rounded-full ${
                      day.isToday
                        ? 'bg-gradient-to-t from-accentfill to-accent'
                        : day.pct >= 75
                        ? 'bg-win'
                        : day.pct > 0
                        ? 'bg-accent/65'
                        : 'bg-subink/20'
                    }`}
                  />
                </div>
                <span
                  className={`text-[11px] font-bold ${
                    day.isToday ? 'text-accent' : 'text-subink'
                  }`}
                >
                  {day.dayLabel}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Weekly Streak Consistency Strip */}
      <div className="neu-card flex flex-col justify-between rounded-[22px] p-4 sm:col-span-2">
        <div>
          <h2 className="text-[14px] font-bold text-ink">Consistency</h2>
          <p className="text-[12px] text-subink">
            {streakCount > 0
              ? `${streakCount}-day active streak`
              : 'Complete 1 item to start a streak'}
          </p>
        </div>

        <div className="my-3 grid grid-cols-7 gap-1.5">
          {weeklyData.map((day) => {
            const active = day.completedCount > 0;
            return (
              <div key={day.dateKey} className="flex flex-col items-center gap-1.5">
                <div
                  title={`${day.dayLabel}: ${day.completedCount} done`}
                  className={`flex h-8 w-8 items-center justify-center rounded-full text-[11px] font-bold transition-colors ${
                    day.frozen
                      ? 'bg-sky-500/20 text-sky-600 ring-1 ring-sky-500/40 dark:text-sky-300'
                      : active
                      ? 'bg-winfill text-white shadow-sm'
                      : day.isToday
                      ? 'neu-inset text-accent ring-2 ring-accent/50'
                      : 'neu-inset text-subink/60'
                  }`}
                >
                  {day.frozen ? (
                    <SnowflakeIcon className="h-3.5 w-3.5" weight="bold" />
                  ) : (
                    day.shortLabel
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <p className="text-[11px] font-medium text-subink">
          Green = active day · Blue = streak freeze
        </p>
      </div>
    </section>
  );
}
