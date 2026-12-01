import { AnimatePresence, motion } from 'framer-motion';
import { SparkleIcon } from '@phosphor-icons/react';
import { X } from 'lucide-react';
import { WorkspaceSnapshot } from '../types/cadence';

interface GuestMigrationModalProps {
  guestData: WorkspaceSnapshot | null;
  onImport: () => void;
  onDismiss: () => void;
}

export function GuestMigrationModal({
  guestData,
  onImport,
  onDismiss,
}: GuestMigrationModalProps) {
  return (
    <AnimatePresence>
      {guestData && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="guest-migration-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onDismiss}
            className="fixed inset-0 bg-black/45 backdrop-blur-md"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ type: 'spring', bounce: 0.14, duration: 0.3 }}
            className="liquid-glass-modal relative z-10 w-full max-w-md rounded-[28px] p-6"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-accent/15 px-3 py-1 text-[12px] font-bold text-accent">
                  <SparkleIcon className="h-3.5 w-3.5" weight="fill" />
                  Guest Data Found
                </span>
                <h2
                  id="guest-migration-title"
                  className="mt-2 font-serif text-[24px] font-bold leading-tight text-ink"
                >
                  Bring your guest progress?
                </h2>
              </div>

              <button
                type="button"
                onClick={onDismiss}
                aria-label="Close guest migration dialog"
                className="neu-btn flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-subink hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-2.5 text-[13px] font-medium leading-relaxed text-subink">
              We found local Guest Mode progress in this browser. You can merge it into your account or start fresh.
            </p>

            <div className="neu-inset mt-4 grid grid-cols-2 gap-2 rounded-[16px] p-3 text-[12px] font-bold text-ink">
              <span>{guestData.habits.length} habits</span>
              <span>{guestData.projects.length} projects</span>
              <span>{guestData.kanban.length} board tasks</span>
              <span>{guestData.profile.total_xp} XP</span>
            </div>

            <div className="mt-5 flex flex-col gap-2 sm:flex-row-reverse">
              <button
                type="button"
                onClick={onImport}
                className="coquette-btn min-h-[44px] flex-1 rounded-[14px] px-4 text-[14px] font-bold"
              >
                Import &amp; Merge
              </button>
              <button
                type="button"
                onClick={onDismiss}
                className="neu-btn min-h-[44px] flex-1 rounded-[14px] px-4 text-[14px] font-bold text-subink hover:text-ink"
              >
                Start Fresh
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
