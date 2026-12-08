import { useCallback, useEffect, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import { AccountPanel } from './components/AccountPanel';
import { ArenaHub } from './components/ArenaHub';
import { CardExplorer } from './components/CardExplorer';
import { ErrorBoundary } from './components/ErrorBoundary';
import { MarketAndBreeding } from './components/MarketAndBreeding';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallButton';
import { ScenicBackdrop } from './components/ScenicBackdrop';
import {
  createDefaultSave,
  loadOrCreateCloudProfile,
  saveCloudProfile,
  signInWithGoogle,
  signOutAccount,
  subscribeToAuth,
  testFirestoreConnection,
} from './services/firebaseService';
import type { AppSection, PlayerSave } from './types/bibo';
import { BGM_TRACKS, bgm, type BgmMode } from './utils/bgm';
import { cleanBibo } from './utils/saveCode';
import { sound } from './utils/sound';

const LOCAL_STORAGE_KEY = 'bibo-unified-v1';

function loadLocalSave(): PlayerSave {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      const ownRaw = Array.isArray(parsed.own) ? parsed.own : [];
      const own = ownRaw.slice(0, 60).map((item, idx) => cleanBibo(item, idx + 1));
      if (own.length > 0) {
        const pot = Math.max(0, Number(parsed.pot) | 0);
        const tro = Math.max(0, Number(parsed.tro) | 0);
        const best = Math.max(0, Number(parsed.best) | 0);
        const isUntouchedStarter =
          pot === 200 &&
          tro === 0 &&
          best === 0 &&
          own.length === 3 &&
          own.every((b) => b.id >= 1 && b.id <= 3 && b.br === 0);
        const normalizedOwn = isUntouchedStarter
          ? own.map((b) => ({
              ...b,
              p: {
                horn: b.cl,
                mouth: b.cl,
                back: b.cl,
                tail: b.cl,
                eyes: b.cl,
                ears: b.cl,
              },
            }))
          : own;

        return {
          uid: String(parsed.uid || 'local-guest'),
          displayName: String(parsed.displayName || 'Trainer').slice(0, 24),
          pot,
          tro,
          best,
          nextId: Math.max(1, Number(parsed.nextId) | 0 || normalizedOwn.length + 1),
          own: normalizedOwn,
          selectedTeam: Array.isArray(parsed.selectedTeam)
            ? parsed.selectedTeam.map((n) => Number(n) | 0).slice(0, 3)
            : normalizedOwn.length >= 3
            ? [0, 1, 2]
            : [],
          formationPos:
            Array.isArray(parsed.formationPos) && parsed.formationPos.length === 3
              ? parsed.formationPos.map((n) => Math.max(0, Math.min(6, Number(n) | 0)))
              : [6, 4, 1],
          t: Number(parsed.t) | 0 || Date.now(),
        };
      }
    }
  } catch {
    // Fallback to default starter save
  }
  return createDefaultSave('local-guest', 'Trainer');
}

function persistLocalSave(save: PlayerSave) {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(save));
  } catch {
    // Storage quota full or disabled
  }
}

