import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  BODY_PARTS,
  CLASSES,
  EFFECTS,
  MOBS,
  PART_NAMES,
  SLOTS,
  classAdvantage,
  getBiboPartName,
  pick,
  rnd,
  shuffle,
} from '../data/biboCatalog';
import type {
  BattleCard,
  BattleLogEntry,
  BattleMode,
  BattleUnit,
  BuffDurationRules,
  OpponentInfo,
  PlayerSave,
} from '../types/bibo';
import {
  buildAdventureEnemies,
  buildBotArenaEnemies,
  computeLayoutMetrics,
  computeTurnOrder,
  getAdventureStageName,
  getBloodmoonDamage,
  getFrontUnitIndex,
  getLastStandBars,
  getNearestTargets,
  isCardDisabled,
  mkUnit,
  randomEnemyPos,
} from '../utils/battleEngine';
import { getBiboSvg, getMobSvg, getPartPreviewBiboSvg } from '../utils/biboArt';
import { bgm, type BgmMode } from '../utils/bgm';
import { triggerHaptic } from '../utils/haptics';
import { sound } from '../utils/sound';
import { AbilityCardVisual, BiboAvatar, PartSlotIcon, getCardVariantIdx } from './BiboCardVisual';

interface FloatingPop {
  id: string;
  target: string;
  text: string;
  color: string;
}

interface ProjectileFx {
  id: string;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  cc: keyof typeof CLASSES;
}

interface ImpactFx {
  id: string;
  x: number;
  y: number;
  kind: 'slash' | 'burst' | 'crit' | 'aura';
  color: string;
}

interface BattleStageProps {
  save: PlayerSave;
  mode: BattleMode;
  stage: number;
  opponent: OpponentInfo | null;
  user: User | null;
  buffRules: BuffDurationRules;
  onFinishBattle: (result: 'win' | 'lose' | 'draw', potReward: number) => void;
  onNextBattle: () => void;
  onBackToLobby: () => void;
}

interface TeamDeckState {
  deck: BattleCard[];
  hand: BattleCard[];
  disc: BattleCard[];
  en: number;
  q: BattleCard[];
  penR: number;
  apR: number;
}

function cloneUnits(units: BattleUnit[]): BattleUnit[] {
  return units.map((u, idx) => ({
    ...u,
    cards: u.cards.map((c) => ({ ...c, u: idx })),
  }));
}

