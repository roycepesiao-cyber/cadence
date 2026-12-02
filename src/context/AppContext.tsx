import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import { POINTS, SHOP_ITEMS, SHOP_LIMITS } from '../data/constants';
import {
  continueAsGuestSession,
  getCurrentSession,
  getEnvSupabaseClient,
  signInAccount,
  signOutAccount,
  signUpAccount,
} from '../lib/auth';
import {
  buildWorkspaceBackup,
  mergeGuestIntoAccount,
  parseWorkspaceBackup,
} from '../lib/backup';
import { celebrateSoft } from '../lib/celebrate';
import {
  applyWeeklyResetAndAutoFreeze,
  computeXpGain,
  evaluateAchievements,
  getRankForXp,
  isBoostActive,
  isRivalMuteActive,
  touchActiveStreak,
} from '../lib/gameEngine';
import { getHabitProgressOnDate, getHabitTarget, isHabitScheduledForDate } from '../lib/habitEngine';
import { appendReplyExchange, maybeGenerateTrashTalk, rubberBandBots } from '../lib/rivalEngine';
import {
  clearGuestData,
  createDailyLog,
  createDefaultArena,
  createDefaultProfile,
  dismissCheckInToday,
  getTodayKey,
  hasMeaningfulGuestData,
  isCheckInDismissedToday,
  loadArenaState,
  loadDailyLogs,
  loadDeletedHabitIds,
  loadDeletedKanbanIds,
  loadDeletedProjectIds,
  loadGuestSnapshot,
  loadHabits,
  loadKanbanTasks,
  loadProfile,
  loadProjects,
  resolveDisplayName,
  saveArenaState,
  saveDailyLogs,
  saveDeletedHabitIds,
  saveDeletedKanbanIds,
  saveDeletedProjectIds,
  saveHabits,
  saveKanbanTasks,
  saveProfile,
  saveProjects,
} from '../lib/storage';
import { syncWithSupabase } from '../lib/supabaseSync';
import {
  ArenaState,
  AuthUser,
  DailyLog,
  FocusTimerState,
  HabitDef,
  KanbanStatus,
  KanbanTask,
  Project,
  ProjectKey,
  RankDef,
  RewardVoucher,
  ScreenId,
  SyncStatus,
  ThemeId,
  TopTask,
  TrashTalkEntry,
  UserProfile,
  WorkspaceSnapshot,
} from '../types/cadence';

