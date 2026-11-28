import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeftIcon, ArrowRightIcon, CheckCircleIcon, SparkleIcon } from '@phosphor-icons/react';
import { X } from 'lucide-react';
import { KanbanTask, Project, TopTask } from '../types/cadence';

interface DailyCheckInModalProps {
  open: boolean;
  displayName: string;
  initialTasks: TopTask[];
  projectTasks: KanbanTask[];
  projects: Project[];
  onSave: (tasks: TopTask[]) => void;
  onSkip: () => void;
}

const STEP_META = [
  { taskIdx: 0, prompt: 'What is your #1 priority today?', placeholder: 'e.g. Finalize IBT pitch outline' },
  { taskIdx: 1, prompt: 'What is your #2 priority today?', placeholder: 'e.g. Build GHL follow-up trigger' },
  { taskIdx: 2, prompt: 'What is your #3 priority today?', placeholder: 'e.g. Review weekly sprint checklist' },
];

export function DailyCheckInModal({
  open,
  displayName,
  initialTasks,
  projectTasks,
  projects,
  onSave,
  onSkip,
}: DailyCheckInModalProps) {
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const [draft, setDraft] = useState<TopTask[]>(() => initialTasks.map((t) => ({ ...t })));

  useEffect(() => {
    if (open) {
      setDraft(initialTasks.map((t) => ({ ...t })));
      setStep(0);
      setDirection(1);
    }
  }, [open, initialTasks]);

  const isReview = step === STEP_META.length;
  const meta = STEP_META[step];

  const availableSuggestions = projectTasks
    .filter((t) => t.status !== 'done')
    .filter((t) => !draft.some((d) => d.title.trim().toLowerCase() === t.title.trim().toLowerCase()))
    .slice(0, 4);

  const updateField = (idx: number, field: 'title' | 'firstStep', value: string) => {
    setDraft((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, [field]: value } : item))
    );
  };

  const handleNext = () => {
    if (step < STEP_META.length) {
      setDirection(1);
      setStep((s) => s + 1);
    }
  };

  const handleBack = () => {
    if (step > 0) {
      setDirection(-1);
      setStep((s) => s - 1);
    }
  };

  const handleLockIn = () => {
    onSave(draft);
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="checkin-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onSkip}
            className="fixed inset-0 bg-black/45 backdrop-blur-md"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ type: 'spring', bounce: 0.15, duration: 0.35 }}
            className="liquid-glass-modal relative z-10 w-full max-w-lg overflow-hidden rounded-[28px] p-6 sm:p-7"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-accent/15 px-3 py-1 text-[12px] font-bold text-accent">
                  <SparkleIcon className="h-3.5 w-3.5" weight="fill" />
                  Daily Check-In · {displayName}
                </span>
                <h2
                  id="checkin-modal-title"
                  className="mt-2 font-serif text-[26px] font-semibold italic leading-tight text-ink"
                >
                  {isReview ? 'Ready to lock in today?' : 'Set Your Top 3 Priorities'}
                </h2>
              </div>

              <button
                type="button"
                onClick={onSkip}
                aria-label="Skip check-in for now"
                className="neu-btn flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-subink hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Progress Bars */}
            <div className="mt-4 grid grid-cols-4 gap-2" aria-hidden="true">
              {[0, 1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className={`h-1.5 rounded-full transition-colors duration-200 ${
                    idx < step ? 'bg-win' : idx === step ? 'bg-accent' : 'bg-muted'
                  }`}
                />
              ))}
            </div>

            {/* Body */}
            <div className="mt-5">
              <AnimatePresence mode="wait" custom={direction}>
                {!isReview && meta ? (
                  <motion.div
                    key={`modal-step-${step}`}
                    custom={direction}
                    initial={{ opacity: 0, x: direction > 0 ? 18 : -18 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: direction > 0 ? -18 : 18 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-4"
                  >
                    <div>
                      <label
                        htmlFor="checkin-priority-title"
                        className="block text-[15px] font-bold text-ink"
                      >
                        {meta.prompt}
                      </label>
                      <input
                        id="checkin-priority-title"
                        type="text"
                        autoFocus
                        value={draft[meta.taskIdx].title}
                        onChange={(e) => updateField(meta.taskIdx, 'title', e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleNext();
                          }
                        }}
                        placeholder={meta.placeholder}
                        className="neu-inset mt-2 min-h-[48px] w-full rounded-[14px] px-4 py-3 text-[15px] font-semibold text-ink outline-none focus:ring-2 focus:ring-accent"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="checkin-first-step"
                        className="block text-[13px] font-semibold text-subink"
                      >
                        First Step (optional, keeps starting easy)
                      </label>
                      <input
                        id="checkin-first-step"
                        type="text"
                        value={draft[meta.taskIdx].firstStep}
                        onChange={(e) => updateField(meta.taskIdx, 'firstStep', e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleNext();
                          }
                        }}
                        placeholder="e.g. Open the doc and write 3 bullet headers"
                        className="neu-inset mt-1.5 min-h-[44px] w-full rounded-[14px] px-4 py-2.5 text-[14px] text-ink outline-none focus:ring-2 focus:ring-accent"
                      />
                    </div>

                    {availableSuggestions.length > 0 && (
                      <div className="pt-1">
                        <p className="mb-1.5 text-[12px] font-semibold text-subink">
                          Quick-pick from Projects:
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {availableSuggestions.map((item) => {
                            const proj = projects.find((p) => p.id === item.project_key);
                            return (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => updateField(meta.taskIdx, 'title', item.title)}
                                className="neu-btn inline-flex max-w-full items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-semibold text-ink"
                              >
                                <span
                                  className="h-2 w-2 shrink-0 rounded-full"
                                  style={{ backgroundColor: proj?.color ?? '#E0628A' }}
                                />
                                <span className="truncate">{item.title}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </motion.div>
                ) : (
                  <motion.div
                    key="modal-review"
                    custom={direction}
                    initial={{ opacity: 0, x: direction > 0 ? 18 : -18 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: direction > 0 ? -18 : 18 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-2.5"
                  >
                    {draft.map((task, idx) => (
                      <div
                        key={task.id}
                        className="neu-card flex items-start gap-3 rounded-[16px] p-3.5"
                      >
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent/15 text-[12px] font-bold text-accent">
                          {idx + 1}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-[15px] font-bold text-ink">
                            {task.title.trim() || 'No task set'}
                          </p>
                          {task.firstStep.trim() && (
                            <p className="mt-0.5 text-[12px] text-subink">
                              First Step: {task.firstStep.trim()}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Footer */}
            <div className="mt-6 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                {step > 0 ? (
                  <button
                    type="button"
                    onClick={handleBack}
                    className="neu-btn inline-flex min-h-[44px] items-center gap-1.5 rounded-[14px] px-4 py-2 text-[14px] font-bold text-ink"
                  >
                    <ArrowLeftIcon className="h-4 w-4" />
                    Back
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onSkip}
                    className="min-h-[44px] rounded-[14px] px-3 py-2 text-[13px] font-semibold text-subink hover:text-ink"
                  >
                    Skip for now
                  </button>
                )}
              </div>

              {!isReview ? (
                <button
                  type="button"
                  onClick={handleNext}
                  className="coquette-btn inline-flex min-h-[44px] items-center gap-1.5 rounded-[14px] px-5 py-2 text-[14px] font-bold"
                >
                  {step === STEP_META.length - 1 ? 'Review' : 'Next'}
                  <ArrowRightIcon className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleLockIn}
                  className="pressable inline-flex min-h-[44px] items-center gap-2 rounded-[14px] bg-winfill px-5 py-2 text-[14px] font-bold text-white shadow-md hover:opacity-95"
                >
                  <CheckCircleIcon className="h-4 w-4" weight="bold" />
                  Lock In Today
                </button>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
