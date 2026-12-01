import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { TrashIcon } from '@phosphor-icons/react';
import { X } from 'lucide-react';
import { HABIT_COLORS, HABIT_ICONS } from '../data/constants';
import { addDaysToKey, computeEndDateFromDuration } from '../lib/habitEngine';
import { getTodayKey } from '../lib/storage';
import {
  HabitDef,
  HabitDurationType,
  HabitFrequencyType,
  HabitGoalType,
  HabitIconId,
} from '../types/cadence';
import { HabitIcon } from './HabitIcon';

interface HabitModalProps {
  open: boolean;
  habit: HabitDef | null;
  onClose: () => void;
  onSave: (data: Omit<HabitDef, 'id' | 'created_at' | 'updated_at'>) => void;
  onDelete?: () => void;
}

const WEEK_DAYS = [
  { dow: 0, label: 'S' },
  { dow: 1, label: 'M' },
  { dow: 2, label: 'T' },
  { dow: 3, label: 'W' },
  { dow: 4, label: 'T' },
  { dow: 5, label: 'F' },
  { dow: 6, label: 'S' },
];

const DURATIONS: { id: HabitDurationType; label: string }[] = [
  { id: 'forever', label: 'Forever' },
  { id: '7d', label: '7 Days' },
  { id: '21d', label: '21 Days' },
  { id: '30d', label: '30 Days' },
  { id: '90d', label: '90 Days' },
  { id: 'custom', label: 'Custom' },
];

