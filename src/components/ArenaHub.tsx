import React, { useEffect, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import { FORMATION_PRESETS, SLOTS } from '../data/biboCatalog';
import {
  fetchLeaderboard,
  joinArenaQueue,
  leaveArenaQueue,
  recordArenaResult,
  subscribeArenaQueue,
} from '../services/firebaseService';
import type {
  Bibo,
  BattleMode,
  BuffDurationRules,
  LadderEntry,
  OpponentInfo,
  PlayerSave,
} from '../types/bibo';
import {
  BUFF_RULE_PRESETS,
  getAdventureStageName,
  loadBuffRules,
  saveBuffRules,
} from '../utils/battleEngine';
import { BiboAvatar, BiboInspectorModal, BiboTile } from './BiboCardVisual';
import { BattleStage } from './BattleStage';

interface ArenaHubProps {
  user: User | null;
  save: PlayerSave;
  onUpdateSave: (next: PlayerSave) => void;
  onGoToMarket: () => void;
  onBattleStateChange: (inBattle: boolean) => void;
}

type ArenaScreen = 'lobby' | 'formation' | 'queue' | 'leaderboard' | 'battle';

export const ArenaHub: React.FC<ArenaHubProps> = ({
  user,
  save,
  onUpdateSave,
  onGoToMarket,
  onBattleStateChange,
}) => {
  const [screen, setScreen] = useState<ArenaScreen>('lobby');
  const [mode, setMode] = useState<BattleMode>('adv');
  const [stage, setStage] = useState<number>(Math.max(1, save.best || 1));
  const [swapIdx, setSwapIdx] = useState<number>(-1);
  const [arenaName, setArenaName] = useState<string>(
    save.displayName.replace(/[^\w ]/g, '').slice(0, 12) || 'Trainer'
  );
  const [opponent, setOpponent] = useState<OpponentInfo | null>(null);
  const [battleKey, setBattleKey] = useState(0);
  const [inspectedBibo, setInspectedBibo] = useState<Bibo | null>(null);
  const [buffRules, setBuffRules] = useState<BuffDurationRules>(() => loadBuffRules());
  const [showBuffRules, setShowBuffRules] = useState(false);

  const updateBuffRules = (next: BuffDurationRules) => {
    setBuffRules(next);
    saveBuffRules(next);
  };

  // Online queue state
  const [searching, setSearching] = useState(false);
  const [timeLeft, setTimeLeft] = useState(20);
  const [queueNote, setQueueNote] = useState('');
  const unsubQueueRef = useRef<(() => void) | null>(null);
  const timerRef = useRef<number | null>(null);

  // Leaderboard state
  const [ladder, setLadder] = useState<LadderEntry[]>([]);
  const [ladderLoading, setLadderLoading] = useState(false);
  const [ladderError, setLadderError] = useState('');

  useEffect(() => {
    onBattleStateChange(screen === 'battle');
  }, [screen, onBattleStateChange]);

  const stopQueueSearch = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (unsubQueueRef.current) {
      unsubQueueRef.current();
      unsubQueueRef.current = null;
    }
    setSearching(false);
    if (user) {
      leaveArenaQueue().catch(() => {});
    }
  };

  useEffect(() => {
    return () => {
      stopQueueSearch();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleTeamMember = (idx: number) => {
    const exists = save.selectedTeam.includes(idx);
    let nextTeam: number[];
    if (exists) {
      nextTeam = save.selectedTeam.filter((x) => x !== idx);
    } else if (save.selectedTeam.length < 3) {
      nextTeam = [...save.selectedTeam, idx];
    } else {
      return;
    }
    onUpdateSave({
      ...save,
      selectedTeam: nextTeam,
      t: Date.now(),
    });
  };

  const handleSlotClick = (slotIdx: number) => {
    const unitAtSlot = save.formationPos.indexOf(slotIdx);
    if (swapIdx < 0) {
      if (unitAtSlot >= 0) setSwapIdx(unitAtSlot);
      return;
    }
    if (unitAtSlot === swapIdx) {
      setSwapIdx(-1);
      return;
    }
    const nextPos = save.formationPos.slice();
    if (unitAtSlot >= 0) {
      const tmp = nextPos[swapIdx];
      nextPos[swapIdx] = nextPos[unitAtSlot];
      nextPos[unitAtSlot] = tmp;
    } else {
      nextPos[swapIdx] = slotIdx;
    }
    setSwapIdx(-1);
    onUpdateSave({
      ...save,
      formationPos: nextPos,
      t: Date.now(),
    });
  };

  const startOnlineSearch = async () => {
    const cleanName = arenaName.replace(/[^\w ]/g, '').trim().slice(0, 12) || 'Trainer';
    setArenaName(cleanName);
    setOpponent(null);
    setSearching(true);
    setTimeLeft(20);

    const launchBattle = (matchedOpp: OpponentInfo | null) => {
      stopQueueSearch();
      setOpponent(matchedOpp);
      setBattleKey((k) => k + 1);
      setScreen('battle');
    };

    timerRef.current = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          launchBattle(null);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    if (!user) {
      setQueueNote('Playing as local guest — a Practice Bot will join when the countdown ends, or click "Fight Bot Now".');
      return;
    }

    setQueueNote('Joining online Arena matchmaking queue...');
    try {
      const teamBibos = save.selectedTeam.map((idx) => save.own[idx]);
      await joinArenaQueue(cleanName, save.tro, teamBibos, save.formationPos);
      unsubQueueRef.current = subscribeArenaQueue(user.uid, save.tro, (count, match) => {
        setQueueNote(`${count} player${count === 1 ? '' : 's'} searching in queue`);
        if (match) {
          launchBattle(match);
        }
      });
    } catch {
      setQueueNote('Matchmaking queue unavailable right now. Using a Practice Bot.');
    }
  };

  const openLeaderboard = async () => {
    setScreen('leaderboard');
    setLadderLoading(true);
    setLadderError('');
    if (!user) {
      setLadderLoading(false);
      setLadderError('Sign in with Google in the Account tab to view the live global Arena Leaderboard.');
      return;
    }
    try {
      const rows = await fetchLeaderboard();
      setLadder(rows);
    } catch {
      setLadderError('Could not load leaderboard right now.');
    } finally {
      setLadderLoading(false);
    }
  };

  const handleBattleFinished = (result: 'win' | 'lose' | 'draw', potReward: number) => {
    let nextBest = save.best;
    let nextTro = save.tro;
    if (mode === 'adv') {
      if (result === 'win') {
        nextBest = Math.max(save.best, stage);
      }
    } else {
      if (result === 'win') nextTro += 25;
      else if (result === 'lose') nextTro = Math.max(0, nextTro - 15);
      if (user) {
        recordArenaResult(arenaName, nextTro, result).catch(() => {});
      }
    }

    onUpdateSave({
      ...save,
      pot: save.pot + potReward,
      best: nextBest,
      tro: nextTro,
      t: Date.now(),
    });
  };

  if (screen === 'battle') {
    return (
      <BattleStage
        key={battleKey}
        save={save}
        mode={mode}
        stage={stage}
        opponent={opponent}
        user={user}
        buffRules={buffRules}
        onFinishBattle={handleBattleFinished}
        onNextBattle={() => {
          if (mode === 'adv') {
            setStage((s) => s + 1);
            setScreen('formation');
          } else {
            setScreen('queue');
          }
        }}
        onBackToLobby={() => setScreen('lobby')}
      />
    );
  }

  return (
    <div className="max-w-5xl mx-auto w-full px-4 py-6">
      <div className="bg-[#FFF6E5] dark:bg-[#2a1a5e] border-4 border-[#4B2E83] rounded-3xl p-5 sm:p-6 shadow-[0_8px_0_#2d1b55]">
        {screen === 'lobby' && (
          <div>
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#4B2E83]/15 dark:border-white/15">
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold">Battle Lobby</h1>
                <p className="text-sm opacity-85 tabular-nums mt-0.5">
                  🧪 {save.pot} Potions · 🏆 {save.tro} Trophies · Best Stage {save.best}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setShowBuffRules(true)}
                  className="px-4 py-2.5 rounded-2xl bg-[#FFF6E5] dark:bg-[#1f1240] font-display font-bold text-sm border-[3px] border-[#4B2E83] shadow-[0_4px_0_#4B2E83] cursor-pointer whitespace-nowrap shrink-0 tabular-nums"
                  title="Customize how many rounds shield and buffs last"
                >
                  ⏱ Buffs: 🛡{buffRules.shieldRounds === 0 ? '∞' : `${buffRules.shieldRounds}r`} · ✨{buffRules.buffRounds}r
                </button>
                <button
                  type="button"
                  disabled={save.selectedTeam.length !== 3}
                  onClick={() => {
                    setMode('adv');
                    setStage(1);
                    setSwapIdx(-1);
                    setScreen('formation');
                  }}
                  className="px-5 py-2.5 rounded-2xl bg-[#FFA630] text-[#4B2E83] font-display font-bold text-base border-[3px] border-[#4B2E83] shadow-[0_4px_0_#4B2E83] cursor-pointer disabled:opacity-45 whitespace-nowrap shrink-0"
                >
                  Adventure Mode
                </button>
                <button
                  type="button"
                  disabled={save.selectedTeam.length !== 3}
                  onClick={() => {
                    setMode('arena');
                    setSwapIdx(-1);
                    setScreen('formation');
                  }}
                  className="px-5 py-2.5 rounded-2xl bg-white dark:bg-[#1f1240] font-display font-bold text-base border-[3px] border-[#4B2E83] shadow-[0_4px_0_#4B2E83] cursor-pointer disabled:opacity-45 whitespace-nowrap shrink-0"
                >
                  Online Arena
                </button>
              </div>
            </div>

            {save.own.length < 3 ? (
              <div className="my-8 text-center py-8 px-4 rounded-2xl bg-white/70 dark:bg-[#1f1240] border-2 border-[#4B2E83]">
                <h2 className="font-display text-xl font-bold mb-2">
                  You need 3 Bibos to enter battle
                </h2>
                <p className="text-sm opacity-80 mb-4">
                  Visit the Market to adopt pure-breed Bibos using your 🧪 Potions.
                </p>
                <button
                  type="button"
                  onClick={onGoToMarket}
                  className="px-6 py-2.5 rounded-2xl bg-[#FFA630] text-[#4B2E83] font-bold border-[3px] border-[#4B2E83] shadow-[0_4px_0_#4B2E83] cursor-pointer"
                >
                  Go to Market
                </button>
              </div>
            ) : (
              <>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-semibold">
                    Pick 3 Bibos for your battle team ({save.selectedTeam.length}/3 selected)
                  </p>
                  <p className="text-xs opacity-75">
                    Class triangle: Reptile/Plant › Aquatic/Bird › Beast/Bug › Reptile/Plant
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 mt-4">
                  {save.own.map((o, i) => {
                    const order = save.selectedTeam.indexOf(i);
                    return (
                      <BiboTile
                        key={`${o.id}-${i}`}
                        bibo={o}
                        selectedOrder={order >= 0 ? order + 1 : undefined}
                        onClick={() => toggleTeamMember(i)}
                        onInspect={() => setInspectedBibo(o)}
                      />
                    );
                  })}
                </div>
              </>
            )}
          </div>
        )}

        {screen === 'formation' && (
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#4B2E83]/15 dark:border-white/15">
              <div>
                <h1 className="font-display text-2xl font-bold">
                  Formation ·{' '}
                  {mode === 'adv'
                    ? `Stage ${stage}: ${getAdventureStageName(stage)}`
                    : 'Arena PvP'}
                </h1>
                <p className="text-sm opacity-80">
                  Tap a Bibo, then tap any spot to move or swap. Attacks hit the nearest enemy first.
                </p>
              </div>
              {mode === 'adv' && (
                <div className="flex items-center gap-2 text-xs font-bold">
                  <span>Start Stage:</span>
                  <select
                    value={stage}
                    onChange={(e) => setStage(Number(e.target.value))}
                    className="px-2.5 py-1.5 rounded-xl bg-white dark:bg-[#1f1240] border-2 border-[#4B2E83]"
                  >
                    {Array.from({ length: Math.max(1, save.best + 1) }, (_, idx) => idx + 1).map(
                      (s) => (
                        <option key={s} value={s}>
                          Stage {s} {s % 5 === 0 ? '(Boss)' : ''}
                        </option>
                      )
                    )}
                  </select>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-4">
              {Object.entries(FORMATION_PRESETS).map(([key, preset]) => {
                const active = save.formationPos.join() === preset.p.join();
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setSwapIdx(-1);
                      onUpdateSave({
                        ...save,
                        formationPos: preset.p.slice(),
                        t: Date.now(),
                      });
                    }}
                    className={`py-2 px-3 rounded-xl text-xs font-bold border-[3px] border-[#4B2E83] cursor-pointer whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#FFA630] text-[#4B2E83]'
                        : 'bg-white dark:bg-[#1f1240]'
                    }`}
                  >
                    {preset.n}
                  </button>
                );
              })}
            </div>

            <div className="relative h-72 sm:h-80 my-5 rounded-3xl border-[3px] border-dashed border-[#4B2E83] bg-[#4B2E83]/10 dark:bg-black/25 overflow-hidden">
              {SLOTS.map((q, slotIdx) => {
                const unitIdx = save.formationPos.indexOf(slotIdx);
                const bibo =
                  unitIdx >= 0 ? save.own[save.selectedTeam[unitIdx]] : null;
                const isSelected = unitIdx >= 0 && swapIdx === unitIdx;
                return (
                  <button
                    key={slotIdx}
                    type="button"
                    onClick={() => handleSlotClick(slotIdx)}
                    style={{
                      left: `${4 + q[0] * 19}%`,
                      top: `${8 + q[1] * 31}%`,
                    }}
                    className={`absolute w-20 h-20 sm:w-24 sm:h-24 rounded-full border-[3px] flex flex-col items-center justify-center cursor-pointer transition-transform ${
                      isSelected
                        ? 'border-[#FF7BB5] border-solid bg-[#FFD6E8] scale-105'
                        : 'border-dashed border-[#4B2E83] bg-white/60 dark:bg-[#1f1240]/75 hover:scale-105'
                    }`}
                  >
                    {bibo && (
                      <>
                        <BiboAvatar bibo={bibo} className="w-12 h-12 sm:w-14 sm:h-14" />
                        <span className="text-[10px] font-bold leading-none text-[#4B2E83] dark:text-[#FFF6E5]">
                          {bibo.nm}
                        </span>
                      </>
                    )}
                  </button>
                );
              })}
              <span className="absolute right-4 bottom-3 text-xs font-bold opacity-75">
                Enemy Side →
              </span>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setScreen('lobby')}
                className="flex-1 py-3 px-4 rounded-2xl bg-white dark:bg-[#1f1240] font-bold border-[3px] border-[#4B2E83] shadow-[0_4px_0_#4B2E83] cursor-pointer"
              >
                Back to Lobby
              </button>
              <button
                type="button"
                onClick={() => {
                  if (mode === 'arena') {
                    setScreen('queue');
                  } else {
                    setOpponent(null);
                    setBattleKey((k) => k + 1);
                    setScreen('battle');
                  }
                }}
                className="flex-1 py-3 px-4 rounded-2xl bg-[#FFA630] text-[#4B2E83] font-display font-bold text-lg border-[3px] border-[#4B2E83] shadow-[0_4px_0_#4B2E83] cursor-pointer"
              >
                {mode === 'arena' ? 'Continue to Arena Queue' : 'Start Battle!'}
              </button>
            </div>
          </div>
        )}

        {screen === 'queue' && (
          <div className="max-w-md mx-auto py-4 text-center">
            <h1 className="font-display text-2xl font-bold mb-2">Online Arena Queue</h1>
            <p className="text-sm opacity-80 mb-4">
              Players searching at the same time are matched by trophies. If no challenger joins within 20 seconds, you battle a Practice Bot.
            </p>

            {!searching ? (
              <>
                <div className="text-left mb-4">
                  <label className="block text-xs font-bold mb-1" htmlFor="arena-handle">
                    Arena Trainer Name
                  </label>
                  <input
                    id="arena-handle"
                    type="text"
                    maxLength={12}
                    value={arenaName}
                    onChange={(e) => setArenaName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#1f1240] border-[3px] border-[#4B2E83] font-semibold"
                  />
                </div>
                <button
                  type="button"
                  onClick={startOnlineSearch}
                  className="w-full py-3 px-5 rounded-2xl bg-[#FFA630] text-[#4B2E83] font-display font-bold text-lg border-[3px] border-[#4B2E83] shadow-[0_4px_0_#4B2E83] cursor-pointer mb-3"
                >
                  Find Match
                </button>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={openLeaderboard}
                    className="flex-1 py-2.5 px-3 rounded-xl bg-white dark:bg-[#1f1240] font-bold text-sm border-[3px] border-[#4B2E83] cursor-pointer"
                  >
                    🏆 Leaderboard
                  </button>
                  <button
                    type="button"
                    onClick={() => setScreen('formation')}
                    className="flex-1 py-2.5 px-3 rounded-xl bg-white dark:bg-[#1f1240] font-bold text-sm border-[3px] border-[#4B2E83] cursor-pointer"
                  >
                    Back
                  </button>
                </div>
              </>
            ) : (
              <div className="rounded-2xl bg-[#4B2E83]/10 dark:bg-black/25 border-[3px] border-[#4B2E83] p-6">
                <div className="text-4xl inline-block anim-spin mb-3">⚔️</div>
                <div className="font-display font-bold text-lg tabular-nums">
                  Searching for challenger... {timeLeft}s
                </div>
                <p className="text-xs opacity-80 mt-1 mb-4">{queueNote}</p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      stopQueueSearch();
                      setOpponent(null);
                      setBattleKey((k) => k + 1);
                      setScreen('battle');
                    }}
                    className="flex-1 py-2 px-3 rounded-xl bg-[#FFA630] text-[#4B2E83] font-bold text-sm border-2 border-[#4B2E83] cursor-pointer"
                  >
                    Fight Bot Now
                  </button>
                  <button
                    type="button"
                    onClick={() => stopQueueSearch()}
                    className="flex-1 py-2 px-3 rounded-xl bg-white dark:bg-[#1f1240] font-bold text-sm border-2 border-[#4B2E83] cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {screen === 'leaderboard' && (
          <div className="max-w-lg mx-auto py-2">
            <div className="flex items-center justify-between mb-4">
              <h1 className="font-display text-2xl font-bold">🏆 Arena Leaderboard</h1>
              <button
                type="button"
                onClick={() => setScreen('queue')}
                className="px-4 py-1.5 rounded-xl bg-white dark:bg-[#1f1240] font-bold text-sm border-2 border-[#4B2E83] cursor-pointer"
              >
                Back
              </button>
            </div>

            {ladderLoading ? (
              <p className="text-sm text-center py-8 opacity-75">Loading standings...</p>
            ) : ladderError ? (
              <p className="text-sm text-center py-8 opacity-85">{ladderError}</p>
            ) : ladder.length === 0 ? (
              <p className="text-sm text-center py-8 opacity-75">
                No Arena matches recorded yet. Be the first on the board!
              </p>
            ) : (
              <div className="space-y-2">
                {ladder.map((row, idx) => (
                  <div
                    key={row.uid}
                    className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-white dark:bg-[#1f1240] border-2 border-[#4B2E83] font-bold text-sm tabular-nums"
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-6 text-center opacity-75">#{idx + 1}</span>
                      <span>{row.name}</span>
                    </div>
                    <span className="text-xs">
                      🏆 {row.tro} · {row.w}W {row.l}L
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
      {inspectedBibo && (
        <BiboInspectorModal
          bibo={inspectedBibo}
          onClose={() => setInspectedBibo(null)}
        />
      )}

      {showBuffRules && (
        <div
          onClick={() => setShowBuffRules(false)}
          className="fixed inset-0 z-50 bg-[#4B2E83]/75 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-lg w-full bg-[#FFF6E5] dark:bg-[#2a1a5e] border-4 border-[#4B2E83] rounded-3xl p-5 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[#4B2E83]/15 dark:border-white/15 pb-3">
              <div>
                <h2 className="font-display text-xl font-bold">Buff &amp; Shield Duration</h2>
                <p className="text-xs opacity-80">
                  Choose how many rounds Shield, Buffs, and Debuffs stay active in battle.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowBuffRules(false)}
                className="px-3 py-1 rounded-xl bg-white dark:bg-[#1f1240] border-2 border-[#4B2E83] font-bold text-xs cursor-pointer"
              >
                Close
              </button>
            </div>

            {/* Presets */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {BUFF_RULE_PRESETS.map((preset) => {
                const active =
                  preset.rules.shieldRounds === buffRules.shieldRounds &&
                  preset.rules.buffRounds === buffRules.buffRounds &&
                  preset.rules.debuffRounds === buffRules.debuffRounds &&
                  preset.rules.effectRounds === buffRules.effectRounds;
                return (
                  <button
                    key={preset.name}
                    type="button"
                    onClick={() => updateBuffRules({ ...preset.rules })}
                    className={`p-2.5 rounded-2xl border-[3px] border-[#4B2E83] text-left cursor-pointer transition-colors ${
                      active ? 'bg-[#FFA630] text-[#4B2E83]' : 'bg-white dark:bg-[#1f1240]'
                    }`}
                  >
                    <div className="font-display font-bold text-sm">{preset.name}</div>
                    <div className="text-[11px] opacity-85 leading-snug mt-0.5">{preset.desc}</div>
                  </button>
                );
              })}
            </div>

            {/* Individual Controls */}
            <div className="space-y-3">
              <div>
                <div className="text-xs font-bold mb-1.5">
                  🛡 Shield Duration (Armor)
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {[
                    { v: 1, label: '1r (Classic)' },
                    { v: 2, label: '2 Rounds' },
                    { v: 3, label: '3 Rounds' },
                    { v: 0, label: 'Until Broken' },
                  ].map((opt) => (
                    <button
                      key={opt.v}
                      type="button"
                      onClick={() => updateBuffRules({ ...buffRules, shieldRounds: opt.v })}
                      className={`py-2 px-2 rounded-xl border-2 border-[#4B2E83] text-xs font-bold cursor-pointer ${
                        buffRules.shieldRounds === opt.v
                          ? 'bg-[#FFA630] text-[#4B2E83]'
                          : 'bg-white dark:bg-[#1f1240]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-xs font-bold mb-1.5">
                  ✨ Multi-Round Buffs (Regen, Speed+, Team Atk+, Pierce)
                </div>
                <div className="grid grid-cols-5 gap-1.5">
                  {[1, 2, 3, 4, 5].map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => updateBuffRules({ ...buffRules, buffRounds: r })}
                      className={`py-2 rounded-xl border-2 border-[#4B2E83] text-xs font-bold cursor-pointer tabular-nums ${
                        buffRules.buffRounds === r
                          ? 'bg-[#7BE0A4] text-[#4B2E83]'
                          : 'bg-white dark:bg-[#1f1240]'
                      }`}
                    >
                      {r} {r === 1 ? 'Round' : 'Rounds'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-xs font-bold mb-1.5">
                  ☠️ Debuffs (Poison, Speed-, Atk-, Jinx)
                </div>
                <div className="grid grid-cols-5 gap-1.5">
                  {[1, 2, 3, 4, 5].map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => updateBuffRules({ ...buffRules, debuffRounds: r })}
                      className={`py-2 rounded-xl border-2 border-[#4B2E83] text-xs font-bold cursor-pointer tabular-nums ${
                        buffRules.debuffRounds === r
                          ? 'bg-[#FF9EC8] text-[#4B2E83]'
                          : 'bg-white dark:bg-[#1f1240]'
                      }`}
                    >
                      {r} {r === 1 ? 'Round' : 'Rounds'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-xs font-bold mb-1.5">
                  🔰 Combat Effects (No Crit, Reflect, Break Energy, Disable)
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {[1, 2, 3, 4].map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => updateBuffRules({ ...buffRules, effectRounds: r })}
                      className={`py-2 rounded-xl border-2 border-[#4B2E83] text-xs font-bold cursor-pointer tabular-nums ${
                        buffRules.effectRounds === r
                          ? 'bg-[#3EC9E8] text-[#4B2E83]'
                          : 'bg-white dark:bg-[#1f1240]'
                      }`}
                    >
                      {r} {r === 1 ? 'Round' : 'Rounds'}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowBuffRules(false)}
              className="w-full py-2.5 rounded-2xl bg-[#FFA630] text-[#4B2E83] font-display font-bold border-[3px] border-[#4B2E83] shadow-[0_4px_0_#4B2E83] cursor-pointer"
            >
              Save &amp; Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
