import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckIcon, PlusIcon, TrashIcon } from '@phosphor-icons/react';
import { Calendar, Flag, ListChecks, Tag, X } from 'lucide-react';
import { TASK_LABELS } from '../data/constants';
import { KanbanStatus, KanbanTask, Subtask, TaskPriority } from '../types/cadence';

interface TaskDetailModalProps {
  task: KanbanTask | null;
  onClose: () => void;
  onUpdate: (taskId: string, patch: Partial<KanbanTask>) => void;
  onDelete: (taskId: string) => void;
}

const PRIORITIES: { id: TaskPriority; label: string; badgeClass: string }[] = [
  { id: 'low', label: 'Low', badgeClass: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' },
  { id: 'medium', label: 'Medium', badgeClass: 'bg-amber-500/15 text-amber-700 dark:text-amber-300' },
  { id: 'high', label: 'High', badgeClass: 'bg-rose-500/15 text-rose-700 dark:text-rose-300' },
];

const STATUSES: { id: KanbanStatus; label: string }[] = [
  { id: 'todo', label: 'To Do' },
  { id: 'doing', label: 'In Progress' },
  { id: 'done', label: 'Done' },
];

export function TaskDetailModal({ task, onClose, onUpdate, onDelete }: TaskDetailModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [status, setStatus] = useState<KanbanStatus>('todo');
  const [dueDate, setDueDate] = useState('');
  const [labels, setLabels] = useState<string[]>([]);
  const [subtasks, setSubtasks] = useState<Subtask[]>([]);
  const [newSubtask, setNewSubtask] = useState('');

  useEffect(() => {
    if (task) {
      setTitle(task.title);
      setDescription(task.description ?? '');
      setPriority(task.priority ?? 'medium');
      setStatus(task.status);
      setDueDate(task.due_date ?? '');
      setLabels(task.labels ?? []);
      setSubtasks(task.subtasks ?? []);
      setNewSubtask('');
    }
  }, [task]);

  if (!task) return null;

  const doneCount = subtasks.filter((s) => s.done).length;

  const toggleLabel = (label: string) => {
    setLabels((prev) =>
      prev.includes(label) ? prev.filter((l) => l !== label) : [...prev, label]
    );
  };

  const handleAddSubtask = () => {
    const clean = newSubtask.trim();
    if (!clean) return;
    setSubtasks((prev) => [
      ...prev,
      { id: `sub_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`, title: clean, done: false },
    ]);
    setNewSubtask('');
  };

  const handleToggleSubtask = (subId: string) => {
    setSubtasks((prev) => prev.map((s) => (s.id === subId ? { ...s, done: !s.done } : s)));
  };

  const handleDeleteSubtask = (subId: string) => {
    setSubtasks((prev) => prev.filter((s) => s.id !== subId));
  };

  const handleSave = () => {
    if (!title.trim()) return;
    onUpdate(task.id, {
      title: title.trim(),
      description: description.trim(),
      priority,
      status,
      due_date: dueDate || null,
      labels,
      subtasks,
    });
    onClose();
  };

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-detail-title"
      >
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/45 backdrop-blur-md"
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 8 }}
          transition={{ type: 'spring', bounce: 0.12, duration: 0.28 }}
          className="liquid-glass-modal relative z-10 flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-[26px]"
        >
          <div className="flex items-center justify-between border-b border-separator px-6 py-4">
            <h2 id="task-detail-title" className="text-[16px] font-bold text-ink">
              Edit Task
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close task editor"
              className="neu-btn flex h-9 w-9 items-center justify-center rounded-full text-subink hover:text-ink"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
            {/* Title */}
            <div>
              <label htmlFor="task-title-input" className="block text-[12px] font-bold uppercase tracking-wider text-subink">
                Task Title
              </label>
              <input
                id="task-title-input"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="neu-inset mt-1.5 min-h-[46px] w-full rounded-[14px] px-3.5 py-2.5 text-[16px] font-bold text-ink outline-none focus:ring-2 focus:ring-accent"
              />
            </div>

            {/* Status & Priority & Due Date */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label htmlFor="task-status-select" className="mb-1.5 flex h-[18px] items-center gap-1 text-[12px] font-bold text-subink">
                  Status
                </label>
                <select
                  id="task-status-select"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as KanbanStatus)}
                  className="neu-inset box-border h-[42px] w-full rounded-[12px] px-3 text-[13px] font-semibold leading-none text-ink outline-none focus:ring-2 focus:ring-accent"
                >
                  {STATUSES.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <span className="mb-1.5 flex h-[18px] items-center gap-1 text-[12px] font-bold text-subink">
                  <Flag className="h-3.5 w-3.5" />
                  Priority
                </span>
                <div className="flex h-[42px] items-center gap-1">
                  {PRIORITIES.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setPriority(p.id)}
                      className={`h-full flex-1 rounded-[10px] text-[12px] font-bold transition-colors ${
                        priority === p.id
                          ? `${p.badgeClass} ring-2 ring-current`
                          : 'neu-inset text-subink'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="task-due-input" className="mb-1.5 flex h-[18px] items-center gap-1 text-[12px] font-bold text-subink">
                  <Calendar className="h-3.5 w-3.5" />
                  Due Date
                </label>
                <input
                  id="task-due-input"
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="neu-inset box-border h-[42px] w-full rounded-[12px] px-3 text-[13px] font-semibold leading-none text-ink outline-none focus:ring-2 focus:ring-accent"
                />
              </div>
            </div>

            {/* Labels */}
            <div>
              <span className="mb-2 flex items-center gap-1.5 text-[12px] font-bold text-subink">
                <Tag className="h-3.5 w-3.5" />
                Labels
              </span>
              <div className="flex flex-wrap gap-2">
                {TASK_LABELS.map((lbl) => {
                  const active = labels.includes(lbl);
                  return (
                    <button
                      key={lbl}
                      type="button"
                      onClick={() => toggleLabel(lbl)}
                      className={`rounded-full px-3 py-1 text-[12px] font-bold transition-colors ${
                        active
                          ? 'coquette-btn'
                          : 'neu-btn text-subink hover:text-ink'
                      }`}
                    >
                      {lbl}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Description */}
            <div>
              <label htmlFor="task-desc-input" className="block text-[12px] font-bold text-subink">
                Notes / Description
              </label>
              <textarea
                id="task-desc-input"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Add context, links, or next steps..."
                className="neu-inset mt-1.5 w-full rounded-[14px] px-3.5 py-2.5 text-[14px] text-ink outline-none focus:ring-2 focus:ring-accent"
              />
            </div>

            {/* Subtasks Checklist */}
            <div className="neu-card rounded-[18px] p-4">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-[13px] font-bold text-ink">
                  <ListChecks className="h-4 w-4 text-accent" />
                  Subtasks
                </span>
                <span className="text-[12px] font-bold tabular-nums text-subink">
                  {doneCount}/{subtasks.length} done
                </span>
              </div>

              {subtasks.length > 0 && (
                <div className="neu-inset mt-2 h-1.5 w-full overflow-hidden rounded-full">
                  <div
                    className="h-full rounded-full bg-win transition-[width] duration-300"
                    style={{
                      width: `${Math.round((doneCount / subtasks.length) * 100)}%`,
                    }}
                  />
                </div>
              )}

              <div className="mt-3 space-y-2">
                {subtasks.map((sub) => (
                  <div key={sub.id} className="flex items-center justify-between gap-2 rounded-[10px] bg-bg/70 px-3 py-2">
                    <button
                      type="button"
                      onClick={() => handleToggleSubtask(sub.id)}
                      className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                    >
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md transition-colors ${
                          sub.done ? 'bg-winfill text-white' : 'border-2 border-subink/40'
                        }`}
                      >
                        {sub.done && <CheckIcon className="h-3 w-3" weight="bold" />}
                      </span>
                      <span
                        className={`truncate text-[13px] font-semibold ${
                          sub.done ? 'line-through opacity-50' : 'text-ink'
                        }`}
                      >
                        {sub.title}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteSubtask(sub.id)}
                      aria-label={`Delete subtask ${sub.title}`}
                      className="text-subink hover:text-danger"
                    >
                      <TrashIcon className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="mt-3 flex gap-2">
                <input
                  type="text"
                  value={newSubtask}
                  onChange={(e) => setNewSubtask(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddSubtask();
                    }
                  }}
                  placeholder="Add a subtask..."
                  className="neu-inset min-h-[38px] flex-1 rounded-[10px] px-3 text-[13px] text-ink outline-none focus:ring-2 focus:ring-accent"
                />
                <button
                  type="button"
                  onClick={handleAddSubtask}
                  className="neu-btn inline-flex min-h-[38px] items-center gap-1 rounded-[10px] px-3 text-[12px] font-bold text-ink"
                >
                  <PlusIcon className="h-3.5 w-3.5" />
                  Add
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-separator px-6 py-4">
            <button
              type="button"
              onClick={() => {
                onDelete(task.id);
                onClose();
              }}
              className="neu-btn inline-flex min-h-[42px] items-center gap-1.5 rounded-[12px] px-4 py-2 text-[13px] font-bold text-danger"
            >
              <TrashIcon className="h-4 w-4" />
              Delete Task
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="neu-btn min-h-[42px] rounded-[12px] px-4 py-2 text-[13px] font-bold text-subink"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="coquette-btn min-h-[42px] rounded-[12px] px-5 py-2 text-[13px] font-bold"
              >
                Save Task
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