export default function App() {
  const [section, setSection] = useState<AppSection>('arena');
  const [inBattle, setInBattle] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [save, setSave] = useState<PlayerSave>(() => loadLocalSave());
  const [dark, setDark] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
  });
  const [muted, setMuted] = useState(false);
  const [bgmMode, setBgmMode] = useState<BgmMode>(() => bgm.getMode());
  const [, setBgmTick] = useState(0);
  const saveTimerRef = useRef<number | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
  }, [dark]);

  useEffect(() => {
    return bgm.subscribe(() => {
      setBgmMode(bgm.getMode());
      setBgmTick((t) => t + 1);
    });
  }, []);

  useEffect(() => {
    bgm.setSoundMuted(muted);
  }, [muted]);

  useEffect(() => {
    if (inBattle) return;
    if (section === 'market') {
      bgm.setAutoTrack('market');
    } else if (section === 'cards' || section === 'account') {
      bgm.setAutoTrack('codex');
    } else {
      bgm.setAutoTrack('haven');
    }
  }, [section, inBattle]);

  useEffect(() => {
    testFirestoreConnection();
    const unsub = subscribeToAuth(async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (nextUser) {
        try {
          const localCurrent = loadLocalSave();
          const cloudProfile = await loadOrCreateCloudProfile(nextUser, localCurrent);
          setSave(cloudProfile);
          persistLocalSave(cloudProfile);
        } catch (err) {
          console.error('Failed loading cloud profile:', err);
        }
      }
    });
    return unsub;
  }, []);

  const handleUpdateSave = useCallback(
    (next: PlayerSave) => {
      setSave(next);
      persistLocalSave(next);
      if (user && next.uid === user.uid) {
        if (saveTimerRef.current) {
          window.clearTimeout(saveTimerRef.current);
        }
        saveTimerRef.current = window.setTimeout(() => {
          saveCloudProfile(next).catch((err) => {
            console.error('Failed saving cloud profile:', err);
          });
        }, 600);
      }
    },
    [user]
  );

  const handleSignIn = async () => {
    const signedUser = await signInWithGoogle();
    const cloudProfile = await loadOrCreateCloudProfile(signedUser, save);
    setSave(cloudProfile);
    persistLocalSave(cloudProfile);
  };

  const handleSignOut = async () => {
    await signOutAccount();
    const localGuest = createDefaultSave('local-guest', 'Trainer');
    setSave(localGuest);
    persistLocalSave(localGuest);
  };

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col relative">
        <ScenicBackdrop arenaMode={section === 'arena' && inBattle} dark={dark} />

        {/* Clean 3-Zone Top Bar */}
        <header className="sticky top-0 z-30 bg-[#FFF6E5]/90 dark:bg-[#2a1a5e]/90 backdrop-blur-md border-b-[3px] border-[#4B2E83]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-8">
            {/* Zone 1: Brand Title */}
            <button
              type="button"
              onClick={() => setSection('arena')}
              className="font-display font-bold text-xl tracking-tight text-[#4B2E83] dark:text-[#FFF6E5] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Bibo Arena
            </button>

            {/* Zone 2: Navigation Links */}
            <nav className="flex items-center gap-4 sm:gap-6 overflow-x-auto">
              {(
                [
                  ['arena', 'Battle'],
                  ['market', 'Market & Lab'],
                  ['cards', 'Cards'],
                  ['account', 'Account'],
                ] as const
              ).map(([id, label]) => {
                const active = section === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setSection(id)}
                    className={`text-sm font-bold whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                      active
                        ? 'border-[#FF7BB5] text-[#4B2E83] dark:text-[#FFA630]'
                        : 'border-transparent text-[#4B2E83]/75 dark:text-[#FFF6E5]/75 hover:text-[#4B2E83] dark:hover:text-white'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </nav>

            {/* Zone 3: Single Primary Action */}
            <div className="shrink-0">
              {user ? (
                <button
                  type="button"
                  onClick={() => setSection('account')}
                  className="px-4 py-1.5 rounded-xl bg-[#FFA630] text-[#4B2E83] font-bold text-xs sm:text-sm border-2 border-[#4B2E83] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {save.displayName}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    if (authReady) {
                      handleSignIn().catch(() => setSection('account'));
                    } else {
                      setSection('account');
                    }
                  }}
                  className="px-4 py-1.5 rounded-xl bg-[#FFA630] text-[#4B2E83] font-bold text-xs sm:text-sm border-2 border-[#4B2E83] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Sign In
                </button>
              )}
            </div>
          </div>
        </header>

        {/* Workspace Toolbar (Install, Music, Sound & Sky controls outside the top bar) */}
        {!inBattle && (
          <div className="max-w-6xl mx-auto w-full px-4 pt-3 flex flex-wrap items-center justify-end gap-2">
            <PWAInstallButton />
            <label className="sr-only" htmlFor="bgm-track-select">
              Background Music
            </label>
            <select
              id="bgm-track-select"
              value={bgmMode}
              onChange={(e) => {
                bgm.setMode(e.target.value as BgmMode);
              }}
              aria-label="Background Music Track"
              className="px-2.5 py-1 rounded-lg bg-[#FFF6E5]/85 dark:bg-[#2a1a5e]/85 border-2 border-[#4B2E83] text-xs font-bold cursor-pointer whitespace-nowrap shrink-0"
            >
              <option value="auto">
                🎵 Auto ({bgm.getTrackMeta(bgm.getAutoTrack()).label})
              </option>
              {BGM_TRACKS.map((track) => (
                <option key={track.id} value={track.id}>
                  🎵 {track.label}
                </option>
              ))}
              <option value="off">🎵 Music: Off</option>
            </select>
            <button
              type="button"
              onClick={() => {
                const nextMuted = !muted;
                sound.muted = nextMuted;
                bgm.setSoundMuted(nextMuted);
                if (!nextMuted) bgm.unlockAndSync();
                setMuted(nextMuted);
              }}
              className="px-3 py-1 rounded-lg bg-[#FFF6E5]/85 dark:bg-[#2a1a5e]/85 border-2 border-[#4B2E83] text-xs font-bold cursor-pointer whitespace-nowrap shrink-0"
            >
              {muted ? 'Sound: Off' : 'Sound: On'}
            </button>
            <button
              type="button"
              onClick={() => setDark((d) => !d)}
              className="px-3 py-1 rounded-lg bg-[#FFF6E5]/85 dark:bg-[#2a1a5e]/85 border-2 border-[#4B2E83] text-xs font-bold cursor-pointer whitespace-nowrap shrink-0"
            >
              {dark ? 'Day Sky' : 'Night Sky'}
            </button>
          </div>
        )}

        {/* Active Section */}
        <main className="flex-1 flex flex-col">
          {section === 'arena' && (
            <ArenaHub
              user={user}
              save={save}
              onUpdateSave={handleUpdateSave}
              onGoToMarket={() => setSection('market')}
              onBattleStateChange={setInBattle}
            />
          )}

          {section === 'market' && (
            <MarketAndBreeding save={save} onUpdateSave={handleUpdateSave} />
          )}

          {section === 'cards' && <CardExplorer />}

          {section === 'account' && (
            <AccountPanel
              user={user}
              authReady={authReady}
              save={save}
              onSignIn={handleSignIn}
              onSignOut={handleSignOut}
              onUpdateSave={handleUpdateSave}
              onNavigate={(tab) => setSection(tab)}
            />
          )}
        </main>
        <OfflineIndicator />
      </div>
    </ErrorBoundary>
  );
}