interface AppContextValue {
  authUser: AuthUser | null;
  authLoading: boolean;
  signIn: (email: string, password: string) => Promise<string | null>;
  signUp: (name: string, email: string, password: string) => Promise<{ error: string | null; notice?: string }>;
  continueAsGuest: () => void;
  signOut: () => Promise<void>;
  screen: ScreenId;
  setScreen: (screen: ScreenId) => void;
  profile: UserProfile;
  displayName: string;
  todayLog: DailyLog;
  allLogs: Record<string, DailyLog>;
  habits: HabitDef[];
  projects: Project[];
  kanban: KanbanTask[];
  arena: ArenaState;
  checkInOpen: boolean;
  setCheckInOpen: (open: boolean) => void;
  dismissCheckIn: () => void;
  rankUpEvent: { from: RankDef; to: RankDef } | null;
  clearRankUpEvent: () => void;
  rivalChatOpen: boolean;
  openRivalChat: () => void;
  closeRivalChat: () => void;
  unreadRivalCount: number;
  totalChatCount: number;
  latestRivalPopup: TrashTalkEntry | null;
  dismissRivalPopup: () => void;
  saveTopTasks: (tasks: TopTask[]) => void;
  toggleTopTask: (taskId: string) => void;
  addHabit: (data: Omit<HabitDef, 'id' | 'created_at' | 'updated_at'>) => void;
  updateHabit: (id: string, data: Omit<HabitDef, 'id' | 'created_at' | 'updated_at'>) => void;
  deleteHabit: (id: string) => void;
  incrementHabit: (habitId: string, delta: number, dateKey?: string) => void;
  syncStatus: SyncStatus;
  lastSyncedAt: string | null;
  flushSync: () => Promise<void>;
  guestMigrationData: WorkspaceSnapshot | null;
  importGuestData: () => void;
  dismissGuestMigration: () => void;
  focusTimer: FocusTimerState;
  selectFocusPreset: (mins: 15 | 25 | 50) => void;
  startFocusTimer: () => void;
  pauseFocusTimer: () => void;
  resetFocusTimer: () => void;
  exportWorkspaceJson: () => string;
  importWorkspaceJson: (raw: string) => { ok: boolean; error?: string };
  toggleBadDayMode: () => void;
  toggleBadDayItem: (itemId: string) => void;
  addProject: (data: { name: string; description: string; color: string }) => string;
  updateProject: (id: string, data: { name: string; description: string; color: string }) => void;
  deleteProject: (id: string) => void;
  addKanbanTask: (projectKey: ProjectKey, title: string, status?: KanbanStatus) => void;
  updateKanbanTask: (taskId: string, patch: Partial<KanbanTask>) => void;
  moveKanbanTask: (taskId: string, nextStatus: KanbanStatus) => void;
  deleteKanbanTask: (taskId: string) => void;
  buyShopItem: (itemId: string) => void;
  updateCustomReward: (title: string, price: number) => void;
  redeemCustomReward: () => void;
  toggleVoucherUsed: (voucherId: string) => void;
  setTheme: (theme: ThemeId) => void;
  updateDisplayName: (name: string) => void;
  triggerRivalCheck: (botId?: string) => void;
  sendRivalReply: (text: string, kind: 'watch_me' | 'five_mins' | 'muted', botId?: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  const [screen, setScreen] = useState<ScreenId>('today');
  const [profile, setProfile] = useState<UserProfile>(() => createDefaultProfile());
  const [allLogs, setAllLogs] = useState<Record<string, DailyLog>>({});
  const [habits, setHabits] = useState<HabitDef[]>([]);
  const [deletedHabitIds, setDeletedHabitIds] = useState<string[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [deletedProjectIds, setDeletedProjectIds] = useState<string[]>([]);
  const [kanban, setKanban] = useState<KanbanTask[]>([]);
  const [deletedKanbanIds, setDeletedKanbanIds] = useState<string[]>([]);
  const [arena, setArena] = useState<ArenaState>(() => createDefaultArena());
  const [hydratedUserId, setHydratedUserId] = useState<string | null>(null);

  const [checkInOpen, setCheckInOpen] = useState(false);
  const [rankUpEvent, setRankUpEvent] = useState<{ from: RankDef; to: RankDef } | null>(null);
  const [rivalChatOpen, setRivalChatOpen] = useState(false);
  const [latestRivalPopup, setLatestRivalPopup] = useState<TrashTalkEntry | null>(null);
  const [todayKey, setTodayKey] = useState<string>(() => getTodayKey());
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('idle');
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [guestMigrationData, setGuestMigrationData] = useState<WorkspaceSnapshot | null>(null);
  const [focusTimer, setFocusTimer] = useState<FocusTimerState>({
    presetMinutes: 25,
    durationSec: 25 * 60,
    remainingSec: 25 * 60,
    running: false,
    endsAtMs: null,
  });

  const syncTimerRef = useRef<number | null>(null);
  const skipNextDebouncedSyncRef = useRef<boolean>(false);
  const initialSyncedUserRef = useRef<string | null>(null);
  const stateVersionRef = useRef<number>(0);
  const pendingSyncRef = useRef<boolean>(false);
  const isSyncingRef = useRef<boolean>(false);
  const lastProgressAtRef = useRef<number>(Date.now());
  const latestStateRef = useRef({
    profile,
    allLogs,
    habits,
    deletedHabitIds,
    projects,
    deletedProjectIds,
    kanban,
    deletedKanbanIds,
    arena,
  });
  latestStateRef.current = {
    profile,
    allLogs,
    habits,
    deletedHabitIds,
    projects,
    deletedProjectIds,
    kanban,
    deletedKanbanIds,
    arena,
  };

  const todayLog = allLogs[todayKey] ?? createDailyLog(todayKey);

  const displayName = useMemo(
    () => resolveDisplayName(profile, authUser),
    [profile, authUser]
  );

  const unreadRivalCount = useMemo(
    () => arena.trash_talk_log.filter((m) => m.sender !== 'user' && m.read === false).length,
    [arena.trash_talk_log]
  );

  const totalChatCount = arena.trash_talk_log.length;

  // Check active session on startup
  useEffect(() => {
    let active = true;
    getCurrentSession()
      .then((user) => {
        if (active) setAuthUser(user);
      })
      .finally(() => {
        if (active) setAuthLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Hydrate per-user state whenever authUser changes
  useEffect(() => {
    if (!authUser) {
      initialSyncedUserRef.current = null;
      pendingSyncRef.current = false;
      setHydratedUserId(null);
      setCheckInOpen(false);
      setGuestMigrationData(null);
      setSyncStatus('idle');
      return;
    }

    const uid = authUser.id;
    const currentKey = getTodayKey();
    setTodayKey(currentKey);
    const loadedProfile = loadProfile(uid);
    const loadedLogs = loadDailyLogs(uid);
    const loadedHabits = loadHabits(uid);
    const loadedDeletedHabits = loadDeletedHabitIds(uid);
    const loadedProjects = loadProjects(uid);
    const loadedDeletedProjects = loadDeletedProjectIds(uid);
    const loadedKanban = loadKanbanTasks(uid);
    const loadedDeleted = loadDeletedKanbanIds(uid);
    const loadedArena = loadArenaState(uid);

    const reset = applyWeeklyResetAndAutoFreeze(loadedProfile, loadedLogs, loadedArena);

    skipNextDebouncedSyncRef.current = true;
    setProfile(reset.profile);
    setAllLogs(reset.logs);
    setHabits(loadedHabits);
    setDeletedHabitIds(loadedDeletedHabits);
    setProjects(loadedProjects);
    setDeletedProjectIds(loadedDeletedProjects);
    setKanban(loadedKanban);
    setDeletedKanbanIds(loadedDeleted);
    setArena(reset.arena);
    setHydratedUserId(uid);
    setSyncStatus(authUser.mode === 'supabase' ? (navigator.onLine ? 'idle' : 'offline') : 'local');

    saveProfile(uid, reset.profile);
    saveDailyLogs(uid, reset.logs);
    saveArenaState(uid, reset.arena);

    if (reset.autoFrozeYesterday) {
      toast('Missed yesterday. Streak Freeze auto-applied.', { id: 'auto-freeze' });
    }

    if (authUser.mode !== 'guest' && hasMeaningfulGuestData()) {
      setGuestMigrationData(loadGuestSnapshot());
    } else {
      setGuestMigrationData(null);
    }

    const today = reset.logs[currentKey];
    const hasTasks = today && today.top_tasks.some((t) => t.title.trim().length > 0);
    setCheckInOpen(!hasTasks && !isCheckInDismissedToday(uid, currentKey));
  }, [authUser]);

  // Apply theme attribute to document root
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', profile.active_theme);
  }, [profile.active_theme]);

  // Persist local state per user whenever hydrated
  useEffect(() => {
    if (!hydratedUserId || hydratedUserId !== authUser?.id) return;
    saveProfile(hydratedUserId, profile);
  }, [authUser?.id, hydratedUserId, profile]);

  useEffect(() => {
    if (!hydratedUserId || hydratedUserId !== authUser?.id) return;
    saveDailyLogs(hydratedUserId, allLogs);
  }, [allLogs, authUser?.id, hydratedUserId]);

  useEffect(() => {
    if (!hydratedUserId || hydratedUserId !== authUser?.id) return;
    saveHabits(hydratedUserId, habits);
  }, [authUser?.id, habits, hydratedUserId]);

  useEffect(() => {
    if (!hydratedUserId || hydratedUserId !== authUser?.id) return;
    saveDeletedHabitIds(hydratedUserId, deletedHabitIds);
  }, [authUser?.id, deletedHabitIds, hydratedUserId]);

  useEffect(() => {
    if (!hydratedUserId || hydratedUserId !== authUser?.id) return;
    saveProjects(hydratedUserId, projects);
  }, [authUser?.id, hydratedUserId, projects]);

  useEffect(() => {
    if (!hydratedUserId || hydratedUserId !== authUser?.id) return;
    saveDeletedProjectIds(hydratedUserId, deletedProjectIds);
  }, [authUser?.id, deletedProjectIds, hydratedUserId]);

  useEffect(() => {
    if (!hydratedUserId || hydratedUserId !== authUser?.id) return;
    saveKanbanTasks(hydratedUserId, kanban);
  }, [authUser?.id, hydratedUserId, kanban]);

  useEffect(() => {
    if (!hydratedUserId || hydratedUserId !== authUser?.id) return;
    saveDeletedKanbanIds(hydratedUserId, deletedKanbanIds);
  }, [authUser?.id, deletedKanbanIds, hydratedUserId]);

  useEffect(() => {
    if (!hydratedUserId || hydratedUserId !== authUser?.id) return;
    saveArenaState(hydratedUserId, arena);
  }, [arena, authUser?.id, hydratedUserId]);

  // Silent background Supabase sync when authenticated via Supabase
  const runSilentSync = useCallback(async () => {
    if (!authUser || authUser.mode !== 'supabase') return;
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setSyncStatus('offline');
      return;
    }
    if (isSyncingRef.current) {
      pendingSyncRef.current = true;
      return;
    }
    const client = getEnvSupabaseClient();
    if (!client) return;

    isSyncingRef.current = true;
    setSyncStatus('syncing');
    const startVersion = stateVersionRef.current;
    const snapshot = latestStateRef.current;
    try {
      const { merged, error } = await syncWithSupabase(client, authUser.id, {
        profile: snapshot.profile,
        dailyLogs: snapshot.allLogs,
        habits: snapshot.habits,
        deletedHabitIds: snapshot.deletedHabitIds,
        projects: snapshot.projects,
        deletedProjectIds: snapshot.deletedProjectIds,
        kanban: snapshot.kanban,
        deletedKanbanIds: snapshot.deletedKanbanIds,
        arena: snapshot.arena,
      });
      if (error) {
        setSyncStatus('error');
        return;
      }
      if (stateVersionRef.current !== startVersion) {
        pendingSyncRef.current = true;
        return;
      }
      skipNextDebouncedSyncRef.current = true;
      setProfile(merged.profile);
      setAllLogs(merged.dailyLogs);
      setHabits(merged.habits);
      setDeletedHabitIds(merged.deletedHabitIds);
      setProjects(merged.projects);
      setDeletedProjectIds(merged.deletedProjectIds);
      setKanban(merged.kanban);
      setDeletedKanbanIds(merged.deletedKanbanIds);
      setArena(merged.arena);
      setSyncStatus('synced');
      setLastSyncedAt(new Date().toISOString());
    } finally {
      isSyncingRef.current = false;
      if (pendingSyncRef.current) {
        pendingSyncRef.current = false;
        void runSilentSync();
      }
    }
  }, [authUser]);

  // Retry cloud sync automatically when reconnecting online
  useEffect(() => {
    const onOnline = () => {
      if (authUser?.mode === 'supabase') {
        void runSilentSync();
      }
    };
    const onOffline = () => {
      if (authUser?.mode === 'supabase') {
        setSyncStatus('offline');
      }
    };
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, [authUser?.mode, runSilentSync]);

  // Midnight rollover check (every 60s and when tab becomes visible)
  useEffect(() => {
    if (!authUser || hydratedUserId !== authUser.id) return;
    const checkRollover = () => {
      const latestKey = getTodayKey();
      if (latestKey !== todayKey) {
        setTodayKey(latestKey);
        const snap = latestStateRef.current;
        const reset = applyWeeklyResetAndAutoFreeze(snap.profile, snap.allLogs, snap.arena);
        setProfile(reset.profile);
        setAllLogs(reset.logs);
        setArena(reset.arena);
      }
    };
    const intervalId = window.setInterval(checkRollover, 60000);
    const onVisibility = () => {
      if (document.visibilityState === 'visible') checkRollover();
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [authUser, hydratedUserId, todayKey]);

  // Run initial cloud sync once per authenticated Supabase session after local hydration
  useEffect(() => {
    if (!authUser || authUser.mode !== 'supabase' || hydratedUserId !== authUser.id) return;
    if (initialSyncedUserRef.current === authUser.id) return;
    initialSyncedUserRef.current = authUser.id;
    void runSilentSync();
  }, [authUser, hydratedUserId, runSilentSync]);

  // Track local mutations and schedule debounced cloud sync
  useEffect(() => {
    if (!authUser || hydratedUserId !== authUser.id) return;
    if (skipNextDebouncedSyncRef.current) {
      skipNextDebouncedSyncRef.current = false;
      return;
    }
    stateVersionRef.current += 1;
    if (authUser.mode !== 'supabase') return;

    if (syncTimerRef.current) window.clearTimeout(syncTimerRef.current);
    syncTimerRef.current = window.setTimeout(() => {
      syncTimerRef.current = null;
      void runSilentSync();
    }, 1400);
    return () => {
      if (syncTimerRef.current) {
        window.clearTimeout(syncTimerRef.current);
        syncTimerRef.current = null;
      }
    };
  }, [
    allLogs,
    arena,
    authUser,
    deletedHabitIds,
    deletedKanbanIds,
    deletedProjectIds,
    habits,
    hydratedUserId,
    kanban,
    profile,
    projects,
    runSilentSync,
  ]);

  const flushSync = useCallback(async () => {
    if (!authUser || authUser.mode !== 'supabase') return;
    if (syncTimerRef.current) {
      window.clearTimeout(syncTimerRef.current);
      syncTimerRef.current = null;
    }
    await runSilentSync();
  }, [authUser, runSilentSync]);

  // Flush pending sync when hiding tab or navigating away
  useEffect(() => {
    if (!authUser || authUser.mode !== 'supabase') return;
    const flushIfPending = () => {
      if (syncTimerRef.current || pendingSyncRef.current) {
        void flushSync();
      }
    };
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') flushIfPending();
    };
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pagehide', flushIfPending);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pagehide', flushIfPending);
    };
  }, [authUser, flushSync]);

  // Randomized daily chat trigger when user has stalled and is not #1 on the leaderboard
  useEffect(() => {
    if (!authUser) return;
    let timerId: number | null = null;

    const scheduleNext = () => {
      const delayMs = Math.round((8 + Math.random() * 14) * 60 * 1000);
      timerId = window.setTimeout(() => {
        const muted = profile.bad_day_mode || isRivalMuteActive(profile);
        const topBotXp = Math.max(0, ...arena.bots.map((b) => b.weekly_xp));
        const isClimbingOrFirst = profile.weekly_xp > 0 && profile.weekly_xp >= topBotXp;
        const stalledMs = Date.now() - lastProgressAtRef.current;

        const dueHabits = habits.filter((h) => isHabitScheduledForDate(h, todayKey));
        const noHabitsProgressed = dueHabits.every(
          (h) => getHabitProgressOnDate(h, todayLog) === 0
        );
        const hasZeroProgressToday =
          todayLog.top_tasks.every((t) => !t.done) && noHabitsProgressed;

        if (!muted && !isClimbingOrFirst && (stalledMs >= 10 * 60 * 1000 || hasZeroProgressToday)) {
          const { arena: nextArena, newEntry } = maybeGenerateTrashTalk(
            profile,
            arena,
            'idle',
            displayName
          );
          if (newEntry) {
            setArena(nextArena);
            if (!rivalChatOpen) {
              setLatestRivalPopup(newEntry);
            }
          }
        }
        scheduleNext();
      }, delayMs);
    };

    scheduleNext();
    return () => {
      if (timerId !== null) window.clearTimeout(timerId);
    };
  }, [arena, authUser, displayName, habits, profile, rivalChatOpen, todayKey, todayLog]);

  const signIn = useCallback(async (email: string, password: string): Promise<string | null> => {
    const res = await signInAccount(email, password);
    if (res.error) return res.error;
    setAuthUser(res.user);
    return null;
  }, []);

  const signUp = useCallback(
    async (name: string, email: string, password: string) => {
      const res = await signUpAccount(name, email, password);
      if (res.user) {
        setAuthUser(res.user);
      }
      return { error: res.error, notice: res.notice };
    },
    []
  );

  const continueAsGuest = useCallback(() => {
    setAuthUser(continueAsGuestSession());
  }, []);

  const signOut = useCallback(async () => {
    await signOutAccount();
    setAuthUser(null);
    setRivalChatOpen(false);
    setCheckInOpen(false);
    setRankUpEvent(null);
    setScreen('today');
  }, []);

  const commitReward = useCallback(
    (
      baseXp: number,
      baseCoins: number,
      nextLogs: Record<string, DailyLog>,
      nextKanban: KanbanTask[],
      nextHabits: HabitDef[] = habits
    ) => {
      const nowIso = new Date().toISOString();
      const prevRank = getRankForXp(profile.total_xp).current;
      const gainedXp = computeXpGain(baseXp, profile);
      if (gainedXp > 0) {
        lastProgressAtRef.current = Date.now();
      }
      const updatedStreakProf = gainedXp > 0 ? touchActiveStreak(profile) : profile;

      let nextProfile: UserProfile = {
        ...updatedStreakProf,
        total_xp: Math.max(0, updatedStreakProf.total_xp + gainedXp),
        weekly_xp: Math.max(0, updatedStreakProf.weekly_xp + gainedXp),
        coins: Math.max(0, updatedStreakProf.coins + baseCoins),
        updated_at: nowIso,
      };

      const nextRank = getRankForXp(nextProfile.total_xp).current;
      if (gainedXp > 0 && nextRank.id !== prevRank.id && nextRank.minXp > prevRank.minXp) {
        setRankUpEvent({ from: prevRank, to: nextRank });
      }

      const banded = rubberBandBots(arena.bots, nextProfile.weekly_xp);
      let nextArena: ArenaState = {
        ...arena,
        bots: banded.bots,
        updated_at: nowIso,
      };

      if (gainedXp > 0 && banded.overtookUserBot) {
        const res = maybeGenerateTrashTalk(nextProfile, nextArena, 'overtake', displayName);
        nextArena = res.arena;
        if (res.newEntry && !rivalChatOpen) {
          setLatestRivalPopup(res.newEntry);
        }
      }

      const ach = evaluateAchievements(nextProfile, nextLogs, nextKanban, nextArena, nextHabits);
      nextProfile = ach.profile;
      nextArena = ach.arena;

      setProfile(nextProfile);
      setArena(nextArena);

      if (ach.newlyUnlocked.length > 0) {
        toast.success(`Unlocked: ${ach.newlyUnlocked.join(', ')}`);
      }
    },
    [arena, displayName, habits, profile, rivalChatOpen]
  );

  const dismissCheckIn = useCallback(() => {
    if (authUser) dismissCheckInToday(authUser.id, todayKey);
    setCheckInOpen(false);
  }, [authUser, todayKey]);

  const saveTopTasks = useCallback(
    (tasks: TopTask[]) => {
      const nowIso = new Date().toISOString();
      const updatedLog: DailyLog = {
        ...todayLog,
        top_tasks: tasks,
        updated_at: nowIso,
      };
      setAllLogs((prev) => ({ ...prev, [todayKey]: updatedLog }));
      if (authUser) dismissCheckInToday(authUser.id, todayKey);
      setCheckInOpen(false);
      setScreen('today');
      toast.success('Priority tasks locked in for today.');
    },
    [authUser, todayKey, todayLog]
  );

  const toggleTopTask = useCallback(
    (taskId: string) => {
      const target = todayLog.top_tasks.find((t) => t.id === taskId);
      if (!target || !target.title.trim()) return;
      const nextDone = !target.done;
      const nowIso = new Date().toISOString();

      const updatedLog: DailyLog = {
        ...todayLog,
        top_tasks: todayLog.top_tasks.map((t) => (t.id === taskId ? { ...t, done: nextDone } : t)),
        updated_at: nowIso,
      };
      const nextLogs = { ...allLogs, [todayKey]: updatedLog };
      setAllLogs(nextLogs);

      if (nextDone) {
        const gained = computeXpGain(POINTS.TOP_TASK_XP, profile);
        commitReward(POINTS.TOP_TASK_XP, POINTS.TOP_TASK_COINS, nextLogs, kanban);
        toast.success(`+${gained} XP · +${POINTS.TOP_TASK_COINS} Coins`);
      } else {
        commitReward(-POINTS.TOP_TASK_XP, -POINTS.TOP_TASK_COINS, nextLogs, kanban);
      }
    },
    [allLogs, commitReward, kanban, profile, todayKey, todayLog]
  );

  const addHabit = useCallback(
    (data: Omit<HabitDef, 'id' | 'created_at' | 'updated_at'>) => {
      const nowIso = new Date().toISOString();
      const newHabit: HabitDef = {
        ...data,
        id: `hab_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        created_at: nowIso,
        updated_at: nowIso,
      };
      setHabits((prev) => [...prev, newHabit]);
      toast.success(`Created habit "${data.name}"`);
    },
    []
  );

  const updateHabit = useCallback(
    (id: string, data: Omit<HabitDef, 'id' | 'created_at' | 'updated_at'>) => {
      const prevHabit = habits.find((h) => h.id === id);
      if (!prevHabit) return;

      const nowIso = new Date().toISOString();
      const updatedHabit: HabitDef = { ...prevHabit, ...data, updated_at: nowIso };
      const nextHabits = habits.map((h) => (h.id === id ? updatedHabit : h));
      setHabits(nextHabits);

      const currentVal = getHabitProgressOnDate(prevHabit, todayLog);
      const wasDone = currentVal >= getHabitTarget(prevHabit);
      const nextTarget = getHabitTarget(updatedHabit);
      const nextVal =
        updatedHabit.goalType === 'check' ? (currentVal >= nextTarget ? 1 : 0) : currentVal;
      const isNowDone = nextVal >= nextTarget;

      let nextLogs = allLogs;
      if (nextVal !== currentVal) {
        const updatedLog: DailyLog = {
          ...todayLog,
          habit_progress: {
            ...(todayLog.habit_progress ?? {}),
            [id]: nextVal,
          },
          updated_at: nowIso,
        };
        nextLogs = { ...allLogs, [todayKey]: updatedLog };
        setAllLogs(nextLogs);
      }

      if (!wasDone && isNowDone && isHabitScheduledForDate(updatedHabit, todayKey)) {
        commitReward(POINTS.HABIT_XP, POINTS.HABIT_COINS, nextLogs, kanban, nextHabits);
      } else if (wasDone && !isNowDone) {
        commitReward(-POINTS.HABIT_XP, -POINTS.HABIT_COINS, nextLogs, kanban, nextHabits);
      }

      toast.success(`Updated "${data.name}"`);
    },
    [allLogs, commitReward, habits, kanban, todayKey, todayLog]
  );

  const deleteHabit = useCallback((id: string) => {
    setDeletedHabitIds((prev) => Array.from(new Set([...prev, id])));
    setHabits((prev) => prev.filter((h) => h.id !== id));
    toast.success('Habit deleted.');
  }, []);

  const incrementHabit = useCallback(
    (habitId: string, delta: number, dateKey?: string) => {
      const habit = habits.find((h) => h.id === habitId);
      if (!habit) return;
      const targetDate = dateKey ?? todayKey;
      const targetLog = allLogs[targetDate] ?? createDailyLog(targetDate);
      const currentVal = getHabitProgressOnDate(habit, targetLog);
      const nextVal = Math.max(0, currentVal + delta);
      if (nextVal === currentVal) return;

      const target = getHabitTarget(habit);
      const wasDone = currentVal >= target;
      const isNowDone = nextVal >= target;
      const nowIso = new Date().toISOString();

      const updatedLog: DailyLog = {
        ...targetLog,
        habit_progress: {
          ...(targetLog.habit_progress ?? {}),
          [habitId]: nextVal,
        },
        updated_at: nowIso,
      };
      const nextLogs = { ...allLogs, [targetDate]: updatedLog };
      setAllLogs(nextLogs);

      let nextHabits = habits;
      if (targetDate < habit.startDate && nextVal > 0) {
        nextHabits = habits.map((h) =>
          h.id === habitId ? { ...h, startDate: targetDate, updated_at: nowIso } : h
        );
        setHabits(nextHabits);
      }

      if (!wasDone && isNowDone) {
        const gained = computeXpGain(POINTS.HABIT_XP, profile);
        commitReward(POINTS.HABIT_XP, POINTS.HABIT_COINS, nextLogs, kanban, nextHabits);
        toast.success(`+${gained} XP · +${POINTS.HABIT_COINS} Coins`);
      } else if (wasDone && !isNowDone) {
        commitReward(-POINTS.HABIT_XP, -POINTS.HABIT_COINS, nextLogs, kanban, nextHabits);
      }
    },
    [allLogs, commitReward, habits, kanban, profile, todayKey]
  );

  const toggleBadDayMode = useCallback(() => {
    const nextMode = !profile.bad_day_mode;
    const nowIso = new Date().toISOString();
    let nextFreezes = profile.weekly_freezes_left;
    let nextFreezeUsed = todayLog.freeze_used;

    if (nextMode && !todayLog.freeze_used && nextFreezes > 0) {
      nextFreezes -= 1;
      nextFreezeUsed = true;
    }

    const updatedLog: DailyLog = {
      ...todayLog,
      freeze_used: nextFreezeUsed,
      updated_at: nowIso,
    };
    const nextLogs = { ...allLogs, [todayKey]: updatedLog };
    const nextProfile: UserProfile = {
      ...profile,
      bad_day_mode: nextMode,
      weekly_freezes_left: nextFreezes,
      last_active_date: nextMode ? todayKey : profile.last_active_date,
      updated_at: nowIso,
    };

    const ach = evaluateAchievements(nextProfile, nextLogs, kanban, arena, habits);
    setAllLogs(nextLogs);
    setProfile(ach.profile);
    setArena(ach.arena);

    toast(
      nextMode
        ? 'Low-Energy Mode ON. Streak Freeze applied and chats muted.'
        : 'Low-Energy Mode OFF. Welcome back.'
    );
  }, [allLogs, arena, habits, kanban, profile, todayKey, todayLog]);

  const toggleBadDayItem = useCallback(
    (itemId: string) => {
      const nowIso = new Date().toISOString();
      const updatedLog: DailyLog = {
        ...todayLog,
        bad_day_items: todayLog.bad_day_items.map((item) =>
          item.id === itemId ? { ...item, done: !item.done } : item
        ),
        updated_at: nowIso,
      };
      setAllLogs((prev) => ({ ...prev, [todayKey]: updatedLog }));
    },
    [todayKey, todayLog]
  );

  const addProject = useCallback(
    (data: { name: string; description: string; color: string }): string => {
      const nowIso = new Date().toISOString();
      const id = `proj_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const newProj: Project = {
        id,
        name: data.name,
        description: data.description,
        color: data.color,
        created_at: nowIso,
        updated_at: nowIso,
      };
      setProjects((prev) => [...prev, newProj]);
      toast.success(`Created project "${data.name}"`);
      return id;
    },
    []
  );

  const updateProject = useCallback(
    (id: string, data: { name: string; description: string; color: string }) => {
      const nowIso = new Date().toISOString();
      setProjects((prev) =>
        prev.map((p) =>
          p.id === id
            ? { ...p, name: data.name, description: data.description, color: data.color, updated_at: nowIso }
            : p
        )
      );
      toast.success(`Updated "${data.name}"`);
    },
    []
  );

  const deleteProject = useCallback(
    (id: string) => {
      const removedIds = kanban.filter((t) => t.project_key === id).map((t) => t.id);
      if (removedIds.length > 0) {
        setDeletedKanbanIds((prev) => Array.from(new Set([...prev, ...removedIds])));
      }
      setDeletedProjectIds((prev) => Array.from(new Set([...prev, id])));
      setKanban((prev) => prev.filter((t) => t.project_key !== id));
      setProjects((prev) => prev.filter((p) => p.id !== id));
      toast.success('Project deleted.');
    },
    [kanban]
  );

  const addKanbanTask = useCallback(
    (projectKey: ProjectKey, title: string, status: KanbanStatus = 'todo') => {
      const clean = title.trim();
      if (!clean) return;
      const nowIso = new Date().toISOString();
      const next: KanbanTask = {
        id: `kb_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        project_key: projectKey,
        title: clean,
        status,
        rewarded_done: status === 'done',
        sort_order: Date.now(),
        description: '',
        priority: 'medium',
        due_date: null,
        labels: [],
        subtasks: [],
        updated_at: nowIso,
      };
      setKanban((prev) => [...prev, next]);
    },
    []
  );

  const updateKanbanTask = useCallback(
    (taskId: string, patch: Partial<KanbanTask>) => {
      const target = kanban.find((t) => t.id === taskId);
      if (!target) return;
      const nowIso = new Date().toISOString();
      const nextStatus = patch.status ?? target.status;
      const shouldReward = nextStatus === 'done' && !target.rewarded_done;

      const nextKanban = kanban.map((t) =>
        t.id === taskId
          ? {
              ...t,
              ...patch,
              rewarded_done: t.rewarded_done || nextStatus === 'done',
              updated_at: nowIso,
            }
          : t
      );
      setKanban(nextKanban);

      if (shouldReward) {
        const gained = computeXpGain(POINTS.KANBAN_DONE_XP, profile);
        commitReward(POINTS.KANBAN_DONE_XP, POINTS.KANBAN_DONE_COINS, allLogs, nextKanban);
        toast.success(`Task Done! +${gained} XP / +${POINTS.KANBAN_DONE_COINS} Coins`);
      }
    },
    [allLogs, commitReward, kanban, profile]
  );

  const moveKanbanTask = useCallback(
    (taskId: string, nextStatus: KanbanStatus) => {
      updateKanbanTask(taskId, { status: nextStatus });
    },
    [updateKanbanTask]
  );

  const deleteKanbanTask = useCallback(
    (taskId: string) => {
      const deletedTask = kanban.find((t) => t.id === taskId);
      if (!deletedTask) return;
      setDeletedKanbanIds((prev) => Array.from(new Set([...prev, taskId])));
      setKanban((prev) => prev.filter((t) => t.id !== taskId));

      toast(`Deleted "${deletedTask.title}"`, {
        action: {
          label: 'Undo',
          onClick: () => {
            setDeletedKanbanIds((prev) => prev.filter((id) => id !== taskId));
            setKanban((prev) => [...prev, { ...deletedTask, updated_at: new Date().toISOString() }]);
          },
        },
      });
    },
    [kanban]
  );

  const buyShopItem = useCallback(
    (itemId: string) => {
      const item = SHOP_ITEMS.find((i) => i.id === itemId);
      if (!item) return;

      if (item.kind === 'theme' && item.themeId && arena.purchased_themes.includes(item.themeId)) {
        setProfile((prev) => ({
          ...prev,
          active_theme: item.themeId!,
          updated_at: new Date().toISOString(),
        }));
        toast.success(`Switched to ${item.title}`);
        return;
      }

      if (item.kind === 'freeze' && profile.weekly_freezes_left >= SHOP_LIMITS.MAX_FREEZES_HELD) {
        toast.error(`Freeze cap reached (max ${SHOP_LIMITS.MAX_FREEZES_HELD} held). Save freezes for emergencies.`);
        return;
      }
      if (item.kind === 'boost' && isBoostActive(profile)) {
        toast.error('2x XP Boost is already active. Wait for it to expire.');
        return;
      }
      if (item.kind === 'mute' && !profile.bad_day_mode && isRivalMuteActive(profile)) {
        toast.error('Chats are already muted. Cannot stack passes.');
        return;
      }
      if (
        item.kind === 'joy' &&
        (profile.vouchers ?? []).some((v) => !v.used && v.title === item.title)
      ) {
        toast.error('Use your existing voucher before redeeming another.');
        return;
      }

      if (profile.coins < item.price) {
        toast.error(`Need ${item.price - profile.coins} more Coins.`);
        return;
      }

      const now = Date.now();
      const nowIso = new Date(now).toISOString();
      const nextProfile: UserProfile = {
        ...profile,
        coins: profile.coins - item.price,
        updated_at: nowIso,
      };
      let nextArena = { ...arena };

      if (item.kind === 'freeze') {
        nextProfile.weekly_freezes_left += 1;
        toast.success('Purchased +1 Streak Freeze.');
      } else if (item.kind === 'boost') {
        nextProfile.xp_boost_until = new Date(now + 24 * 3600 * 1000).toISOString();
        toast.success('2x XP Boost active for 24h.');
      } else if (item.kind === 'mute') {
        nextProfile.mute_rivals_until = new Date(now + 24 * 3600 * 1000).toISOString();
        toast.success('Chats muted for 24 hours.');
      } else if (item.kind === 'theme' && item.themeId) {
        nextProfile.active_theme = item.themeId;
        nextArena = {
          ...arena,
          purchased_themes: Array.from(new Set([...arena.purchased_themes, item.themeId])),
          updated_at: nowIso,
        };
        toast.success(`Unlocked and applied ${item.title}.`);
      } else if (item.kind === 'joy') {
        const voucher: RewardVoucher = {
          id: `vc_${now}`,
          title: item.title,
          price: item.price,
          redeemed_at: nowIso,
          used: false,
        };
        nextProfile.vouchers = [voucher, ...(profile.vouchers ?? [])];
        toast.success('Voucher added to My Reward Vouchers!');
      }

      setProfile(nextProfile);
      setArena(nextArena);
    },
    [arena, profile]
  );

  const updateCustomReward = useCallback((title: string, price: number) => {
    const cleanPrice = Math.max(10, Math.min(5000, Math.round(price) || 50));
    setProfile((prev) => ({
      ...prev,
      custom_reward_title: title,
      custom_reward_price: cleanPrice,
      updated_at: new Date().toISOString(),
    }));
  }, []);

  const redeemCustomReward = useCallback(() => {
    const price = profile.custom_reward_price;
    const cleanTitle = profile.custom_reward_title.trim();
    if (!cleanTitle) {
      toast.error('Add a reward title first.');
      return;
    }
    if ((profile.vouchers ?? []).some((v) => !v.used && v.title === cleanTitle)) {
      toast.error('Use your current custom reward voucher before redeeming another.');
      return;
    }
    if (profile.coins < price) {
      toast.error(`Need ${price - profile.coins} more Coins.`);
      return;
    }
    const nowIso = new Date().toISOString();
    const voucher: RewardVoucher = {
      id: `vc_${Date.now()}`,
      title: cleanTitle,
      price,
      redeemed_at: nowIso,
      used: false,
    };
    setProfile((prev) => ({
      ...prev,
      coins: prev.coins - price,
      vouchers: [voucher, ...(prev.vouchers ?? [])],
      updated_at: nowIso,
    }));
    toast.success(`Voucher created: ${voucher.title}`);
  }, [profile.coins, profile.custom_reward_price, profile.custom_reward_title, profile.vouchers]);

  const toggleVoucherUsed = useCallback((voucherId: string) => {
    setProfile((prev) => ({
      ...prev,
      vouchers: (prev.vouchers ?? []).map((v) =>
        v.id === voucherId ? { ...v, used: !v.used } : v
      ),
      updated_at: new Date().toISOString(),
    }));
  }, []);

  const setTheme = useCallback(
    (theme: ThemeId) => {
      if (!arena.purchased_themes.includes(theme)) {
        toast.error('Unlock this theme in the Arena Shop first.');
        return;
      }
      setProfile((prev) => ({
        ...prev,
        active_theme: theme,
        updated_at: new Date().toISOString(),
      }));
    },
    [arena.purchased_themes]
  );

  const updateDisplayName = useCallback((name: string) => {
    setProfile((prev) => ({
      ...prev,
      display_name: name.trim(),
      updated_at: new Date().toISOString(),
    }));
  }, []);

  const openRivalChat = useCallback(() => {
    setRivalChatOpen(true);
    setLatestRivalPopup(null);
    setArena((prev) => {
      const hasUnread = prev.trash_talk_log.some((m) => m.read !== true);
      if (!hasUnread) return prev;
      return {
        ...prev,
        trash_talk_log: prev.trash_talk_log.map((m) => ({ ...m, read: true })),
        updated_at: new Date().toISOString(),
      };
    });
  }, []);

  const closeRivalChat = useCallback(() => {
    setRivalChatOpen(false);
  }, []);

  const triggerRivalCheck = useCallback(
    (botId?: string) => {
      const res = maybeGenerateTrashTalk(profile, arena, 'idle', displayName, botId);
      if (res.newEntry) {
        setArena({
          ...res.arena,
          trash_talk_log: res.arena.trash_talk_log.map((m) =>
            rivalChatOpen ? { ...m, read: true } : m
          ),
        });
      }
    },
    [arena, displayName, profile, rivalChatOpen]
  );

  const sendRivalReply = useCallback(
    (text: string, kind: 'watch_me' | 'five_mins' | 'muted', botId?: string) => {
      setArena((prev) => appendReplyExchange(prev, text, kind, displayName, botId));
    },
    [displayName]
  );

  // Focus timer wall-clock ticker
  useEffect(() => {
    if (!focusTimer.running || !focusTimer.endsAtMs) return;
    const tick = () => {
      const remaining = Math.max(0, Math.ceil((focusTimer.endsAtMs! - Date.now()) / 1000));
      if (remaining <= 0) {
        setFocusTimer((prev) => ({
          ...prev,
          running: false,
          endsAtMs: null,
          remainingSec: prev.durationSec,
        }));
        const snap = latestStateRef.current;
        const gained = computeXpGain(POINTS.FOCUS_SESSION_XP, snap.profile);
        commitReward(
          POINTS.FOCUS_SESSION_XP,
          POINTS.FOCUS_SESSION_COINS,
          snap.allLogs,
          snap.kanban,
          snap.habits
        );
        celebrateSoft();
        toast.success(`Focus session complete! +${gained} XP · +${POINTS.FOCUS_SESSION_COINS} Coins`);
      } else {
        setFocusTimer((prev) =>
          prev.remainingSec === remaining ? prev : { ...prev, remainingSec: remaining }
        );
      }
    };
    tick();
    const id = window.setInterval(tick, 500);
    return () => window.clearInterval(id);
  }, [commitReward, focusTimer.endsAtMs, focusTimer.running]);

  const selectFocusPreset = useCallback((mins: 15 | 25 | 50) => {
    const secs = mins * 60;
    setFocusTimer({
      presetMinutes: mins,
      durationSec: secs,
      remainingSec: secs,
      running: false,
      endsAtMs: null,
    });
  }, []);

  const startFocusTimer = useCallback(() => {
    setFocusTimer((prev) => {
      if (prev.running) return prev;
      const secs = prev.remainingSec > 0 ? prev.remainingSec : prev.durationSec;
      return {
        ...prev,
        remainingSec: secs,
        running: true,
        endsAtMs: Date.now() + secs * 1000,
      };
    });
  }, []);

  const pauseFocusTimer = useCallback(() => {
    setFocusTimer((prev) => {
      if (!prev.running) return prev;
      const remaining = prev.endsAtMs
        ? Math.max(1, Math.ceil((prev.endsAtMs - Date.now()) / 1000))
        : prev.remainingSec;
      return {
        ...prev,
        running: false,
        endsAtMs: null,
        remainingSec: remaining,
      };
    });
  }, []);

  const resetFocusTimer = useCallback(() => {
    setFocusTimer((prev) => ({
      ...prev,
      running: false,
      endsAtMs: null,
      remainingSec: prev.durationSec,
    }));
  }, []);

  const importGuestData = useCallback(() => {
    if (!authUser || !guestMigrationData) return;
    const snap = latestStateRef.current;
    const merged = mergeGuestIntoAccount(
      guestMigrationData,
      {
        profile: snap.profile,
        dailyLogs: snap.allLogs,
        habits: snap.habits,
        projects: snap.projects,
        kanban: snap.kanban,
        arena: snap.arena,
      },
      authUser.id
    );
    setProfile(merged.profile);
    setAllLogs(merged.dailyLogs);
    setHabits(merged.habits);
    setProjects(merged.projects);
    setKanban(merged.kanban);
    setArena(merged.arena);
    clearGuestData();
    setGuestMigrationData(null);
    toast.success('Guest workspace imported into your account!');
  }, [authUser, guestMigrationData]);

  const dismissGuestMigration = useCallback(() => {
    setGuestMigrationData(null);
  }, []);

  const exportWorkspaceJson = useCallback(() => {
    const snap = latestStateRef.current;
    const payload = buildWorkspaceBackup({
      profile: snap.profile,
      dailyLogs: snap.allLogs,
      habits: snap.habits,
      projects: snap.projects,
      kanban: snap.kanban,
      arena: snap.arena,
    });
    return JSON.stringify(payload, null, 2);
  }, []);

  const importWorkspaceJson = useCallback(
    (raw: string): { ok: boolean; error?: string } => {
      const res = parseWorkspaceBackup(raw);
      if (!res.payload) {
        return { ok: false, error: res.error ?? 'Invalid backup file.' };
      }
      const d = res.payload.data;
      const targetUid = authUser?.id ?? d.profile.user_id ?? 'guest';
      const nowIso = new Date().toISOString();
      setProfile({ ...d.profile, user_id: targetUid, updated_at: nowIso });
      setAllLogs(d.dailyLogs);
      setHabits(d.habits);
      setProjects(d.projects);
      setKanban(d.kanban);
      setArena({ ...d.arena, updated_at: nowIso });
      setDeletedHabitIds([]);
      setDeletedProjectIds([]);
      setDeletedKanbanIds([]);
      toast.success('Workspace backup restored.');
      return { ok: true };
    },
    [authUser?.id]
  );

  return (
    <AppContext.Provider
      value={{
        authUser,
        authLoading,
        signIn,
        signUp,
        continueAsGuest,
        signOut,
        screen,
        setScreen,
        profile,
        displayName,
        todayLog,
        allLogs,
        habits,
        projects,
        kanban,
        arena,
        checkInOpen,
        setCheckInOpen,
        dismissCheckIn,
        rankUpEvent,
        clearRankUpEvent: () => setRankUpEvent(null),
        rivalChatOpen,
        openRivalChat,
        closeRivalChat,
        unreadRivalCount,
        totalChatCount,
        latestRivalPopup,
        dismissRivalPopup: () => setLatestRivalPopup(null),
        saveTopTasks,
        toggleTopTask,
        addHabit,
        updateHabit,
        deleteHabit,
        incrementHabit,
        syncStatus,
        lastSyncedAt,
        flushSync,
        guestMigrationData,
        importGuestData,
        dismissGuestMigration,
        focusTimer,
        selectFocusPreset,
        startFocusTimer,
        pauseFocusTimer,
        resetFocusTimer,
        exportWorkspaceJson,
        importWorkspaceJson,
        toggleBadDayMode,
        toggleBadDayItem,
        addProject,
        updateProject,
        deleteProject,
        addKanbanTask,
        updateKanbanTask,
        moveKanbanTask,
        deleteKanbanTask,
        buyShopItem,
        updateCustomReward,
        redeemCustomReward,
        toggleVoucherUsed,
        setTheme,
        updateDisplayName,
        triggerRivalCheck,
        sendRivalReply,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
