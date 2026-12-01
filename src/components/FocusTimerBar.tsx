import { Pause, Play, RotateCcw, Timer } from 'lucide-react';
import { useApp } from '../context/AppContext';

const PRESETS: (15 | 25 | 50)[] = [15, 25, 50];

export function formatTimerClock(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function FocusTimerBar() {
  const {
    focusTimer,
    selectFocusPreset,
    startFocusTimer,
    pauseFocusTimer,
    resetFocusTimer,
  } = useApp();

  const isStarted = focusTimer.remainingSec < focusTimer.durationSec || focusTimer.running;

  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-[16px] border border-white/20 bg-white/12 px-3.5 py-2.5 text-white">
      <div className="flex items-center gap-2.5">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-white/15">
          <Timer className="h-4 w-4" />
        </span>
        <div>
          <p className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-white/75">
            Focus Timer (+20 XP)
          </p>
          <p className="text-[19px] font-bold leading-tight tabular-nums text-white">
            {formatTimerClock(focusTimer.remainingSec)}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <div className="flex items-center gap-1 rounded-full bg-black/15 p-0.5">
          {PRESETS.map((mins) => {
            const active = focusTimer.presetMinutes === mins;
            return (
              <button
                key={mins}
                type="button"
                disabled={focusTimer.running}
                onClick={() => selectFocusPreset(mins)}
                className={`rounded-full px-2.5 py-1 text-[11px] font-bold tabular-nums transition-colors disabled:opacity-60 ${
                  active ? 'bg-white text-[#2C161E]' : 'text-white/85 hover:bg-white/15'
                }`}
              >
                {mins}m
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={focusTimer.running ? pauseFocusTimer : startFocusTimer}
          aria-label={focusTimer.running ? 'Pause focus timer' : 'Start focus timer'}
          className="inline-flex min-h-[32px] items-center gap-1 rounded-full bg-white px-3 text-[12px] font-bold text-[#2C161E] transition-transform active:scale-95"
        >
          {focusTimer.running ? (
            <>
              <Pause className="h-3.5 w-3.5" />
              <span>Pause</span>
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5" />
              <span>{isStarted ? 'Resume' : 'Start'}</span>
            </>
          )}
        </button>

        {isStarted && (
          <button
            type="button"
            onClick={resetFocusTimer}
            aria-label="Reset focus timer"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
