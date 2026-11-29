import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ShieldSlashIcon } from '@phosphor-icons/react';
import { MessageSquare, Send, X } from 'lucide-react';
import { RivalBot, TrashTalkEntry } from '../types/cadence';

interface RivalChatDrawerProps {
  open: boolean;
  onClose: () => void;
  onOpen: () => void;
  messages: TrashTalkEntry[];
  bots: RivalBot[];
  muteNotice: string | null;
  popupEntry: TrashTalkEntry | null;
  onDismissPopup: () => void;
  onPingRivals: () => void;
  onSendReply: (text: string, kind: 'watch_me' | 'five_mins' | 'muted') => void;
}

const AVATAR_TONES: Record<string, string> = {
  bot_mika: 'from-[#F9B4CB] to-[#D66892]',
  bot_zane: 'from-[#7BC496] to-[#3B8B5C]',
  bot_kira: 'from-[#C8A8E9] to-[#8B68B8]',
  bot_devon: 'from-[#8CBCE8] to-[#4A7EB8]',
  bot_tessa: 'from-[#F3B997] to-[#C67A52]',
};

const QUICK_REPLIES: { label: string; kind: 'watch_me' | 'five_mins' | 'muted' }[] = [
  { label: 'Watch me', kind: 'watch_me' },
  { label: 'Give me 5 mins', kind: 'five_mins' },
  { label: 'Muted.', kind: 'muted' },
];

export function RivalChatDrawer({
  open,
  onClose,
  onOpen,
  messages,
  bots,
  muteNotice,
  popupEntry,
  onDismissPopup,
  onPingRivals,
  onSendReply,
}: RivalChatDrawerProps) {
  useEffect(() => {
    if (!popupEntry) return;
    const t = window.setTimeout(() => {
      onDismissPopup();
    }, 10000);
    return () => window.clearTimeout(t);
  }, [popupEntry, onDismissPopup]);

  const orderedMessages = [...messages].reverse();
  const topBot = [...bots].sort((a, b) => b.weekly_xp - a.weekly_xp)[0];

  return (
    <>
      {/* Random Timed Pop-up Notification Bubble (top-right to avoid bottom-right Sonner toasts & bottom dock) */}
      <AnimatePresence>
        {popupEntry && !open && (
          <motion.div
            initial={{ opacity: 0, y: -16, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.94 }}
            transition={{ type: 'spring', bounce: 0.2, duration: 0.35 }}
            className="liquid-glass-modal fixed right-4 top-[calc(4.5rem+env(safe-area-inset-top))] z-40 w-[calc(100%-2rem)] max-w-xs rounded-[22px] p-4 md:right-6 md:top-6"
          >
            <div className="flex items-start justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  onDismissPopup();
                  onOpen();
                }}
                className="flex min-w-0 flex-1 items-start gap-2.5 text-left"
              >
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br text-[11px] font-bold text-white shadow-sm ${
                    AVATAR_TONES[popupEntry.bot_id ?? 'bot_mika'] ?? 'from-accent to-accentfill'
                  }`}
                >
                  {popupEntry.bot_name.slice(0, 2).toUpperCase()}
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[13px] font-bold text-ink">{popupEntry.bot_name}</span>
                    <span className="rounded-full bg-accent/15 px-1.5 py-0.5 text-[10px] font-bold text-accent">
                      Chats
                    </span>
                  </div>
                  <p className="mt-1 text-[13px] leading-snug text-ink">{popupEntry.message}</p>
                </div>
              </button>

              <button
                type="button"
                onClick={onDismissPopup}
                aria-label="Dismiss chat message"
                className="text-subink hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Slide-over Chats Drawer */}
      <AnimatePresence>
        {open && (
          <div
            className="fixed inset-0 z-50 flex justify-end"
            role="dialog"
            aria-modal="true"
            aria-labelledby="chats-drawer-title"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm"
            />

            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', bounce: 0, duration: 0.32 }}
              className="liquid-glass-modal relative z-10 flex h-full w-full max-w-md flex-col border-l border-separator"
            >
              <div className="flex items-center justify-between border-b border-separator px-5 py-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent/15 text-accent">
                    <MessageSquare className="h-5 w-5" />
                  </span>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 id="chats-drawer-title" className="text-[16px] font-bold text-ink">
                        Chats
                      </h2>
                      {messages.length > 0 && (
                        <span className="neu-inset rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums text-subink">
                          {messages.length}
                        </span>
                      )}
                    </div>
                    <p className="text-[12px] text-subink">
                      {topBot
                        ? `${topBot.name} (${topBot.weekly_xp} wk XP) · Active now`
                        : 'Leaderboard group chat'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {!muteNotice && (
                    <button
                      type="button"
                      onClick={onPingRivals}
                      className="neu-btn rounded-full px-3 py-1.5 text-[12px] font-bold text-accent"
                    >
                      Nudge
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close Chats"
                    className="neu-btn flex h-9 w-9 items-center justify-center rounded-full text-subink hover:text-ink"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
                {muteNotice && (
                  <div className="neu-inset flex items-center justify-center gap-2 rounded-[16px] p-3 text-[13px] font-semibold text-win">
                    <ShieldSlashIcon className="h-4 w-4" />
                    <span>{muteNotice}</span>
                  </div>
                )}

                {orderedMessages.length === 0 ? (
                  <div className="py-12 text-center">
                    <p className="text-[14px] font-semibold text-ink">No messages yet.</p>
                    <p className="mt-1 text-[13px] text-subink">
                      Rivals message you randomly if you stall on tasks, or tap Nudge above.
                    </p>
                  </div>
                ) : (
                  orderedMessages.map((entry) => {
                    const isUser = entry.sender === 'user';
                    return (
                      <div
                        key={entry.id}
                        className={`flex items-end gap-2 ${isUser ? 'justify-end' : 'justify-start'}`}
                      >
                        {!isUser && (
                          <span
                            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br text-[10px] font-bold text-white ${
                              AVATAR_TONES[entry.bot_id ?? 'bot_mika'] ?? 'from-accent to-accentfill'
                            }`}
                          >
                            {entry.bot_name.slice(0, 2).toUpperCase()}
                          </span>
                        )}

                        <div
                          className={`max-w-[78%] rounded-[18px] px-3.5 py-2.5 text-[14px] leading-snug ${
                            isUser
                              ? 'coquette-btn rounded-br-[4px] text-white'
                              : 'neu-card rounded-bl-[4px] text-ink'
                          }`}
                        >
                          {!isUser && (
                            <p className="mb-0.5 text-[11px] font-bold text-accent">
                              {entry.bot_name}
                            </p>
                          )}
                          <p>{entry.message}</p>
                          <p
                            className={`mt-1 text-[10px] tabular-nums ${
                              isUser ? 'text-white/75' : 'text-subink'
                            }`}
                          >
                            {new Date(entry.created_at).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </p>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              <div className="border-t border-separator px-4 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-3">
                <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-subink">
                  Quick Replies
                </p>
                <div className="flex flex-wrap gap-2">
                  {QUICK_REPLIES.map((qr) => (
                    <button
                      key={qr.kind}
                      type="button"
                      disabled={Boolean(muteNotice)}
                      onClick={() => onSendReply(qr.label, qr.kind)}
                      className="neu-btn inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[13px] font-bold text-ink disabled:opacity-45"
                    >
                      <span>{qr.label}</span>
                      <Send className="h-3 w-3 text-accent" />
                    </button>
                  ))}
                </div>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
