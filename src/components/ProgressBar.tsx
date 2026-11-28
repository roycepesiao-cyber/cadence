import { motion } from 'framer-motion';
import NumberFlow from '@number-flow/react';

interface ProgressBarProps {
  value: number;
  max?: number;
  tone?: 'win' | 'accent';
  heightClass?: string;
}

export function ProgressBar({
  value,
  max = 100,
  tone = 'win',
  heightClass = 'h-1.5',
}: ProgressBarProps) {
  const pct = max <= 0 ? 0 : Math.min(100, Math.max(0, Math.round((value / max) * 100)));
  const fillClass = tone === 'accent' ? 'bg-accent' : 'bg-win';

  return (
    <div
      role="progressbar"
      aria-valuenow={pct}
      aria-valuemin={0}
      aria-valuemax={100}
      className={`${heightClass} w-full overflow-hidden rounded-full bg-muted`}
    >
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${pct}%` }}
        transition={{ type: 'spring', bounce: 0, duration: 0.45 }}
        className={`h-full rounded-full ${fillClass}`}
      />
    </div>
  );
}

interface ProgressRingProps {
  pct: number;
  size?: number;
  stroke?: number;
  label: string;
  sublabel?: string;
  tone?: 'win' | 'accent';
  /** When set, the center label renders as an animated number instead of `label`. */
  value?: number;
  suffix?: string;
}

export function ProgressRing({
  pct,
  size = 76,
  stroke = 6,
  label,
  sublabel,
  tone = 'win',
  value,
  suffix,
}: ProgressRingProps) {
  const clamped = Math.min(100, Math.max(0, pct));
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={sublabel ? `${label} ${sublabel}` : label}
      className="relative inline-flex shrink-0 items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--muted)"
          strokeWidth={stroke}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={tone === 'accent' ? 'var(--accent)' : 'var(--win)'}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ type: 'spring', bounce: 0, duration: 0.45 }}
        />
      </svg>
      <div className="absolute flex flex-col items-center leading-none">
        <span className="font-sans text-[16px] font-bold tabular-nums text-ink">
          {value !== undefined ? <NumberFlow value={value} suffix={suffix} /> : label}
        </span>
        {sublabel && (
          <span className="mt-1 text-[11px] font-medium text-subink">
            {sublabel}
          </span>
        )}
      </div>
    </div>
  );
}
