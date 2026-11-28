import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { celebrateRankUp } from '../lib/celebrate';
import { RankDef } from '../types/cadence';
import { RankBadge } from './RankBadges';

interface RankUpModalProps {
  event: { from: RankDef; to: RankDef } | null;
  onClose: () => void;
}

export function RankUpModal({ event, onClose }: RankUpModalProps) {
  useEffect(() => {
    if (event) {
      celebrateRankUp();
    }
  }, [event]);

  return (
    <AnimatePresence>
      {event && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="rankup-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/55 backdrop-blur-md"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.85, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 10 }}
            transition={{ type: 'spring', bounce: 0.35, duration: 0.5 }}
            className="liquid-glass-modal relative z-10 w-full max-w-sm overflow-hidden rounded-[30px] p-8 text-center"
          >
            <motion.div
              initial={{ scale: 0.4, rotate: -18 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', bounce: 0.45, delay: 0.1, duration: 0.6 }}
              className="mx-auto flex h-24 w-24 items-center justify-center rounded-[26px] bg-surface/80 shadow-elevate ring-2 ring-accent/35"
            >
              <RankBadge rankId={event.to.id} size={68} />
            </motion.div>

            <p className="mt-5 text-[12px] font-bold uppercase tracking-[0.18em] text-accent">
              Rank Promoted
            </p>
            <h2
              id="rankup-title"
              className="mt-1 font-serif text-[32px] font-bold italic leading-tight text-ink"
            >
              {event.to.name} Tier
            </h2>
            <p className="mt-2 text-[14px] text-subink">
              You moved up from {event.from.name} to {event.to.name} ({event.to.minXp.toLocaleString()} XP).
            </p>

            <button
              type="button"
              onClick={onClose}
              className="coquette-btn mt-6 min-h-[46px] w-full rounded-[16px] px-6 py-3 text-[15px] font-bold"
            >
              Keep Going
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
