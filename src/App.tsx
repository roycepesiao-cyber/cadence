import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { MotionConfig, motion } from 'framer-motion';
import { Toaster, toast } from 'sonner';
import { AuthScreen } from './components/AuthScreen';
import { BottomNav } from './components/BottomNav';
import { CadenceLogo } from './components/CadenceLogo';
import { DailyCheckInModal } from './components/DailyCheckInModal';
import { GuestMigrationModal } from './components/GuestMigrationModal';
import { HeaderBar } from './components/HeaderBar';
import { RankUpModal } from './components/RankUpModal';
import { RivalChatDrawer } from './components/RivalChatDrawer';
import { AppearanceMode, SettingsModal } from './components/SettingsModal';
import { SidebarNav } from './components/SidebarNav';
import { AppProvider, useApp } from './context/AppContext';
import { getMuteNotice } from './lib/rivalEngine';
import { TodayView } from './screens/TodayView';
import { ScreenId } from './types/cadence';

const ProjectsScreen = lazy(() =>
  import('./screens/ProjectsScreen').then((m) => ({ default: m.ProjectsScreen }))
);
const ArenaScreen = lazy(() =>
  import('./screens/ArenaScreen').then((m) => ({ default: m.ArenaScreen }))
);
const ProfileScreen = lazy(() =>
  import('./screens/ProfileScreen').then((m) => ({ default: m.ProfileScreen }))
);

const APPEARANCE_KEY = 'cadence_appearance_v1';

const SHORTCUT_SCREENS: Record<string, ScreenId> = {
  '1': 'today',
  '2': 'projects',
  '3': 'arena',
  '4': 'profile',
};

function loadAppearance(): AppearanceMode {
  try {
    const raw = localStorage.getItem(APPEARANCE_KEY);
    if (raw === 'light' || raw === 'dark' || raw === 'system') return raw;
  } catch {
    // ignore storage failures
  }
  return 'system';
}

