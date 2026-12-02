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
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/20 pt-3.5 text-white">
      <div className="flex items-center gap-2.5">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-white/15">
          <Timer className="h-4 w-4" />
        </span>
        <div>
          <p className="text-[13px] font-semibold leading-snug text-white/85">
            Focus timer · +20 XP
          </p>
          <p className="text-[20px] font-bold leading-tight tabular-nums text-white">
            {formatTimerClock(focusTimer.remainingSec)}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div
          role="group"
          aria-label="Focus duration"
          className="inline-flex items-center gap-1 rounded-full bg-black/15 p-1"
        >
          {PRESETS.map((mins) => {
            const active = focusTimer.presetMinutes === mins;
            return (
              <button
                key={mins}
                type="button"
                disabled={focusTimer.running}
                onClick={() => selectFocusPreset(mins)}
                className={`min-h-[32px] rounded-full px-3 text-[13px] font-bold tabular-nums transition-colors disabled:opacity-60 ${
                  active ? 'bg-white text-[#2C161E]' : 'text-white/90 hover:bg-white/15'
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
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-white px-4 text-[13px] font-bold text-[#2C161E] transition-transform active:scale-95"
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
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/25"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
}
