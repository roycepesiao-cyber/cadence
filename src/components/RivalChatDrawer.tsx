import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ShieldSlashIcon } from '@phosphor-icons/react';
import { ChevronLeft, ChevronRight, MessageSquare, Send, X } from 'lucide-react';
import { getRivalAvatarTone } from '../data/constants';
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
  onPingRivals: (botId?: string) => void;
  onSendReply: (text: string, kind: 'watch_me' | 'five_mins' | 'muted', botId?: string) => void;
}

const PAGE_SIZE = 8;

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
  const [selectedBotId, setSelectedBotId] = useState<string>('all');
  const [page, setPage] = useState<number>(1);

  useEffect(() => {
    if (!popupEntry) return;
    const t = window.setTimeout(() => {
      onDismissPopup();
    }, 10000);
    return () => window.clearTimeout(t);
  }, [popupEntry, onDismissPopup]);

  useEffect(() => {
    if (selectedBotId !== 'all' && !bots.some((b) => b.id === selectedBotId)) {
      setSelectedBotId('all');
    }
  }, [bots, selectedBotId]);

  const filteredNewestFirst = useMemo(() => {
    return selectedBotId === 'all'
      ? messages
      : messages.filter((m) => m.bot_id === selectedBotId);
  }, [messages, selectedBotId]);

  const totalPages = Math.max(1, Math.ceil(filteredNewestFirst.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);

  useEffect(() => {
    setPage(1);
  }, [selectedBotId, filteredNewestFirst.length]);

  const pageStart = (safePage - 1) * PAGE_SIZE;
  const pagedMessages = filteredNewestFirst.slice(pageStart, pageStart + PAGE_SIZE).reverse();

  const activeBot = selectedBotId === 'all' ? null : bots.find((b) => b.id === selectedBotId) ?? null;
  const topBot = [...bots].sort((a, b) => b.weekly_xp - a.weekly_xp)[0];
  const targetBotParam = selectedBotId === 'all' ? undefined : selectedBotId;

  return (
    <>
      {/* Random Timed Pop-up Notification Bubble */}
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
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br text-[11px] font-bold shadow-sm ${getRivalAvatarTone(
                    popupEntry.bot_id ?? 'bot_mika'
                  )}`}
                >
                  {popupEntry.bot_name.slice(0, 2).toUpperCase()}
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[13px] font-bold text-ink">{popupEntry.bot_name}</span>
                    <span className="rounded-full bg-accent/15 px-1.5 py-0.5 text-[11px] font-bold text-accent">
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
                        {activeBot ? activeBot.name : 'Rival Chats'}
                      </h2>
                    </div>
                    <p className="text-[12px] text-subink">
                      {activeBot
                        ? `${activeBot.handle} · ${activeBot.weekly_xp} wk XP`
                        : topBot
                        ? `#1 ${topBot.name} (${topBot.weekly_xp} wk XP) · ${bots.length} rivals`
                        : 'Leaderboard group chat'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {!muteNotice && (
                    <button
                      type="button"
                      onClick={() => onPingRivals(targetBotParam)}
                      className="neu-btn min-h-[36px] rounded-full px-3.5 text-[12px] font-bold text-accent"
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

              {/* Rival Page Tabs */}
              <div
                role="tablist"
                aria-label="Chat channels"
                className="flex flex-wrap items-center gap-1.5 border-b border-separator px-4 py-2.5"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={selectedBotId === 'all'}
                  onClick={() => setSelectedBotId('all')}
                  className={`min-h-[30px] shrink-0 rounded-full px-2.5 text-[12px] font-bold transition-colors ${
                    selectedBotId === 'all'
                      ? 'larpr-cta'
                      : 'neu-btn text-subink hover:text-ink'
                  }`}
                >
                  All
                </button>
                {bots.map((bot) => {
                  const active = selectedBotId === bot.id;
                  const count = messages.filter((m) => m.bot_id === bot.id).length;
                  return (
                    <button
                      key={bot.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSelectedBotId(bot.id)}
                      className={`inline-flex min-h-[30px] shrink-0 items-center gap-1 rounded-full px-2.5 text-[12px] font-bold transition-colors ${
                        active ? 'larpr-cta' : 'neu-btn text-subink hover:text-ink'
                      }`}
                    >
                      <span>{bot.name}</span>
                      {count > 0 && (
                        <span className="opacity-75 tabular-nums">({count})</span>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
                {muteNotice && (
                  <div className="neu-inset flex items-center justify-center gap-2 rounded-[16px] p-3 text-[13px] font-semibold text-win">
                    <ShieldSlashIcon className="h-4 w-4" />
                    <span>{muteNotice}</span>
                  </div>
                )}

                {pagedMessages.length === 0 ? (
                  <div className="py-12 text-center">
                    <p className="text-[14px] font-semibold text-ink">
                      {activeBot ? `No messages from ${activeBot.name} yet.` : 'No messages yet.'}
                    </p>
                    <p className="mt-1 text-[13px] text-subink">
                      Tap Nudge above to stir up {activeBot ? activeBot.name : 'a rival'}.
                    </p>
                  </div>
                ) : (
                  pagedMessages.map((entry) => {
                    const isUser = entry.sender === 'user';
                    return (
                      <div
                        key={entry.id}
                        className={`flex items-end gap-2 ${isUser ? 'justify-end' : 'justify-start'}`}
                      >
                        {!isUser && (
                          <span
                            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br text-[10px] font-bold ${getRivalAvatarTone(
                              entry.bot_id ?? 'bot_mika'
                            )}`}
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

              {totalPages > 1 && (
                <div className="flex items-center justify-between border-t border-separator px-4 py-2 text-[12px] font-bold text-subink">
                  <button
                    type="button"
                    disabled={safePage <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="neu-btn inline-flex min-h-[32px] items-center gap-1 rounded-full px-3 text-ink disabled:opacity-40"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    <span>Prev</span>
                  </button>
                  <span className="tabular-nums">
                    Page {safePage} of {totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={safePage >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    className="neu-btn inline-flex min-h-[32px] items-center gap-1 rounded-full px-3 text-ink disabled:opacity-40"
                  >
                    <span>Next</span>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}

              <div className="border-t border-separator px-4 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-3">
                <p className="mb-2 text-[12px] font-bold text-subink">
                  Quick replies {activeBot ? `to ${activeBot.name}` : ''}
                </p>
                <div className="flex flex-wrap gap-2">
                  {QUICK_REPLIES.map((qr) => (
                    <button
                      key={qr.kind}
                      type="button"
                      disabled={Boolean(muteNotice)}
                      onClick={() => onSendReply(qr.label, qr.kind, targetBotParam)}
                      className="neu-btn inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-3.5 text-[13px] font-bold text-ink disabled:opacity-45"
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