export function HabitModal({ open, habit, onClose, onSave, onDelete }: HabitModalProps) {
  const [name, setName] = useState('');
  const [icon, setIcon] = useState<HabitIconId>('sparkles');
  const [color, setColor] = useState(HABIT_COLORS[0].hex);
  const [frequencyType, setFrequencyType] = useState<HabitFrequencyType>('days_of_week');
  const [daysOfWeek, setDaysOfWeek] = useState<number[]>([0, 1, 2, 3, 4, 5, 6]);
  const [intervalDaysStr, setIntervalDaysStr] = useState('2');
  const [weeklyTargetStr, setWeeklyTargetStr] = useState('3');
  const [goalType, setGoalType] = useState<HabitGoalType>('check');
  const [targetValueStr, setTargetValueStr] = useState('8');
  const [unit, setUnit] = useState('glasses');
  const [durationType, setDurationType] = useState<HabitDurationType>('forever');
  const [endDate, setEndDate] = useState('');

  useEffect(() => {
    if (open) {
      setName(habit?.name ?? '');
      setIcon(habit?.icon ?? 'sparkles');
      setColor(habit?.color ?? HABIT_COLORS[0].hex);
      setFrequencyType(habit?.frequencyType ?? 'days_of_week');
      setDaysOfWeek(habit?.daysOfWeek?.length ? habit.daysOfWeek : [0, 1, 2, 3, 4, 5, 6]);
      setIntervalDaysStr(String(habit?.intervalDays ?? 2));
      setWeeklyTargetStr(String(habit?.weeklyTarget ?? 3));
      setGoalType(habit?.goalType ?? 'check');
      setTargetValueStr(String(habit?.targetValue ?? 8));
      setUnit(habit?.unit ?? 'glasses');
      setDurationType(habit?.durationType ?? 'forever');
      setEndDate(habit?.endDate ?? '');
    }
  }, [open, habit]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const toggleDay = (dow: number) => {
    setDaysOfWeek((prev) => {
      if (prev.includes(dow)) {
        if (prev.length === 1) return prev;
        return prev.filter((d) => d !== dow);
      }
      return [...prev, dow];
    });
  };

  const handleSelectDuration = (nextDuration: HabitDurationType) => {
    setDurationType(nextDuration);
    if (nextDuration === 'custom' && !endDate) {
      setEndDate(addDaysToKey(habit?.startDate ?? getTodayKey(), 14));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const startDate = habit?.startDate ?? getTodayKey();
    const fallbackCustomEnd = addDaysToKey(startDate, 14);
    const resolvedEndDate = computeEndDateFromDuration(
      startDate,
      durationType,
      durationType === 'custom' ? endDate || fallbackCustomEnd : null
    );
    const parsedInterval = Math.max(1, Math.min(90, Number(intervalDaysStr) || 1));
    const parsedWeekly = Math.min(7, Math.max(1, Number(weeklyTargetStr) || 1));
    const parsedTarget = Math.max(1, Math.min(9999, Number(targetValueStr) || 1));

    onSave({
      name: name.trim(),
      icon,
      color,
      frequencyType,
      daysOfWeek: daysOfWeek.length > 0 ? daysOfWeek : [0, 1, 2, 3, 4, 5, 6],
      intervalDays: parsedInterval,
      weeklyTarget: parsedWeekly,
      goalType,
      targetValue: goalType === 'number' ? parsedTarget : 1,
      unit: goalType === 'number' ? unit.trim() || 'times' : '',
      durationType,
      endDate: resolvedEndDate,
      startDate,
    });
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="habit-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/45 backdrop-blur-md"
          />

          <motion.form
            onSubmit={handleSubmit}
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ type: 'spring', bounce: 0.12, duration: 0.28 }}
            className="liquid-glass-modal relative z-10 flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-[28px]"
          >
            <div className="flex items-center justify-between border-b border-separator px-6 py-4">
              <h2 id="habit-modal-title" className="font-serif text-[22px] font-bold text-ink">
                {habit ? 'Edit Habit' : 'New Habit'}
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close habit dialog"
                className="neu-btn flex h-9 w-9 items-center justify-center rounded-full text-subink hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
              {/* Name */}
              <div>
                <label htmlFor="habit-name" className="block text-[12px] font-bold uppercase tracking-wider text-subink">
                  Habit Name
                </label>
                <input
                  id="habit-name"
                  type="text"
                  autoFocus
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Drink Water, Read 20 Pages, Stretch"
                  className="neu-inset mt-1.5 min-h-[46px] w-full rounded-[14px] px-3.5 py-2.5 text-[15px] font-bold text-ink outline-none focus:ring-2 focus:ring-accent"
                />
              </div>

              {/* Icon & Color Picker */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[12px] font-bold uppercase tracking-wider text-subink">
                    Icon &amp; Color
                  </span>
                  <div className="flex items-center gap-2">
                    {HABIT_COLORS.map((c) => (
                      <button
                        key={c.hex}
                        type="button"
                        aria-label={c.name}
                        onClick={() => setColor(c.hex)}
                        className={`h-6 w-6 rounded-full transition-transform ${
                          color === c.hex ? 'scale-110 ring-2 ring-ink ring-offset-2 ring-offset-surface' : ''
                        }`}
                        style={{ backgroundColor: c.hex }}
                      />
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-8 gap-2">
                  {HABIT_ICONS.map((item) => {
                    const active = icon === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        title={item.label}
                        aria-label={item.label}
                        onClick={() => setIcon(item.id)}
                        className={`flex h-10 items-center justify-center rounded-[12px] transition-all ${
                          active
                            ? 'text-white shadow-sm ring-2 ring-offset-1 ring-offset-surface'
                            : 'neu-btn text-subink hover:text-ink'
                        }`}
                        style={active ? { backgroundColor: color, borderColor: color } : undefined}
                      >
                        <HabitIcon icon={item.id} className="h-4 w-4" />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Frequency */}
              <div className="neu-card space-y-3 rounded-[18px] p-4">
                <span className="block text-[12px] font-bold uppercase tracking-wider text-subink">
                  Frequency
                </span>

                <div className="neu-inset grid grid-cols-3 gap-1 rounded-[12px] p-1">
                  {[
                    { id: 'days_of_week' as const, label: 'Days' },
                    { id: 'interval' as const, label: 'Interval' },
                    { id: 'weekly_target' as const, label: 'Weekly' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setFrequencyType(opt.id)}
                      className={`rounded-[9px] py-1.5 text-[12px] font-bold transition-all ${
                        frequencyType === opt.id ? 'neu-card text-ink' : 'text-subink'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                {frequencyType === 'days_of_week' && (
                  <div className="grid grid-cols-7 gap-1.5 pt-1">
                    {WEEK_DAYS.map((d) => {
                      const active = daysOfWeek.includes(d.dow);
                      return (
                        <button
                          key={d.dow}
                          type="button"
                          onClick={() => toggleDay(d.dow)}
                          className={`h-9 rounded-full text-[12px] font-bold transition-all ${
                            active ? 'text-white shadow-sm' : 'neu-inset text-subink'
                          }`}
                          style={active ? { backgroundColor: color } : undefined}
                        >
                          {d.label}
                        </button>
                      );
                    })}
                  </div>
                )}

                {frequencyType === 'interval' && (
                  <div className="flex items-center gap-2 pt-1 text-[14px] font-semibold text-ink">
                    <span>Every</span>
                    <input
                      type="number"
                      min={1}
                      max={90}
                      value={intervalDaysStr}
                      onChange={(e) => setIntervalDaysStr(e.target.value)}
                      onBlur={() =>
                        setIntervalDaysStr((prev) =>
                          String(Math.max(1, Math.min(90, Number(prev) || 1)))
                        )
                      }
                      aria-label="Interval days"
                      className="neu-inset h-10 w-20 rounded-[10px] px-3 text-center font-bold tabular-nums outline-none"
                    />
                    <span>days</span>
                  </div>
                )}

                {frequencyType === 'weekly_target' && (
                  <div className="flex items-center gap-2 pt-1 text-[14px] font-semibold text-ink">
                    <input
                      type="number"
                      min={1}
                      max={7}
                      value={weeklyTargetStr}
                      onChange={(e) => setWeeklyTargetStr(e.target.value)}
                      onBlur={() =>
                        setWeeklyTargetStr((prev) =>
                          String(Math.min(7, Math.max(1, Number(prev) || 1)))
                        )
                      }
                      aria-label="Weekly target days"
                      className="neu-inset h-10 w-20 rounded-[10px] px-3 text-center font-bold tabular-nums outline-none"
                    />
                    <span>days per week</span>
                  </div>
                )}
              </div>

              {/* Goal Type */}
              <div className="neu-card space-y-3 rounded-[18px] p-4">
                <span className="block text-[12px] font-bold uppercase tracking-wider text-subink">
                  Daily Goal
                </span>

                <div className="neu-inset grid grid-cols-2 gap-1 rounded-[12px] p-1">
                  <button
                    type="button"
                    onClick={() => setGoalType('check')}
                    className={`rounded-[9px] py-2 text-[12px] font-bold transition-all ${
                      goalType === 'check' ? 'neu-card text-ink' : 'text-subink'
                    }`}
                  >
                    One-off Check-in
                  </button>
                  <button
                    type="button"
                    onClick={() => setGoalType('number')}
                    className={`rounded-[9px] py-2 text-[12px] font-bold transition-all ${
                      goalType === 'number' ? 'neu-card text-ink' : 'text-subink'
                    }`}
                  >
                    Numerical Target
                  </button>
                </div>

                {goalType === 'number' && (
                  <div className="flex items-center gap-2 pt-1">
                    <input
                      type="number"
                      min={1}
                      max={9999}
                      value={targetValueStr}
                      onChange={(e) => setTargetValueStr(e.target.value)}
                      onBlur={() =>
                        setTargetValueStr((prev) =>
                          String(Math.max(1, Math.min(9999, Number(prev) || 1)))
                        )
                      }
                      aria-label="Daily target amount"
                      className="neu-inset h-10 w-24 rounded-[10px] px-3 text-center text-[14px] font-bold tabular-nums text-ink outline-none"
                    />
                    <input
                      type="text"
                      value={unit}
                      onChange={(e) => setUnit(e.target.value)}
                      placeholder="unit (e.g. pages, mins)"
                      aria-label="Goal unit"
                      className="neu-inset h-10 flex-1 rounded-[10px] px-3 text-[14px] font-semibold text-ink outline-none"
                    />
                  </div>
                )}
              </div>

              {/* Duration */}
              <div className="neu-card space-y-3 rounded-[18px] p-4">
                <span className="block text-[12px] font-bold uppercase tracking-wider text-subink">
                  Goal Duration
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {DURATIONS.map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => handleSelectDuration(d.id)}
                      className={`rounded-full px-3 py-1.5 text-[12px] font-bold transition-all ${
                        durationType === d.id
                          ? 'coquette-btn'
                          : 'neu-btn text-subink hover:text-ink'
                      }`}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
                {durationType === 'custom' && (
                  <input
                    type="date"
                    required
                    value={endDate}
                    min={habit?.startDate ?? getTodayKey()}
                    onChange={(e) => setEndDate(e.target.value)}
                    aria-label="Custom end date"
                    className="neu-inset min-h-[40px] w-full rounded-[10px] px-3 text-[13px] font-semibold text-ink outline-none"
                  />
                )}
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-separator px-6 py-4">
              {habit && onDelete ? (
                <button
                  type="button"
                  onClick={() => {
                    onDelete();
                    onClose();
                  }}
                  className="neu-btn inline-flex min-h-[42px] items-center gap-1.5 rounded-[12px] px-3.5 py-2 text-[13px] font-bold text-danger"
                >
                  <TrashIcon className="h-4 w-4" />
                  Delete
                </button>
              ) : (
                <span />
              )}

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="neu-btn min-h-[42px] rounded-[12px] px-4 py-2 text-[13px] font-bold text-subink"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="coquette-btn min-h-[42px] rounded-[12px] px-5 py-2 text-[13px] font-bold"
                >
                  {habit ? 'Save Habit' : 'Create Habit'}
                </button>
              </div>
            </div>
          </motion.form>
        </div>
      )}
    </AnimatePresence>
  );
}
