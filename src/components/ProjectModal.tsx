import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { TrashIcon } from '@phosphor-icons/react';
import { X } from 'lucide-react';
import { PROJECT_COLORS } from '../data/constants';
import { Project } from '../types/cadence';

interface ProjectModalProps {
  open: boolean;
  project: Project | null;
  canDelete: boolean;
  onClose: () => void;
  onSave: (data: { name: string; description: string; color: string }) => void;
  onDelete?: () => void;
}

export function ProjectModal({
  open,
  project,
  canDelete,
  onClose,
  onSave,
  onDelete,
}: ProjectModalProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState(PROJECT_COLORS[0].hex);

  useEffect(() => {
    if (open) {
      setName(project?.name ?? '');
      setDescription(project?.description ?? '');
      setColor(project?.color ?? PROJECT_COLORS[0].hex);
    }
  }, [open, project]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSave({ name: name.trim(), description: description.trim(), color });
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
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
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ type: 'spring', bounce: 0.12, duration: 0.3 }}
            className="liquid-glass-modal relative z-10 w-full max-w-md rounded-[26px] p-6"
          >
            <div className="flex items-center justify-between">
              <h2 id="project-modal-title" className="font-serif text-[24px] font-semibold italic text-ink">
                {project ? 'Edit Project' : 'New Project'}
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close project dialog"
                className="neu-btn flex h-9 w-9 items-center justify-center rounded-full text-subink hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <div>
                <label htmlFor="proj-name" className="block text-[13px] font-bold text-subink">
                  Project Name
                </label>
                <input
                  id="proj-name"
                  type="text"
                  autoFocus
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Portfolio Redesign"
                  className="neu-inset mt-1.5 min-h-[46px] w-full rounded-[14px] px-3.5 py-2.5 text-[15px] font-semibold text-ink outline-none focus:ring-2 focus:ring-accent"
                />
              </div>

              <div>
                <label htmlFor="proj-desc" className="block text-[13px] font-bold text-subink">
                  Description (optional)
                </label>
                <textarea
                  id="proj-desc"
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Short goal or sprint scope..."
                  className="neu-inset mt-1.5 w-full rounded-[14px] px-3.5 py-2.5 text-[14px] text-ink outline-none focus:ring-2 focus:ring-accent"
                />
              </div>

              <div>
                <span className="block text-[13px] font-bold text-subink">Color Tag</span>
                <div className="mt-2 flex flex-wrap gap-2.5">
                  {PROJECT_COLORS.map((c) => {
                    const selected = color === c.hex;
                    return (
                      <button
                        key={c.hex}
                        type="button"
                        aria-label={c.name}
                        onClick={() => setColor(c.hex)}
                        className={`h-8 w-8 rounded-full transition-transform ${
                          selected ? 'scale-110 ring-2 ring-ink ring-offset-2 ring-offset-surface' : ''
                        }`}
                        style={{ backgroundColor: c.hex }}
                      />
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between gap-2">
              {project && canDelete && onDelete ? (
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
                  {project ? 'Save Changes' : 'Create Project'}
                </button>
              </div>
            </div>
          </motion.form>
        </div>
      )}
    </AnimatePresence>
  );
}