function CadenceShell() {
  const {
    authUser,
    authLoading,
    signIn,
    signUp,
    continueAsGuest,
    screen,
    setScreen,
    profile,
    displayName,
    todayLog,
    projects,
    kanban,
    arena,
    checkInOpen,
    saveTopTasks,
    dismissCheckIn,
    rankUpEvent,
    clearRankUpEvent,
    rivalChatOpen,
    openRivalChat,
    closeRivalChat,
    latestRivalPopup,
    dismissRivalPopup,
    triggerRivalCheck,
    sendRivalReply,
    guestMigrationData,
    importGuestData,
    dismissGuestMigration,
    flushSync,
  } = useApp();

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [appearance, setAppearance] = useState<AppearanceMode>(() => loadAppearance());
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 768px)').matches : true
  );
  const skipNextScreenAnimRef = useRef(false);

  const handleSelectScreen = useCallback(
    (next: ScreenId, instant = false) => {
      skipNextScreenAnimRef.current = instant;
      setScreen(next);
    },
    [setScreen]
  );

  useEffect(() => {
    try {
      localStorage.setItem(APPEARANCE_KEY, appearance);
    } catch {
      // ignore storage failures
    }
    const root = document.documentElement;
    if (appearance === 'system') {
      root.removeAttribute('data-appearance');
    } else {
      root.setAttribute('data-appearance', appearance);
    }
  }, [appearance]);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    skipNextScreenAnimRef.current = false;
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [screen]);

  useEffect(() => {
    const onSwUpdate = () => {
      toast('New version ready', {
        id: 'sw-update',
        duration: Infinity,
        action: {
          label: 'Refresh',
          onClick: () => {
            void flushSync().finally(() => window.location.reload());
          },
        },
      });
    };
    window.addEventListener('cadence:sw-update', onSwUpdate);
    return () => window.removeEventListener('cadence:sw-update', onSwUpdate);
  }, [flushSync]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!authUser) return;
      if ((e.metaKey || e.ctrlKey) && e.key === ',') {
        e.preventDefault();
        setSettingsOpen((prev) => !prev);
        return;
      }
      if (e.altKey && !e.metaKey && !e.ctrlKey && SHORTCUT_SCREENS[e.key]) {
        const target = e.target as HTMLElement | null;
        if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
        e.preventDefault();
        handleSelectScreen(SHORTCUT_SCREENS[e.key], true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [authUser, handleSelectScreen]);

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bg text-ink">
        <div className="flex flex-col items-center gap-3">
          <CadenceLogo className="h-12 w-12 animate-pulse" />
          <p className="text-[13px] font-semibold text-subink">Loading Cadence...</p>
        </div>
      </div>
    );
  }

  if (!authUser) {
    return <AuthScreen onSignIn={signIn} onSignUp={signUp} onContinueAsGuest={continueAsGuest} />;
  }

  const muteNotice = getMuteNotice(profile);

  return (
    <>
      <div vaul-drawer-wrapper="" className="flex min-h-screen bg-bg text-ink">
        <SidebarNav
          onOpenSettings={() => setSettingsOpen(true)}
          onSelectScreen={(s) => handleSelectScreen(s, false)}
        />

        <div className="flex min-w-0 flex-1 flex-col">
          <HeaderBar onOpenSettings={() => setSettingsOpen(true)} />

          <main className="flex-1 px-4 pb-[calc(6.5rem+env(safe-area-inset-bottom))] pt-5 sm:px-6 md:px-10 md:py-10">
            <motion.div
              key={screen}
              initial={skipNextScreenAnimRef.current ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.14, ease: [0.23, 1, 0.32, 1] }}
            >
              {screen === 'today' && <TodayView />}
              {screen !== 'today' && (
                <Suspense
                  fallback={
                    <div className="mx-auto max-w-2xl py-16 text-center text-[13px] font-semibold text-subink">
                      Loading view...
                    </div>
                  }
                >
                  {screen === 'projects' && <ProjectsScreen />}
                  {screen === 'arena' && <ArenaScreen />}
                  {screen === 'profile' && (
                    <ProfileScreen onOpenSettings={() => setSettingsOpen(true)} />
                  )}
                </Suspense>
              )}
            </motion.div>
          </main>
        </div>

        <BottomNav onSelectScreen={(s) => handleSelectScreen(s, false)} />
      </div>

      <DailyCheckInModal
        open={checkInOpen}
        displayName={displayName}
        initialTasks={todayLog.top_tasks}
        projectTasks={kanban}
        projects={projects}
        onSave={saveTopTasks}
        onSkip={dismissCheckIn}
      />

      <RankUpModal event={rankUpEvent} onClose={clearRankUpEvent} />

      <RivalChatDrawer
        open={rivalChatOpen}
        onOpen={openRivalChat}
        onClose={closeRivalChat}
        messages={arena.trash_talk_log}
        bots={arena.bots}
        muteNotice={muteNotice}
        popupEntry={latestRivalPopup}
        onDismissPopup={dismissRivalPopup}
        onPingRivals={triggerRivalCheck}
        onSendReply={sendRivalReply}
      />

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        appearance={appearance}
        onChangeAppearance={setAppearance}
      />

      <GuestMigrationModal
        guestData={guestMigrationData}
        onImport={importGuestData}
        onDismiss={dismissGuestMigration}
      />

      <Toaster
        theme={appearance}
        position={isDesktop ? 'top-right' : 'bottom-center'}
        closeButton
        offset={24}
        mobileOffset={{ bottom: 92, left: 16, right: 16 }}
        toastOptions={{
          style: {
            background: 'rgb(var(--elevated-rgb))',
            color: 'rgb(var(--text-rgb))',
            border: '1px solid var(--separator)',
            borderRadius: '14px',
            fontFamily: 'inherit',
          },
        }}
      />
    </>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AppProvider>
        <CadenceShell />
      </AppProvider>
    </MotionConfig>
  );
}