export const BattleStage: React.FC<BattleStageProps> = ({
  save,
  mode,
  stage,
  opponent,
  buffRules,
  onFinishBattle,
  onNextBattle,
  onBackToLobby,
}) => {
  const arenaRef = useRef<HTMLDivElement>(null);
  const playerRowRef = useRef<HTMLDivElement>(null);
  const fastRef = useRef(false);
  const unmountedRef = useRef(false);
  const unitRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const [arenaSize, setArenaSize] = useState({ rw: 340, ah: 360 });
  const [round, setRound] = useState(1);
  const [busy, setBusy] = useState(false);
  const [fastMode, setFastMode] = useState(false);
  const [actId, setActId] = useState('');
  const [showLog, setShowLog] = useState(false);
  const [battleLog, setBattleLog] = useState<BattleLogEntry[]>([]);
  const [message, setMessage] = useState(
    mode === 'arena'
      ? `Arena Battle · vs ${opponent ? `${opponent.name} (🏆 ${opponent.tro})` : 'Practice Bot'}`
      : `Stage ${stage}: ${getAdventureStageName(stage)} · Round 1`
  );

  // Initial teams & 24-card decks (6 starting cards, 3 energy)
  const initialData = useMemo(() => {
    const diff = mode === 'adv' ? stage : 1 + Math.floor(save.tro / 50);
    const diffScale = 0.75 + 0.08 * (diff - 1);

    const pUnits = save.selectedTeam.map((idx, unitIdx) => {
      const u = mkUnit(save.own[idx], 1);
      u.cards.forEach((c) => {
        c.u = unitIdx;
      });
      return u;
    });

    const fUnits =
      mode === 'adv'
        ? cloneUnits(buildAdventureEnemies(stage, diffScale))
        : opponent?.units
        ? cloneUnits(opponent.units)
        : cloneUnits(buildBotArenaEnemies(diffScale));

    const fPos =
      mode === 'arena' && opponent?.pos ? opponent.pos.slice() : randomEnemyPos();

    const makeDeckState = (units: BattleUnit[]): TeamDeckState => {
      const allCards = units.flatMap((u) => u.cards);
      return {
        deck: shuffle(allCards),
        hand: [],
        disc: [],
        en: 3,
        q: [],
        penR: 0,
        apR: 0,
      };
    };

    const pState = makeDeckState(pUnits);
    const fState = makeDeckState(fUnits);

    // Axie Classic Round 1 opens with 6 cards drawn
    for (let k = 0; k < 6; k++) {
      const pc = pState.deck.pop();
      if (pc) pState.hand.push(pc);
      const fc = fState.deck.pop();
      if (fc) fState.hand.push(fc);
    }

    let fEn = fState.en;
    shuffle(fState.hand).forEach((c) => {
      if (c.cost <= fEn) {
        fEn -= c.cost;
        fState.q.push(c);
      }
    });
    fState.hand = fState.hand.filter((c) => !fState.q.includes(c));
    fState.en = fEn;

    return { pUnits, fUnits, fPos, pState, fState };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const unitsRef = useRef<{ p: BattleUnit[]; f: BattleUnit[] }>({
    p: initialData.pUnits,
    f: initialData.fUnits,
  });
  const teamRef = useRef<{ p: TeamDeckState; f: TeamDeckState }>({
    p: initialData.pState,
    f: initialData.fState,
  });
  const foePos = initialData.fPos;
  const playerPos = save.formationPos;

  const [, setTick] = useState(0);
  const rerender = () => setTick((t) => t + 1);

  const [pops, setPops] = useState<FloatingPop[]>([]);
  const [hitMap, setHitMap] = useState<Record<string, boolean>>({});
  const [projectiles, setProjectiles] = useState<ProjectileFx[]>([]);
  const [impacts, setImpacts] = useState<ImpactFx[]>([]);
  const [arenaJolt, setArenaJolt] = useState(false);
  const [cameraPunch, setCameraPunch] = useState(false);
  const [stageTilt, setStageTilt] = useState({ rx: 3, ry: 0 });
  const [inspectCard, setInspectCard] = useState<BattleCard | null>(null);
  const [battleOutcome, setBattleOutcome] = useState<{
    result: 'win' | 'lose' | 'draw';
    potReward: number;
  } | null>(null);
  const [cheerSide, setCheerSide] = useState<'win' | 'lose' | 'draw' | null>(null);
  const [bgmMode, setBgmMode] = useState<BgmMode>(() => bgm.getMode());
  const lpTimerRef = useRef<number | null>(null);
  const lpTriggeredRef = useRef(false);

  useEffect(() => {
    return bgm.subscribe(() => {
      setBgmMode(bgm.getMode());
    });
  }, []);

  useEffect(() => {
    const battleTrack = mode === 'arena' || round >= 10 || (mode === 'adv' && stage >= 7) ? 'boss' : 'battle';
    bgm.setAutoTrack(battleTrack);
  }, [mode, stage, round]);

  const pushLog = (r: number, side: 'p' | 'f' | 'sys', text: string) => {
    setBattleLog((prev) => [
      { id: `${Date.now()}-${Math.random()}`, round: r, side, text },
      ...prev.slice(0, 49),
    ]);
  };

  useEffect(() => {
    unmountedRef.current = false;
    const updateSize = () => {
      const rw = playerRowRef.current?.clientWidth || 180;
      const ah = arenaRef.current?.clientHeight || 340;
      setArenaSize({ rw, ah });
    };
    updateSize();
    const ro = new ResizeObserver(updateSize);
    if (arenaRef.current) ro.observe(arenaRef.current);
    return () => {
      unmountedRef.current = true;
      ro.disconnect();
    };
  }, []);

  useEffect(() => {
    const id = window.setInterval(() => {
      if (busy || battleOutcome) return;
      const side: 'p' | 'f' = Math.random() < 0.5 ? 'p' : 'f';
      const arr = unitsRef.current[side];
      const idx = rnd(0, arr.length - 1);
      if (arr[idx] && arr[idx].hp > 0) {
        addPop(`${side}${idx}`, pick(['💤', '✨', '🎵', '❤️', '💭']), '#ffffff');
      }
    }, 3200);
    return () => window.clearInterval(id);
  }, [busy, battleOutcome]);

  const addPop = (target: string, text: string, color = '#ffffff') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setPops((prev) => [...prev, { id, target, text, color }]);
    window.setTimeout(() => {
      if (!unmountedRef.current) {
        setPops((prev) => prev.filter((p) => p.id !== id));
      }
    }, 900);
  };

  const triggerShake = (target: string) => {
    setHitMap((prev) => ({ ...prev, [target]: true }));
    window.setTimeout(() => {
      if (!unmountedRef.current) {
        setHitMap((prev) => ({ ...prev, [target]: false }));
      }
    }, 520);
  };

  const waitStep = (ms: number) =>
    new Promise<void>((resolve) => {
      if (fastRef.current) {
        resolve();
      } else {
        window.setTimeout(resolve, ms);
      }
    });

  const drawCards = (side: 'p' | 'f', count: number) => {
    const t = teamRef.current[side];
    const us = unitsRef.current[side];
    t.hand = t.hand.filter((c) => us[c.u].hp > 0);
    for (let k = 0; k < count && t.hand.length < 12; k++) {
      if (t.deck.length === 0) {
        t.deck = shuffle(t.disc.filter((c) => us[c.u].hp > 0));
        t.disc = [];
      }
      const card = t.deck.pop();
      if (!card) break;
      if (us[card.u].hp > 0) {
        t.hand.push(card);
      } else {
        k--;
      }
    }
  };

  const toggleCardQueue = (card: BattleCard) => {
    if (busy || battleOutcome) return;
    const t = teamRef.current.p;
    const unit = unitsRef.current.p[card.u];
    const qIdx = t.q.indexOf(card);
    if (qIdx >= 0) {
      t.q.splice(qIdx, 1);
      t.en += card.cost;
      sound.cardDeselect();
      triggerHaptic('tap');
      rerender();
    } else if (card.cost <= t.en && !isCardDisabled(unit, card)) {
      t.q.push(card);
      t.en -= card.cost;
      sound.cardSelect();
      triggerHaptic('card');
      rerender();
    }
  };

  const comboSummary = (() => {
    const counts: Record<number, number> = {};
    teamRef.current.p.q.forEach((c) => {
      counts[c.u] = (counts[c.u] || 0) + 1;
    });
    const parts: string[] = [];
    Object.entries(counts).forEach(([idxStr, n]) => {
      if (n > 1) {
        const u = unitsRef.current.p[Number(idxStr)];
        parts.push(`${u.nm} x${n} (+${Math.round((u.skl / 250) * 100 * (n - 1))}% dmg)`);
      }
    });
    return parts.length ? `Combo: ${parts.join(', ')}` : '';
  })();

  const applyHit = (
    defenderSide: 'p' | 'f',
    attackerSide: 'p' | 'f',
    idx: number,
    dmg: number,
    attackerIdx?: number,
    cardType?: string,
    cardClass?: string,
    pen = false
  ): number => {
    const defenders = unitsRef.current[defenderSide];
    const tg = defenders[idx];

    if (tg.ls && tg.lsBars > 0) {
      tg.lsBars = Math.max(0, tg.lsBars - 2);
      if (tg.lsBars <= 0) {
        tg.ls = 0;
        tg.hp = 0;
        addPop(`${defenderSide}${idx}`, 'KO!', '#FF7BB5');
      } else {
        addPop(`${defenderSide}${idx}`, `⚡-2 (${tg.lsBars})`, '#FFD43B');
      }
      triggerShake(`${defenderSide}${idx}`);
      rerender();
      return dmg;
    }

    const hadShield = tg.sh > 0;
    const absorbed = pen ? 0 : Math.min(tg.sh, dmg);
    const real = dmg - absorbed;
    tg.sh -= absorbed;
    if (tg.sh <= 0) tg.shR = 0;
    tg.hp -= real;

    if (hadShield && tg.sh <= 0 && tg.eb > 0) {
      tg.eb = 0;
      teamRef.current[defenderSide].en = Math.min(10, teamRef.current[defenderSide].en + 1);
      addPop(`${defenderSide}${idx}`, '🔋+1', '#FFD43B');
    }
    if (tg.eg && cardClass === tg.eg) {
      tg.eg = '';
      tg.egR = 0;
      teamRef.current[defenderSide].en = Math.min(10, teamRef.current[defenderSide].en + 1);
      addPop(`${defenderSide}${idx}`, '🔋+1', '#FFD43B');
    }
    if (attackerIdx !== undefined && tg.rf && cardType) {
      const ratio = tg.rf[cardType as 'melee' | 'ranged'];
      if (ratio) {
        const reflDmg = Math.round(dmg * ratio);
        const at = unitsRef.current[attackerSide][attackerIdx];
        at.hp = Math.max(0, at.hp - reflDmg);
        addPop(`${attackerSide}${attackerIdx}`, `🪞-${reflDmg}`, '#ffffff');
      }
    }

    if (tg.hp <= 0 && !tg.ls && Math.random() < tg.mor / 150) {
      tg.hp = 1;
      tg.ls = 1;
      tg.lsBars = getLastStandBars(tg.mor);
      addPop(`${defenderSide}${idx}`, `Last Stand! ⚡${tg.lsBars}`, '#FFD43B');
    } else {
      addPop(
        `${defenderSide}${idx}`,
        `-${real}`,
        attackerSide === 'p' ? '#ffffff' : '#FF7BB5'
      );
    }
    triggerShake(`${defenderSide}${idx}`);
    rerender();
    return real;
  };

  const spawnImpact = (
    targetKey: string,
    kind: ImpactFx['kind'],
    color: string
  ) => {
    if (fastRef.current) return;
    const targetEl = unitRefs.current[targetKey];
    const arenaEl = arenaRef.current;
    if (!targetEl || !arenaEl) return;
    const R = arenaEl.getBoundingClientRect();
    const rb = targetEl.getBoundingClientRect();
    const fxId = `${Date.now()}-${Math.random()}`;
    setImpacts((prev) => [
      ...prev,
      {
        id: fxId,
        x: rb.left - R.left + rb.width / 2,
        y: rb.top - R.top + rb.height / 2,
        kind,
        color,
      },
    ]);
    if (kind === 'crit') {
      triggerHaptic('crit');
      setArenaJolt(true);
      setCameraPunch(true);
      window.setTimeout(() => {
        if (!unmountedRef.current) {
          setArenaJolt(false);
          setCameraPunch(false);
        }
      }, 340);
    } else if (kind === 'aura') {
      triggerHaptic('shield');
    } else {
      triggerHaptic('hit');
      setCameraPunch(true);
      window.setTimeout(() => {
        if (!unmountedRef.current) setCameraPunch(false);
      }, 190);
    }
    window.setTimeout(() => {
      if (!unmountedRef.current) {
        setImpacts((prev) => prev.filter((item) => item.id !== fxId));
      }
    }, 480);
  };

  const animateSupport = async (casterKey: string, color: string) => {
    if (fastRef.current) return;
    const aEl = unitRefs.current[casterKey];
    if (aEl) {
      aEl.animate(
        [
          { transform: 'translateY(0) scale(1)' },
          { transform: 'translateY(-14px) scale(1.14)', filter: 'brightness(1.25)' },
          { transform: 'translateY(0) scale(1)', filter: 'none' },
        ],
        { duration: 480, easing: 'ease-out' }
      );
    }
    spawnImpact(casterKey, 'aura', color);
    await waitStep(360);
  };

  const animateMelee = async (
    cardClass: keyof typeof CLASSES,
    attackerKey: string,
    targetKey: string,
    isCrit = false
  ) => {
    if (fastRef.current) return;
    const aEl = unitRefs.current[attackerKey];
    const bEl = unitRefs.current[targetKey];
    if (!aEl || !bEl) return;
    const ra = aEl.getBoundingClientRect();
    const rb = bEl.getBoundingClientRect();
    const rawDx = rb.left + rb.width / 2 - (ra.left + ra.width / 2);
    const rawDy = rb.top + rb.height / 2 - (ra.top + ra.height / 2);
    const dir = rawDx >= 0 ? 1 : -1;
    const dx = rawDx * 0.8;
    const dy = rawDy * 0.8;

    aEl.animate(
      [
        { transform: 'translate(0, 0) scale(1)', offset: 0 },
        { transform: `translate(${-14 * dir}px, 4px) rotate(${-9 * dir}deg) scale(0.95)`, offset: 0.2 },
        { transform: `translate(${dx}px, ${dy}px) rotate(${12 * dir}deg) scale(1.18)`, offset: 0.52 },
        { transform: `translate(${dx * 0.88}px, ${dy * 0.88}px) rotate(${4 * dir}deg) scale(1.08)`, offset: 0.64 },
        { transform: 'translate(0, 0) rotate(0deg) scale(1)', offset: 1 },
      ],
      { duration: 580, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
    );
    await waitStep(290);
    spawnImpact(targetKey, isCrit ? 'crit' : 'slash', CLASSES[cardClass].c);
  };

  const animateShoot = async (
    cardClass: keyof typeof CLASSES,
    attackerKey: string,
    targetKey: string,
    isCrit = false
  ) => {
    if (fastRef.current) return;
    const aEl = unitRefs.current[attackerKey];
    const bEl = unitRefs.current[targetKey];
    const arenaEl = arenaRef.current;
    if (!aEl || !bEl || !arenaEl) return;

    const R = arenaEl.getBoundingClientRect();
    const ra = aEl.getBoundingClientRect();
    const rb = bEl.getBoundingClientRect();
    const dir = rb.left >= ra.left ? 1 : -1;

    // Recoil kickback on shooter
    aEl.animate(
      [
        { transform: 'translate(0, 0) scale(1)' },
        { transform: `translate(${-12 * dir}px, -4px) scale(1.08, 0.92)` },
        { transform: 'translate(0, 0) scale(1)' },
      ],
      { duration: 280, easing: 'ease-out' }
    );

    const fxId = `${Date.now()}-${Math.random()}`;
    setProjectiles((prev) => [
      ...prev,
      {
        id: fxId,
        x0: ra.left - R.left + ra.width / 2 - 18,
        y0: ra.top - R.top + ra.height / 2 - 18,
        x1: rb.left - R.left + rb.width / 2 - 18,
        y1: rb.top - R.top + rb.height / 2 - 18,
        cc: cardClass,
      },
    ]);

    await waitStep(360);
    if (!unmountedRef.current) {
      setProjectiles((prev) => prev.filter((p) => p.id !== fxId));
      spawnImpact(targetKey, isCrit ? 'crit' : 'burst', CLASSES[cardClass].c);
    }
  };

  const finishBattleSequence = (result: 'win' | 'lose' | 'draw') => {
    setCheerSide(result);
    if (result === 'win') {
      sound.victory();
      triggerHaptic('victory');
    } else {
      sound.defeat();
    }

    const isAdv = mode === 'adv';
    const potReward = result === 'win' ? (isAdv ? 10 + 5 * stage : 20) : 3;

    window.setTimeout(() => {
      if (unmountedRef.current) return;
      setBattleOutcome({ result, potReward });
      onFinishBattle(result, potReward);
    }, 1200);
  };

  const handleEndTurn = async () => {
    if (busy || battleOutcome) return;
    setBusy(true);
    fastRef.current = false;
    setFastMode(false);

    const actions: { s: 'p' | 'f'; c: BattleCard; n: number }[] = [];
    const perUnitCounts: Record<string, number> = {};

    (['p', 'f'] as const).forEach((s) => {
      teamRef.current[s].q.forEach((c) => {
        const key = `${s}${c.u}`;
        perUnitCounts[key] = (perUnitCounts[key] || 0) + 1;
      });
    });

    (['p', 'f'] as const).forEach((s) => {
      teamRef.current[s].q.forEach((c) => {
        actions.push({ s, c, n: perUnitCounts[`${s}${c.u}`] || 1 });
      });
    });

    // Axie Classic speed priority: higher speed -> lower HP -> higher skill -> higher morale
    actions.sort((x, y) => {
      const ux = unitsRef.current[x.s][x.c.u];
      const uy = unitsRef.current[y.s][y.c.u];
      if (uy.spd !== ux.spd) return uy.spd - ux.spd;
      if (ux.hp !== uy.hp) return ux.hp - uy.hp;
      if (uy.skl !== ux.skl) return uy.skl - ux.skl;
      return uy.mor - ux.mor;
    });

    (['p', 'f'] as const).forEach((s) => {
      const t = teamRef.current[s];
      t.hand = t.hand.filter((c) => !t.q.includes(c));
      t.disc = t.disc.concat(t.q);
    });

    setMessage(`Round ${round} combat! Fastest unit goes first.`);
    rerender();
    await waitStep(500);

    for (const action of actions) {
      if (unmountedRef.current) return;
      const { s, c, n } = action;
      const t: 'p' | 'f' = s === 'p' ? 'f' : 'p';
      const A = unitsRef.current[s];
      const B = unitsRef.current[t];
      const u = A[c.u];
      const uKey = `${s}${c.u}`;

      if (u.hp <= 0 || u.stun) continue;

      if (u.ls) {
        u.lsBars = Math.max(0, u.lsBars - 1);
      }

      u.acted = 1;
      setActId(uKey);
      const fxTokens = (c.fx || '').split(',').filter(Boolean);
      const hasFx = (q: string) => fxTokens.some((z) => z.split(':')[0] === q);
      const argFx = (q: string) => {
        const found = fxTokens.find((z) => z.split(':')[0] === q);
        return found ? found.split(':')[1] || '' : '';
      };

      const cb = n > 1;
      const aliveCount = A.filter((w) => w.hp > 0).length;
      const bo = c.cc === u.e ? 1.1 : 1;
      const sh = Math.round(
        c.def *
          bo *
          (hasFx('tank') ? (cb ? 2 : 1.6) : 1) *
          (hasFx('chainS') && cb ? 1.2 : 1) *
          (hasFx('solotank') && aliveCount === 1 ? 1.5 : 1)
      );

      let stepMsg = `${u.nm} played ${c.nm}! ${cb ? `Combo x${n}! ` : ''}`;
      setMessage(stepMsg);

      if (cb) addPop(uKey, `🔗x${n}`, '#FFD43B');
      if (sh) {
        u.sh += sh;
        u.shR = buffRules.shieldRounds === 0 ? -1 : buffRules.shieldRounds;
        addPop(uKey, `🛡${sh}`, '#ffffff');
      }

      const gainEnergy = (amount: number) => {
        teamRef.current[s].en = Math.min(10, teamRef.current[s].en + amount);
        addPop(uKey, `🔋+${amount}`, '#FFD43B');
      };

      if (hasFx('lgain') || (hasFx('cgain') && cb)) gainEnergy(1);
      if (hasFx('bshield')) u.eb = buffRules.effectRounds;
      if (hasFx('egaqua')) {
        u.eg = 'aquatic';
        u.egR = buffRules.effectRounds;
      }
      if (hasFx('nocrit')) u.nc = buffRules.effectRounds;
      if (hasFx('mrefl')) {
        u.rf = { ...(u.rf || {}), melee: 0.4 };
        u.rfR = buffRules.effectRounds;
      }
      if (hasFx('rrefl')) {
        u.rf = { ...(u.rf || {}), ranged: 0.5 };
        u.rfR = buffRules.effectRounds;
      }
      if (hasFx('speedp') && cb) {
        u.spd += 20;
        u.spD += 20;
        u.spT = buffRules.buffRounds;
      }
      if (hasFx('regen')) u.rgR = buffRules.buffRounds;
      if (hasFx('penteam')) teamRef.current[s].penR = buffRules.buffRounds;
      if (hasFx('atkpteam')) teamRef.current[s].apR = buffRules.buffRounds;
      rerender();

      if (c.type === 'support') {
        await animateSupport(uKey, CLASSES[c.cc].c);
        if (hasFx('selfheal')) {
          const hv = Math.round(120 * bo);
          u.hp = Math.min(u.max, u.hp + hv);
          addPop(uKey, `+${hv}`, '#7BE0A4');
          spawnImpact(uKey, 'aura', '#7BE0A4');
          sound.heal();
        }
        if (hasFx('healfront')) {
          const frontIdx = getFrontUnitIndex(A, s === 'p' ? playerPos : foePos);
          if (frontIdx >= 0) {
            const hv = Math.round(120 * bo);
            A[frontIdx].hp = Math.min(A[frontIdx].max, A[frontIdx].hp + hv);
            addPop(`${s}${frontIdx}`, `+${hv}`, '#7BE0A4');
            spawnImpact(`${s}${frontIdx}`, 'aura', '#7BE0A4');
            sound.heal();
          }
        }
        pushLog(round, s, `${u.nm} used ${c.nm} (+${sh} shield)`);
        if (u.ls && u.lsBars <= 0) {
          u.ls = 0;
          u.hp = 0;
        }
        rerender();
        await waitStep(300);
        continue;
      }

      const al = getNearestTargets(s, c.u, playerPos, foePos, B);
      if (al.length === 0) break;

      let ti = al[0];
      if (hasFx('fastest')) al.forEach((i) => { if (B[i].spd > B[ti].spd) ti = i; });
      if (hasFx('lowhp')) al.forEach((i) => { if (B[i].hp < B[ti].hp) ti = i; });
      if (hasFx('hunt') && u.hp < u.max * 0.5) {
        const targetEl = argFx('hunt');
        const matched = al.filter((i) => B[i].e === targetEl);
        if (matched.length) ti = matched[0];
      }

      const tg = B[ti];
      const cm = 1 + (u.skl / 250) * (n - 1);
      const cr = !tg.nc && (Math.random() < u.mor / 200 || (hasFx('solocrit') && aliveCount === 1));
      const ad = classAdvantage(c.cc, tg.e);
      let mod =
        (hasFx('chain') && cb ? 1.2 : 1) *
        (hasFx('vsfaster') && tg.spd > u.spd ? 1.3 : 1) *
        (hasFx('vsshield') && tg.sh > 0 ? 1.3 : 1) *
        (u.amR > 0 ? u.am : 1) *
        (teamRef.current[s].apR > 0 ? 1.2 : 1) *
        (tg.jxR > 0 ? 1.25 : 1);
      if (hasFx('vspoison')) mod *= 1 + 0.1 * B.filter((w) => w.hp > 0 && w.ps > 0).length;
      if (hasFx('vsbug')) mod *= 1 + 0.1 * B.filter((w) => w.hp > 0 && w.e === 'bug').length;

      const dmg = Math.max(c.atk ? 1 : 0, Math.round(c.atk * bo * ad * cm * mod * (cr ? 1.5 : 1)));
      stepMsg += `${cr ? 'Critical! ' : ''}${ad > 1 ? 'Effective! ' : ad < 1 ? 'Resisted... ' : ''}`;
      setMessage(stepMsg);

      const pen = hasFx('pen') || teamRef.current[s].penR > 0;
      const targetKey = `${t}${ti}`;

      if (c.type === 'ranged') {
        sound.rangedShot();
        await animateShoot(c.cc, uKey, targetKey, cr);
      } else {
        await animateMelee(c.cc, uKey, targetKey, cr);
        sound.meleeHit();
      }

      const real = dmg > 0 ? applyHit(t, s, ti, dmg, c.u, c.type, c.cc, pen) : 0;
      pushLog(
        round,
        s,
        `${u.nm} hit ${tg.nm} with ${c.nm} for ${dmg} dmg${cr ? ' (CRIT!)' : ''}`
      );

      if (hasFx('drain') && real > 0) {
        const h1 = Math.round(real * 0.5);
        u.hp = Math.min(u.max, u.hp + h1);
        addPop(uKey, `🩸+${h1}`, '#ff6b8a');
      }
      if (hasFx('drainf') && real > 0) {
        u.hp = Math.min(u.max, u.hp + real);
        addPop(uKey, `🩸+${real}`, '#ff6b8a');
      }
      if (hasFx('lifeplant') && tg.e === 'plant' && real > 0) {
        u.hp = Math.min(u.max, u.hp + real);
        addPop(uKey, `🥗+${real}`, '#7BE0A4');
      }
      if (hasFx('shieldplant') && tg.e === 'plant') {
        u.sh += real;
        u.shR = buffRules.shieldRounds === 0 ? -1 : buffRules.shieldRounds;
        addPop(uKey, `🛡+${real}`, '#ffffff');
      }
      if (hasFx('poison') && tg.hp > 0) {
        tg.ps = buffRules.debuffRounds;
        tg.pd = Math.max(8, Math.round(tg.max * 0.06));
        addPop(targetKey, '☠', '#b46bff');
      }
      if (hasFx('csteal') && cb) {
        teamRef.current[t].en = Math.max(0, teamRef.current[t].en - 1);
        teamRef.current[s].en = Math.min(10, teamRef.current[s].en + 1);
        addPop(targetKey, '🧲-1⚡', '#FFD43B');
      }
      if (hasFx('speedm')) {
        tg.spd -= 20;
        tg.spD -= 20;
        tg.spT = buffRules.debuffRounds;
        addPop(targetKey, '🐌', '#ffffff');
      }
      if (hasFx('dishorn') || hasFx('dismouth') || hasFx('distail')) {
        tg.dis = hasFx('dishorn') ? 'horn' : hasFx('dismouth') ? 'mouth' : 'tail';
        tg.disDelay = 1;
        tg.disR = buffRules.effectRounds;
        addPop(targetKey, `🚫${tg.dis}`, '#ffffff');
      }
      if (hasFx('stun') && n >= 3 && tg.hp > 0) {
        tg.stun = 1;
        addPop(targetKey, '💫', '#ffffff');
      }
      if (hasFx('sleep') && tg.hp > 0) {
        tg.stun = 1;
        addPop(targetKey, '💤', '#ffffff');
      }
      if (hasFx('atkm')) {
        tg.am = 0.8;
        tg.amR = buffRules.debuffRounds;
        addPop(targetKey, '⬇️', '#ffffff');
      }
      if (hasFx('jinx')) {
        tg.jxR = buffRules.debuffRounds;
        addPop(targetKey, '🌀', '#ffffff');
      }
      if (hasFx('lowgain') && tg.hp < tg.max * 0.3) gainEnergy(1);
      if (hasFx('draw') && tg.stun) drawCards(s, 1);
      if (hasFx('discard') && cb && teamRef.current[t].hand.length > 0) {
        const dropIdx = rnd(0, teamRef.current[t].hand.length - 1);
        const [dropped] = teamRef.current[t].hand.splice(dropIdx, 1);
        teamRef.current[t].disc.push(dropped);
        addPop(targetKey, '🗑', '#ffffff');
      }

      const rest = al.filter((i) => i !== ti && B[i].hp > 0);
      if (hasFx('backdmg')) {
        rest.forEach((i) => applyHit(t, s, i, Math.round(dmg * 0.6)));
      } else if (hasFx('behind') && rest.length > 0) {
        applyHit(t, s, rest[0], Math.round(dmg * 0.5));
      } else if (c.type === 'ranged' && rest.length > 0 && !hasFx('twice')) {
        let bk = rest[0];
        rest.forEach((i) => { if (B[i].hp < B[bk].hp) bk = i; });
        applyHit(t, s, bk, Math.floor(dmg / 2));
      }

      if (hasFx('killhit') && tg.hp <= 0 && rest.length > 0) {
        applyHit(t, s, rest[0], Math.round(dmg * 0.5));
      }
      if (hasFx('twice') && tg.hp > 0) {
        applyHit(t, s, ti, dmg, c.u, c.type, c.cc, pen);
      }

      if (u.ls && u.lsBars <= 0) {
        u.ls = 0;
        u.hp = 0;
      }

      rerender();
      await waitStep(340);
    }

    // End of round: Poison, Regen, Last Stand expiry, and Axie Classic Bloodmoon Curse (Round 10+)
    setActId('');
    const bloodmoonDmg = getBloodmoonDamage(round);
    if (bloodmoonDmg > 0) {
      pushLog(round, 'sys', `Bloodmoon Curse dealt ${bloodmoonDmg} unavoidable damage to all Bibos!`);
    }

    (['p', 'f'] as const).forEach((s) => {
      unitsRef.current[s].forEach((u, i) => {
        if (u.shR > 0) {
          u.shR--;
          if (u.shR === 0) u.sh = 0;
        } else if (u.shR === 0) {
          u.sh = 0;
        }
        if (u.sh <= 0) u.shR = 0;

        if (u.ls) {
          u.lsBars = Math.max(0, u.lsBars - 1);
          if (u.lsBars <= 0) {
            u.ls = 0;
            u.hp = 0;
          }
        }
        if (u.hp > 0 && u.ps > 0) {
          u.hp = Math.max(0, u.hp - u.pd);
          u.ps--;
          addPop(`${s}${i}`, `☠-${u.pd}`, '#b46bff');
        }
        if (u.hp > 0 && bloodmoonDmg > 0) {
          u.hp = Math.max(0, u.hp - bloodmoonDmg);
          addPop(`${s}${i}`, `🩸-${bloodmoonDmg}`, '#ff4d6d');
        }
        u.acted = 0;
        u.stun = 0;
        if (u.nc > 0) u.nc--;
        if (u.rfR > 0) {
          u.rfR--;
          if (u.rfR === 0) u.rf = null;
        }
        if (u.eb > 0) u.eb--;
        if (u.egR > 0) {
          u.egR--;
          if (u.egR === 0) u.eg = '';
        }
        if (u.spT > 0) {
          u.spT--;
          if (!u.spT) {
            u.spd -= u.spD;
            u.spD = 0;
          }
        }
        if (u.disDelay > 0) {
          u.disDelay = 0;
        } else if (u.disR > 0) {
          u.disR--;
          if (!u.disR) u.dis = '';
        }
        if (u.rgR > 0) {
          if (u.hp > 0) u.hp = Math.min(u.max, u.hp + Math.round(u.max * 0.06));
          u.rgR--;
        }
        if (u.amR > 0) u.amR--;
        if (u.jxR > 0) u.jxR--;
      });
      if (teamRef.current[s].penR > 0) teamRef.current[s].penR--;
      if (teamRef.current[s].apR > 0) teamRef.current[s].apR--;
    });
    rerender();

    const pDead = unitsRef.current.p.every((u) => u.hp <= 0);
    const fDead = unitsRef.current.f.every((u) => u.hp <= 0);

    if (pDead && fDead) {
      finishBattleSequence('draw');
      return;
    }
    if (pDead) {
      finishBattleSequence('lose');
      return;
    }
    if (fDead) {
      finishBattleSequence('win');
      return;
    }

    if (round >= 20) {
      finishBattleSequence('draw');
      return;
    }

    const nextRound = round + 1;
    setRound(nextRound);
    teamRef.current.p.en = Math.min(10, teamRef.current.p.en + 2);
    teamRef.current.f.en = Math.min(10, teamRef.current.f.en + 2);
    teamRef.current.p.q = [];
    drawCards('p', 3);
    drawCards('f', 3);

    let fEn = teamRef.current.f.en;
    teamRef.current.f.q = [];
    shuffle(teamRef.current.f.hand).forEach((c) => {
      if (c.cost <= fEn && !isCardDisabled(unitsRef.current.f[c.u], c)) {
        fEn -= c.cost;
        teamRef.current.f.q.push(c);
      }
    });
    teamRef.current.f.hand = teamRef.current.f.hand.filter(
      (c) => !teamRef.current.f.q.includes(c)
    );
    teamRef.current.f.en = fEn;

    setMessage(
      nextRound >= 10
        ? `Round ${nextRound} · Bloodmoon Curse active! +2 ⚡ & 3 cards`
        : `Round ${nextRound}! +2 ⚡ and 3 new cards.`
    );
    setBusy(false);
    fastRef.current = false;
    setFastMode(false);
    rerender();
  };

  const turnOrder = computeTurnOrder(unitsRef.current.p, unitsRef.current.f);

  const renderSideUnits = (side: 'p' | 'f') => {
    const pos = side === 'p' ? playerPos : foePos;
    const otherPos = side === 'p' ? foePos : playerPos;
    const units = unitsRef.current[side];
    const frontIdx = getFrontUnitIndex(units, pos);

    let us = Math.min(arenaSize.rw * 0.56, 170);
    [pos, otherPos].forEach((P) => {
      const l = computeLayoutMetrics(P);
      us = Math.min(
        us,
        arenaSize.rw / (1 + 0.4 * l.dc),
        (arenaSize.ah / (1 + (l.n - 1) * 0.85) - 66) / 0.86
      );
    });
    us = Math.max(us, 74);
    const H = us * 0.86 + 66;
    const l = computeLayoutMetrics(pos);
    const sx = us * 0.42;
    const sy = H * 0.8;
    const gw = l.dc * sx + us;
    const gh = (l.n - 1) * sy + H;
    const y0 = Math.max(0, (arenaSize.ah - gh) / 2);
    const x0 = Math.max(0, arenaSize.rw * 0.94 - gw);

    return units.map((u, i) => {
      const q = SLOTS[pos[i] ?? 0];
      const x = x0 + (q[0] - l.minc) * sx;
      const stagger =
        l.n === 1 && l.dc > 0
          ? (((q[0] - l.minc) / 2) % 2 ? 1 : -1) * H * 0.06
          : 0;
      const top = Math.max(0, y0 + l.rr.indexOf(q[1]) * sy + stagger);
      const uKey = `${side}${i}`;
      const isDead = u.hp <= 0;
      const isAct = actId === uKey && !isDead;
      const isTarget = i === frontIdx && !isDead;
      const isWinner =
        (cheerSide === 'win' && side === 'p') || (cheerSide === 'lose' && side === 'f');
      const isLoser =
        (cheerSide === 'win' && side === 'f') || (cheerSide === 'lose' && side === 'p');

      const queuedCount = teamRef.current[side].q.filter((c) => c.u === i).length;
      const svg = u.mob ? getMobSvg(u.mob) : '';
      const auraColor = u.mob ? MOBS[u.mob].c : CLASSES[u.e].c;
      const rowScale = 0.94 + q[1] * 0.05;
      const rowZ = (q[1] - 1) * 18;
      const animClass = isDead
        ? 'anim-dead'
        : isWinner
        ? 'anim-cheer'
        : isLoser
        ? 'anim-sad'
        : hitMap[uKey]
        ? 'anim-hit'
        : u.hp / u.max < 0.3
        ? 'anim-low'
        : i % 3 === 1
        ? 'anim-sway'
        : i % 3 === 2
        ? 'anim-hop'
        : 'anim-bob';

      const unitPops = pops.filter((p) => p.target === uKey);

      return (
        <div
          key={uKey}
          ref={(el) => {
            unitRefs.current[uKey] = el;
          }}
          onClick={() => {
            if (busy || isDead || battleOutcome) return;
            sound.boop();
            triggerHaptic('tap');
            addPop(uKey, pick(['❤️', '✨', '😆', '🎵']), '#ffffff');
          }}
          style={{
            width: `${us}px`,
            [side === 'p' ? 'left' : 'right']: `${Math.max(0, x)}px`,
            top: `${top}px`,
            zIndex: q[1] * 10 + q[0],
            transform: `translateZ(${rowZ}px) scale(${rowScale})`,
            transformStyle: 'preserve-3d',
          }}
          className="absolute text-center select-none cursor-pointer"
        >
          {/* Queued card face-down indicators (Axie Classic style) */}
          {!isDead && queuedCount > 0 && !busy && (
            <div className="flex justify-center gap-0.5 mb-0.5">
              {Array.from({ length: queuedCount }, (_, ci) => (
                <span
                  key={ci}
                  className="inline-block w-3.5 h-4 rounded-[3px] border border-[#2d1b55] bg-[#FFA630] text-[8px] leading-4 text-[#4B2E83] font-bold shadow"
                >
                  {side === 'f' ? '?' : '✓'}
                </span>
              ))}
            </div>
          )}

          <p className="m-0 mb-0.5 font-display font-bold text-[11px] text-white whitespace-nowrap drop-shadow-[0_1.5px_0_#2d1b55] tabular-nums">
            {u.nm} 💨{u.spd}
          </p>

          <div className="h-3.5 bg-[#1e123c]/80 border-2 border-[#2d1b55] rounded-lg overflow-hidden relative mx-0.5 mb-1">
            <div
              className={`h-full transition-all duration-300 ${
                u.ls
                  ? 'bg-gradient-to-b from-[#ffea61] to-[#ff8c00]'
                  : 'bg-gradient-to-b from-[#d9f65a] to-[#86cc2c]'
              }`}
              style={{ width: `${Math.max(0, (u.hp / u.max) * 100)}%` }}
            />
            <span className="absolute inset-0 text-[10px] font-bold leading-[10px] text-white drop-shadow-[0_1px_1px_#2d1b55] tabular-nums">
              {u.ls
                ? `⚡${u.lsBars} LAST STAND`
                : `${Math.max(0, u.hp)}/${u.max}${
                    u.sh > 0
                      ? ` 🛡${u.sh}${u.shR === -1 ? '∞' : u.shR > 1 ? `(${u.shR}r)` : ''}`
                      : ''
                  }${u.ps > 0 ? ` ☠${u.ps}` : ''}`}
            </span>
          </div>

          {!isDead && (u.rgR > 0 || u.spT > 0 || u.nc > 0 || u.rfR > 0 || u.amR > 0 || u.jxR > 0 || u.disR > 0) && (
            <div className="flex flex-wrap justify-center gap-0.5 mb-0.5 text-[9px] font-bold leading-none text-white tabular-nums">
              {u.rgR > 0 && <span className="px-1 py-0.5 rounded bg-[#2a7b4f]/90">🌱{u.rgR}</span>}
              {u.spT > 0 && (
                <span className="px-1 py-0.5 rounded bg-[#2d5da8]/90">
                  {u.spD >= 0 ? '💨' : '🐌'}
                  {u.spT}
                </span>
              )}
              {u.nc > 0 && <span className="px-1 py-0.5 rounded bg-[#7b4fd1]/90">🔰{u.nc}</span>}
              {u.rfR > 0 && <span className="px-1 py-0.5 rounded bg-[#4b6cb7]/90">🪞{u.rfR}</span>}
              {u.amR > 0 && <span className="px-1 py-0.5 rounded bg-[#a83a4b]/90">⬇️{u.amR}</span>}
              {u.jxR > 0 && <span className="px-1 py-0.5 rounded bg-[#7332a8]/90">🌀{u.jxR}</span>}
              {u.disR > 0 && (
                <span className="px-1 py-0.5 rounded bg-[#9c2a2a]/90">
                  🚫{u.disDelay ? 'Next' : `${u.disR}r`}
                </span>
              )}
            </div>
          )}

          <div
            style={{ transformStyle: 'preserve-3d' }}
            className={`relative w-[82%] mx-auto ${animClass} ${
              isAct ? 'drop-shadow-[0_0_10px_#FF7BB5]' : ''
            }`}
          >
            {isAct && <span className="absolute -top-2 right-0 text-lg z-20">⚔️</span>}
            {isTarget && <span className="absolute -top-2 left-0 text-base z-20">🎯</span>}
            {u.sh > 0 && !isDead && (
              <div className="absolute -inset-1 rounded-full border-2 border-[#7de] bg-[#7de]/20 pointer-events-none" />
            )}
            {u.stun > 0 && !isDead && (
              <span className="absolute -top-4 left-1/2 -translate-x-1/2 text-lg anim-spin z-20">
                💫
              </span>
            )}
            {u.o ? (
              <BiboAvatar
                bibo={u.o}
                foe={side === 'f'}
                mirror={side === 'f'}
                className="w-full aspect-square [&_svg]:drop-shadow-[0_6px_0_rgba(45,27,85,0.32)]"
              />
            ) : (
              <div
                className={`w-full [&_svg]:w-full [&_svg]:block [&_svg]:drop-shadow-[0_6px_0_rgba(45,27,85,0.32)] ${
                  side === 'f' ? '[&_svg]:-scale-x-100' : ''
                }`}
                dangerouslySetInnerHTML={{ __html: svg }}
              />
            )}
          </div>

          {u.o && (
            <div className="flex gap-0.5 justify-center mt-0.5">
              {BODY_PARTS.map((k) => (
                <PartSlotIcon
                  key={k}
                  part={k}
                  cl={u.o!.p[k]}
                  className="w-2.5 h-2.5"
                  title={`${PART_NAMES[k]}: ${getBiboPartName(u.o!.p[k], k, u.o!.v?.[k] || 0)} (${CLASSES[u.o!.p[k]].n})`}
                />
              ))}
            </div>
          )}

          {/* 3D Tilted Glowing Battle Pedestal + Dynamic Shadow */}
          <div className="relative mx-auto w-[88%] h-5 -mt-1 pointer-events-none flex items-center justify-center">
            {!isDead && (
              <div
                className={`w-full h-7 rounded-full border-2 ${
                  isAct ? 'anim-pedestal' : ''
                }`}
                style={{
                  borderColor: isAct ? '#FFD43B' : auraColor,
                  background: `radial-gradient(ellipse, ${auraColor}55, ${auraColor}12 62%, transparent 74%)`,
                  boxShadow: isAct
                    ? `0 0 14px #FFD43B`
                    : isTarget
                    ? `0 0 10px #FF7BB5`
                    : `0 0 8px ${auraColor}66`,
                  transform: 'rotateX(68deg)',
                }}
              />
            )}
          </div>

          {unitPops.map((p) => (
            <div
              key={p.id}
              style={{ color: p.color, WebkitTextStroke: '1.5px #4B2E83' }}
              className="absolute left-1/3 top-4 font-display font-bold text-xl pointer-events-none z-30 whitespace-nowrap anim-pop"
            >
              {p.text}
            </div>
          ))}
        </div>
      );
    });
  };

  return (
    <div className="max-w-5xl mx-auto w-full px-3 py-2.5 flex flex-col h-[calc(100vh-64px)] min-h-[560px]">
      {/* Axie Classic Top HUD: Stage/Round | Turn Order Strip | Energy & Log */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-white font-display font-bold text-xs sm:text-sm">
        <div className="flex items-center gap-2">
          <div className="px-3 py-1 rounded-xl bg-gradient-to-b from-[#c98a55] to-[#a8683a] border-[3px] border-[#6e3b1f] tabular-nums">
            {mode === 'adv' ? `Stage ${stage}` : 'Arena'} · R{round}/20
          </div>
          {round >= 10 && (
            <div className="px-2.5 py-1 rounded-xl bg-[#9b1b30] border-2 border-[#2d1b55] text-[11px] tabular-nums">
              🩸 Bloodmoon -{getBloodmoonDamage(round)}
            </div>
          )}
        </div>

        {/* Turn Order Queue Bar */}
        <div
          className="flex items-center gap-1 bg-[#2d1b55]/85 border-2 border-[#2d1b55] rounded-xl px-2 py-1 overflow-x-auto max-w-full"
          title="Attack Turn Order (Speed > Low HP > Skill > Morale)"
        >
          <span className="text-[10px] opacity-75 mr-1 whitespace-nowrap">ORDER</span>
          {turnOrder.map((entry, idx) => {
            const key = `${entry.side}${entry.idx}`;
            const active = actId === key;
            const svg = entry.unit.mob
              ? getMobSvg(entry.unit.mob)
              : entry.unit.o
              ? getBiboSvg(entry.unit.o, entry.side === 'f')
              : '';
            return (
              <div
                key={key}
                className={`flex items-center gap-1 px-1.5 py-0.5 rounded-lg border-2 text-[10px] tabular-nums shrink-0 ${
                  entry.side === 'p'
                    ? 'border-[#7BE0A4] bg-[#2a1a5e]'
                    : 'border-[#FF7A7A] bg-[#4a1836]'
                } ${active ? 'ring-2 ring-[#FFD43B] scale-105' : ''}`}
              >
                <span className="opacity-70">{idx + 1}</span>
                <div
                  className="w-4 h-4 [&_svg]:w-full [&_svg]:h-full"
                  dangerouslySetInnerHTML={{ __html: svg }}
                />
                <span className="hidden sm:inline">{entry.unit.nm}</span>
              </div>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5">
          <span
            className="hidden sm:inline-block px-2.5 py-1 rounded-xl bg-[#2d1b55]/85 border-2 border-[#2d1b55] text-[11px] tabular-nums"
            title="Active Buff Duration Rules"
          >
            🛡 {buffRules.shieldRounds === 0 ? 'Keep' : `${buffRules.shieldRounds}r`} · ✨{' '}
            {buffRules.buffRounds}r
          </span>
          <button
            type="button"
            onClick={() => bgm.cycleMode()}
            title="Switch Background Music Track"
            className="px-2.5 py-1 rounded-xl bg-[#2d1b55]/85 border-2 border-[#2d1b55] text-xs cursor-pointer whitespace-nowrap"
          >
            {bgmMode === 'off'
              ? '🔇 BGM'
              : bgmMode === 'auto'
              ? `🎵 ${bgm.getTrackMeta(bgm.getAutoTrack()).label}`
              : `🎵 ${bgm.getTrackMeta(bgmMode).label}`}
          </button>
          <button
            type="button"
            onClick={() => setShowLog((v) => !v)}
            className="px-2.5 py-1 rounded-xl bg-[#2d1b55]/85 border-2 border-[#2d1b55] text-xs cursor-pointer"
          >
            Log ({battleLog.length})
          </button>
        </div>
      </div>

      {/* 4D Perspective Arena Stage */}
      <div
        ref={arenaRef}
        onPointerMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
          const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
          setStageTilt({ rx: 3 - ny * 4.5, ry: nx * 5.5 });
        }}
        onPointerLeave={() => setStageTilt({ rx: 3, ry: 0 })}
        style={{
          perspective: '1100px',
          transformStyle: 'preserve-3d',
        }}
        className={`relative flex-1 min-h-[240px] flex justify-between my-1 ${
          arenaJolt ? 'anim-arena-jolt' : ''
        }`}
      >
        <div
          className="absolute inset-0 flex justify-between transition-transform duration-200 ease-out"
          style={{
            transformStyle: 'preserve-3d',
            transform: `rotateX(${stageTilt.rx}deg) rotateY(${stageTilt.ry}deg) scale(${
              cameraPunch ? 1.03 : 1
            })`,
          }}
        >
          <div ref={playerRowRef} className="relative w-[49%] h-full [transform-style:preserve-3d]">
            {renderSideUnits('p')}
          </div>
          <div className="relative w-[49%] h-full [transform-style:preserve-3d]">
            {renderSideUnits('f')}
          </div>
        </div>

        {/* Arcing Ranged Projectiles */}
        {projectiles.map((fx) => {
          const color = CLASSES[fx.cc].c;
          const dark = CLASSES[fx.cc].dk;
          return (
            <div
              key={fx.id}
              ref={(el) => {
                if (el && !el.dataset.launched) {
                  el.dataset.launched = '1';
                  const mx = (fx.x0 + fx.x1) / 2;
                  const my = Math.min(fx.y0, fx.y1) - 42;
                  el.animate(
                    [
                      {
                        transform: `translate(${fx.x0}px, ${fx.y0}px) scale(0.75) rotate(0deg)`,
                        opacity: 0.9,
                      },
                      {
                        transform: `translate(${mx}px, ${my}px) scale(1.28) rotate(220deg)`,
                        opacity: 1,
                      },
                      {
                        transform: `translate(${fx.x1}px, ${fx.y1}px) scale(1.05) rotate(420deg)`,
                        opacity: 1,
                      },
                    ],
                    {
                      duration: 360,
                      easing: 'cubic-bezier(0.22, 0.61, 0.36, 1)',
                      fill: 'forwards',
                    }
                  );
                }
              }}
              className="absolute left-0 top-0 z-40 pointer-events-none"
            >
              <svg width="38" height="38" viewBox="0 0 38 38" className="drop-shadow-[0_0_8px_rgba(255,255,255,0.85)]">
                <circle cx="19" cy="19" r="14" fill={color} fillOpacity="0.35" />
                <polygon
                  points="19,3 24,14 35,19 24,24 19,35 14,24 3,19 14,14"
                  fill={color}
                  stroke={dark}
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                />
                <circle cx="19" cy="19" r="5" fill="#ffffff" />
              </svg>
            </div>
          );
        })}

        {/* Melee Slash, Shockwave Burst, Crit Starburst & Support Aura */}
        {impacts.map((imp) => (
          <div
            key={imp.id}
            style={{ left: `${imp.x - 48}px`, top: `${imp.y - 48}px` }}
            className="absolute w-24 h-24 z-40 pointer-events-none flex items-center justify-center"
          >
            <div
              className="absolute inset-3 rounded-full border-4 anim-shockwave"
              style={{
                borderColor: imp.kind === 'crit' ? '#FFD43B' : imp.color,
                boxShadow: `0 0 18px ${imp.kind === 'crit' ? '#FFD43B' : imp.color}`,
              }}
            />
            {(imp.kind === 'slash' || imp.kind === 'crit') && (
              <svg viewBox="0 0 96 96" className="w-24 h-24 anim-slash">
                <path
                  d="M14 78 Q48 34 84 14 Q56 48 22 84Z"
                  fill="#ffffff"
                  stroke={imp.kind === 'crit' ? '#FFD43B' : imp.color}
                  strokeWidth="3"
                  strokeLinejoin="round"
                />
                <path
                  d="M22 20 Q50 48 80 76 Q46 54 16 26Z"
                  fill={imp.kind === 'crit' ? '#FFD43B' : '#ffffff'}
                  opacity="0.85"
                />
              </svg>
            )}
            {imp.kind === 'crit' && (
              <span
                className="absolute -top-2 font-display font-bold text-sm text-[#FFD43B] drop-shadow-[0_2px_0_#4B2E83] anim-pop"
              >
                CRIT!
              </span>
            )}
          </div>
        ))}

        {/* Battle History Drawer */}
        {showLog && (
          <div className="absolute right-2 top-2 w-72 max-h-60 overflow-y-auto z-40 bg-[#1a0a24]/92 text-white border-2 border-[#4B2E83] rounded-2xl p-3 text-xs space-y-1.5 shadow-xl">
            <div className="flex items-center justify-between font-bold pb-1 border-b border-white/15">
              <span>Battle Log</span>
              <button
                type="button"
                onClick={() => setShowLog(false)}
                className="text-white/75 hover:text-white cursor-pointer"
              >
                Close
              </button>
            </div>
            {battleLog.length === 0 ? (
              <p className="opacity-70">No cards played yet.</p>
            ) : (
              battleLog.map((item) => (
                <div
                  key={item.id}
                  className={
                    item.side === 'p'
                      ? 'text-[#9ef0b8]'
                      : item.side === 'f'
                      ? 'text-[#ff9ec8]'
                      : 'text-[#ffd43b]'
                  }
                >
                  <span className="opacity-70 mr-1">[R{item.round}]</span>
                  {item.text}
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Status Banner + Energy + End Turn */}
      <div className="flex flex-wrap items-center justify-between gap-2 my-1.5">
        <div className="flex items-center gap-2">
          <div
            className="w-14 h-12 rounded-2xl bg-gradient-to-b from-[#ffd45a] to-[#FFA630] border-[3px] border-[#2d1b55] flex items-center justify-center font-display font-bold text-base text-[#4B2E83] tabular-nums shadow"
            title="Current Energy (max 10)"
          >
            ⚡{teamRef.current.p.en}/10
          </div>
          <div className="bg-[#2d1b55]/85 text-white border-2 border-[#2d1b55] rounded-xl px-3 py-1.5 text-xs sm:text-sm font-semibold">
            {message}
            {!busy && comboSummary ? ` · ${comboSummary}` : ''}
          </div>
        </div>

        <div className="flex items-center gap-2 ml-auto">
          {busy && (
            <button
              type="button"
              onClick={() => {
                fastRef.current = true;
                setFastMode(true);
              }}
              disabled={fastMode}
              className="py-2 px-4 rounded-xl bg-white text-[#4B2E83] font-bold text-sm border-[3px] border-[#4B2E83] cursor-pointer whitespace-nowrap shrink-0"
            >
              ⏩ Skip
            </button>
          )}
          <button
            type="button"
            disabled={busy || Boolean(battleOutcome)}
            onClick={handleEndTurn}
            className="py-2 px-6 rounded-2xl bg-[#FFA630] text-[#4B2E83] font-display font-bold text-base sm:text-lg border-[3px] border-[#4B2E83] shadow-[inset_0_4px_0_rgba(255,255,255,0.5),0_4px_0_#4B2E83] cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            End Turn ({teamRef.current.p.q.length})
          </button>
          <button
            type="button"
            onClick={onBackToLobby}
            className="py-2 px-3.5 rounded-xl bg-white/90 text-[#4B2E83] font-bold text-xs sm:text-sm border-[3px] border-[#4B2E83] cursor-pointer whitespace-nowrap shrink-0"
          >
            Retreat
          </button>
        </div>
      </div>

      {/* Axie Classic Bottom Row: Deck Pile | Card Hand | Discard Pile */}
      <div className="flex items-stretch gap-2 bg-[#2d1b55]/50 rounded-2xl p-2">
        <div
          className="hidden sm:flex flex-col items-center justify-center w-16 rounded-xl bg-[#1a0a24]/80 border-2 border-[#4B2E83] text-white text-xs font-bold tabular-nums shrink-0"
          title="Cards remaining in draw pile"
        >
          <span className="text-lg">🃏</span>
          <span>Deck</span>
          <span className="text-[#FFD43B]">{teamRef.current.p.deck.length}</span>
        </div>

        <div className="flex-1 flex justify-start sm:justify-center gap-1.5 overflow-x-auto py-1 px-1 min-h-[126px]">
          {teamRef.current.p.hand.map((card) => {
            const qIndex = teamRef.current.p.q.indexOf(card);
            const unit = unitsRef.current.p[card.u];
            const isCombo =
              qIndex >= 0 &&
              teamRef.current.p.q.filter((z) => z.u === card.u).length > 1;
            const disabled =
              qIndex < 0 && (card.cost > teamRef.current.p.en || isCardDisabled(unit, card));
            const partVariant = unit.o?.v?.[card.part] ?? getCardVariantIdx(card);
            const svg = getPartPreviewBiboSvg(card.cc, card.part, partVariant, true);

            return (
              <button
                key={card.uid}
                type="button"
                onClick={() => {
                  if (lpTriggeredRef.current) {
                    lpTriggeredRef.current = false;
                    return;
                  }
                  toggleCardQueue(card);
                }}
                onPointerDown={() => {
                  if (lpTimerRef.current) window.clearTimeout(lpTimerRef.current);
                  lpTriggeredRef.current = false;
                  lpTimerRef.current = window.setTimeout(() => {
                    lpTriggeredRef.current = true;
                    setInspectCard(card);
                  }, 400);
                }}
                onPointerUp={() => {
                  if (lpTimerRef.current) window.clearTimeout(lpTimerRef.current);
                }}
                onPointerLeave={() => {
                  if (lpTimerRef.current) window.clearTimeout(lpTimerRef.current);
                }}
                onContextMenu={(e) => {
                  e.preventDefault();
                  setInspectCard(card);
                }}
                style={{
                  backgroundColor: CLASSES[card.cc].c,
                  borderColor: CLASSES[card.cc].dk,
                }}
                className={`relative w-[84px] sm:w-[92px] shrink-0 rounded-xl border-[3px] pt-2 pb-1 px-1 flex flex-col items-center text-[#4B2E83] font-display font-bold cursor-pointer transition-transform duration-150 select-none ${
                  qIndex >= 0
                    ? `-translate-y-2 ${
                        isCombo
                          ? 'ring-3 ring-[#FFD43B] shadow-[0_0_12px_#FFD43B]'
                          : 'ring-3 ring-[#FF7BB5]'
                      }`
                    : ''
                } ${
                  disabled
                    ? 'opacity-45'
                    : 'shadow-[inset_0_4px_0_rgba(255,255,255,0.5),0_4px_0_#2d1b55]'
                }`}
              >
                {/* Energy Orb */}
                <span className="absolute -top-2 -left-1.5 w-6 h-6 rounded-full bg-gradient-to-b from-white to-[#e8b8ff] border-2 border-[#2d1b55] text-[#7b2fb3] text-xs flex items-center justify-center tabular-nums">
                  {card.cost}
                </span>

                {/* Queued Order */}
                {qIndex >= 0 && (
                  <span className="absolute -top-2 -right-1.5 w-6 h-6 rounded-full bg-[#FF7BB5] border-2 border-[#2d1b55] text-white text-xs flex items-center justify-center tabular-nums">
                    {qIndex + 1}
                  </span>
                )}

                {/* Attack & Shield Hex Indicators */}
                <span className="absolute left-0.5 top-5 bg-[#e0541a] text-white text-[9px] px-1 rounded tabular-nums">
                  ⚔{card.atk}
                </span>
                <span className="absolute left-0.5 top-9 bg-[#1f9a7a] text-white text-[9px] px-1 rounded tabular-nums">
                  🛡{card.def}
                </span>

                <div
                  className="w-10 h-10 ml-4 bg-white/55 rounded-lg mb-0.5 p-0.5 [&_svg]:w-full [&_svg]:h-full"
                  dangerouslySetInnerHTML={{ __html: svg }}
                />

                <div className="w-full bg-white/90 rounded px-1 py-0.5 text-[10px] leading-tight truncate text-center">
                  {card.nm}
                </div>

                <div className="text-[9px] leading-tight mt-0.5 opacity-95 flex items-center justify-center gap-0.5 max-w-full">
                  <PartSlotIcon part={card.part} cl={card.cc} className="w-3 h-3" withChip={false} />
                  <span className="truncate">
                    {PART_NAMES[card.part]}
                    {card.fx && EFFECTS[card.fx.split(',')[0].split(':')[0]]
                      ? ` ${EFFECTS[card.fx.split(',')[0].split(':')[0]][0]}`
                      : ''}
                    {isCombo ? ' 🔗' : ''}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        <div
          className="hidden sm:flex flex-col items-center justify-center w-16 rounded-xl bg-[#1a0a24]/80 border-2 border-[#4B2E83] text-white text-xs font-bold tabular-nums shrink-0"
          title="Cards in discard pile"
        >
          <span className="text-lg">♻️</span>
          <span>Disc</span>
          <span className="text-[#FF9EC8]">{teamRef.current.p.disc.length}</span>
        </div>
      </div>

      {/* Card Inspector Modal */}
      {inspectCard && (
        <div
          onClick={() => setInspectCard(null)}
          className="fixed inset-0 z-50 bg-[#4B2E83]/70 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-64 bg-[#FFF6E5] dark:bg-[#2a1a5e] border-4 border-[#4B2E83] rounded-3xl p-4 shadow-2xl"
          >
            <AbilityCardVisual
              card={inspectCard}
              variantIdx={unitsRef.current.p[inspectCard.u]?.o?.v?.[inspectCard.part]}
              subLabel={`Owner: ${unitsRef.current.p[inspectCard.u].nm} (+${Math.round(
                (unitsRef.current.p[inspectCard.u].skl / 250) * 100
              )}% combo dmg/card)`}
            />
            <button
              type="button"
              onClick={() => setInspectCard(null)}
              className="mt-3 w-full py-2 rounded-xl bg-[#FFA630] text-[#4B2E83] font-bold text-sm border-2 border-[#4B2E83] cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Battle Outcome Modal */}
      {battleOutcome && (
        <div className="fixed inset-0 z-50 bg-[#4B2E83]/85 flex items-center justify-center p-4">
          <div className="max-w-sm w-full bg-[#FFF6E5] dark:bg-[#2a1a5e] border-4 border-[#4B2E83] rounded-3xl p-6 text-center shadow-2xl">
            <h2 className="font-display text-3xl font-bold mb-2">
              {battleOutcome.result === 'win'
                ? 'Victory!'
                : battleOutcome.result === 'draw'
                ? 'Draw!'
                : 'Defeat!'}
            </h2>
            <p className="text-base font-bold tabular-nums mb-4">
              +{battleOutcome.potReward} 🧪 Potions
              {mode === 'arena' &&
                ` · 🏆 ${
                  battleOutcome.result === 'win'
                    ? save.tro + 25
                    : battleOutcome.result === 'lose'
                    ? Math.max(0, save.tro - 15)
                    : save.tro
                }`}
              {mode === 'adv' && battleOutcome.result === 'win' && (
                <span className="block text-sm font-semibold mt-1 opacity-85">
                  Unlocked Stage {stage + 1}: {getAdventureStageName(stage + 1)}!
                </span>
              )}
            </p>
            <div className="flex gap-2">
              {(mode === 'arena' || battleOutcome.result === 'win') && (
                <button
                  type="button"
                  onClick={onNextBattle}
                  className="flex-1 py-2.5 px-4 rounded-2xl bg-[#FFA630] text-[#4B2E83] font-bold border-[3px] border-[#4B2E83] shadow-[0_4px_0_#4B2E83] cursor-pointer"
                >
                  {mode === 'adv' ? 'Next Stage' : 'Battle Again'}
                </button>
              )}
              <button
                type="button"
                onClick={onBackToLobby}
                className="flex-1 py-2.5 px-4 rounded-2xl bg-white dark:bg-[#1f1240] font-bold border-[3px] border-[#4B2E83] shadow-[0_4px_0_#4B2E83] cursor-pointer"
              >
                Lobby
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
