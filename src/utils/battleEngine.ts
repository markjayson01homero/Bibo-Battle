import {
  BIBO_NAMES,
  BODY_PARTS,
  CARD_CATALOG,
  CLASS_KEYS,
  FORMATION_PRESETS,
  MOBS,
  SLOTS,
  biboStats,
  mkBibo,
  pick,
} from '../data/biboCatalog';
import type {
  BattleCard,
  BattleUnit,
  Bibo,
  BodyPart,
  BuffDurationRules,
  MobKey,
} from '../types/bibo';

const BUFF_RULES_KEY = 'bibo-buff-rules-v1';

export const DEFAULT_BUFF_RULES: BuffDurationRules = {
  shieldRounds: 1,
  buffRounds: 3,
  debuffRounds: 3,
  effectRounds: 1,
};

export const BUFF_RULE_PRESETS: { name: string; desc: string; rules: BuffDurationRules }[] = [
  {
    name: 'Axie Classic',
    desc: 'Shield resets every round; buffs 3r, effects 1r',
    rules: { shieldRounds: 1, buffRounds: 3, debuffRounds: 3, effectRounds: 1 },
  },
  {
    name: 'Shield Carryover',
    desc: 'Unused shield carries to next round (2r)',
    rules: { shieldRounds: 2, buffRounds: 3, debuffRounds: 3, effectRounds: 1 },
  },
  {
    name: 'Keep Shield',
    desc: 'Shield stays until broken; buffs 4r, effects 2r',
    rules: { shieldRounds: 0, buffRounds: 4, debuffRounds: 4, effectRounds: 2 },
  },
];

export function loadBuffRules(): BuffDurationRules {
  try {
    const raw = localStorage.getItem(BUFF_RULES_KEY);
    if (!raw) return { ...DEFAULT_BUFF_RULES };
    const parsed = JSON.parse(raw) as Partial<BuffDurationRules>;
    return {
      shieldRounds: typeof parsed.shieldRounds === 'number' ? parsed.shieldRounds : 1,
      buffRounds: typeof parsed.buffRounds === 'number' ? Math.max(1, Math.min(6, parsed.buffRounds)) : 3,
      debuffRounds: typeof parsed.debuffRounds === 'number' ? Math.max(1, Math.min(6, parsed.debuffRounds)) : 3,
      effectRounds: typeof parsed.effectRounds === 'number' ? Math.max(1, Math.min(4, parsed.effectRounds)) : 1,
    };
  } catch {
    return { ...DEFAULT_BUFF_RULES };
  }
}

export function saveBuffRules(rules: BuffDurationRules): void {
  try {
    localStorage.setItem(BUFF_RULES_KEY, JSON.stringify(rules));
  } catch {
    // ignore storage errors
  }
}

// Full 6-part body card roster (Horn, Mouth, Back, Tail, Eyes, Ears) = 6 cards per Bibo (18-card team deck)
export const COMBAT_PARTS: BodyPart[] = BODY_PARTS;

export function getBiboCombatCards(o: Bibo, difficultyScale = 1): BattleCard[] {
  const cards: BattleCard[] = [];
  COMBAT_PARTS.forEach((k, idx) => {
    const list = CARD_CATALOG[o.p[k]][k];
    const variantIdx = ((o.v && o.v[k]) | 0) % list.length;
    const c = list[variantIdx];
    cards.push({
      uid: `${o.id}-${k}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
      u: 0,
      part: k,
      cc: o.p[k],
      nm: c[0],
      type: c[1],
      cost: c[2],
      atk: Math.round(c[3] * difficultyScale),
      def: c[4],
      fx: c[5] || '',
      pn: c[6],
      lv: c[7],
    });
  });
  return cards;
}

export function mkUnit(o: Bibo, difficultyScale: number): BattleUnit {
  const s = biboStats(o);
  const hp = Math.round(s[0] * difficultyScale);
  // 1 copy of each of the 6 body-part cards = balanced 6-card kit per unit (18-card team deck)
  const cards = getBiboCombatCards(o, difficultyScale);

  return {
    o,
    nm: o.nm,
    e: o.cl,
    hp,
    max: hp,
    spd: s[1],
    skl: s[2],
    mor: s[3],
    sh: 0,
    shR: 0,
    ls: 0,
    lsBars: 0,
    ps: 0,
    pd: 0,
    stun: 0,
    acted: 0,
    nc: 0,
    rf: null,
    rfR: 0,
    eb: 0,
    eg: '',
    egR: 0,
    spT: 0,
    spD: 0,
    disR: 0,
    disDelay: 0,
    dis: '',
    rgR: 0,
    amR: 0,
    am: 1,
    jxR: 0,
    cards,
  };
}

export function mkMobUnit(key: MobKey, difficultyScale: number): BattleUnit {
  const m = MOBS[key];
  const hp = Math.round(m.hp * difficultyScale);
  const cards: BattleCard[] = [];
  [0, 1].forEach((copy) => {
    m.cards.forEach((c, idx) => {
      cards.push({
        uid: `mob-${key}-${idx}-c${copy}-${Math.random().toString(36).slice(2, 6)}`,
        u: 0,
        part: c[6],
        cc: m.e,
        nm: c[0],
        type: c[1],
        cost: c[2],
        atk: Math.round(c[3] * difficultyScale),
        def: c[4],
        fx: c[5],
        pn: m.n,
        lv: 1,
      });
    });
  });

  return {
    mob: key,
    nm: m.n,
    e: m.e,
    hp,
    max: hp,
    spd: m.spd,
    skl: m.skl,
    mor: m.mor,
    sh: 0,
    shR: 0,
    ls: 0,
    lsBars: 0,
    ps: 0,
    pd: 0,
    stun: 0,
    acted: 0,
    nc: 0,
    rf: null,
    rfR: 0,
    eb: 0,
    eg: '',
    egR: 0,
    spT: 0,
    spD: 0,
    disR: 0,
    disDelay: 0,
    dis: '',
    rgR: 0,
    amR: 0,
    am: 1,
    jxR: 0,
    cards,
  };
}

export function getLastStandBars(morale: number): number {
  if (morale >= 52) return 4;
  if (morale >= 38) return 3;
  return 2;
}

export function getBloodmoonDamage(round: number): number {
  if (round < 10) return 0;
  return 50 + 30 * (round - 10);
}

export interface TurnOrderUnit {
  side: 'p' | 'f';
  idx: number;
  unit: BattleUnit;
}

export function computeTurnOrder(
  pUnits: BattleUnit[],
  fUnits: BattleUnit[]
): TurnOrderUnit[] {
  const list: TurnOrderUnit[] = [];
  pUnits.forEach((unit, idx) => {
    if (unit.hp > 0) list.push({ side: 'p', idx, unit });
  });
  fUnits.forEach((unit, idx) => {
    if (unit.hp > 0) list.push({ side: 'f', idx, unit });
  });

  // Axie Classic priority: Speed desc -> HP asc -> Skill desc -> Morale desc
  return list.sort((a, b) => {
    if (b.unit.spd !== a.unit.spd) return b.unit.spd - a.unit.spd;
    if (a.unit.hp !== b.unit.hp) return a.unit.hp - b.unit.hp;
    if (b.unit.skl !== a.unit.skl) return b.unit.skl - a.unit.skl;
    return b.unit.mor - a.unit.mor;
  });
}

export function getAdventureStageName(stage: number): string {
  const names = [
    'Whispering Woods',
    'Mossy Clearing',
    'Twilight Cavern',
    'Goblin Outpost',
    "Dragon's Roost",
    'Sunken Ruins',
    'Crag Fortress',
    'Amber Highlands',
    'Shadow Spire',
    'Crimson Sanctum',
  ];
  return names[(stage - 1) % names.length];
}

export function randomEnemyPos(): number[] {
  const keys = Object.keys(FORMATION_PRESETS);
  return FORMATION_PRESETS[pick(keys)].p.slice();
}

export function buildAdventureEnemies(stage: number, diffScale: number): BattleUnit[] {
  const pool: MobKey[] =
    stage < 3
      ? ['slime', 'mushroom', 'bat']
      : stage < 6
      ? ['goblin', 'wolf', 'skeleton', 'bat', 'mushroom']
      : ['golem', 'wolf', 'skeleton', 'goblin'];

  if (stage % 5 === 0) {
    const boss = mkMobUnit('dragon', diffScale);
    boss.nm = `👑 ${boss.nm}`;
    return [mkMobUnit(pick(pool), diffScale), boss, mkMobUnit(pick(pool), diffScale)];
  }
  return [mkMobUnit(pick(pool), diffScale), mkMobUnit(pick(pool), diffScale), mkMobUnit(pick(pool), diffScale)];
}

export function buildBotArenaEnemies(diffScale: number): BattleUnit[] {
  return [0, 1, 2].map(() => mkUnit(mkBibo(pick(CLASS_KEYS), pick(BIBO_NAMES), 0.35), diffScale));
}

export function getSlotCoords(side: 'p' | 'f', pos: number[], index: number): [number, number] {
  const q = SLOTS[pos[index] ?? 0];
  return [side === 'p' ? q[0] : 9 - q[0], q[1] * 1.7];
}

export function getNearestTargets(
  attackerSide: 'p' | 'f',
  attackerIdx: number,
  playerPos: number[],
  foePos: number[],
  defenders: BattleUnit[]
): number[] {
  const targetSide = attackerSide === 'p' ? 'f' : 'p';
  const a = getSlotCoords(attackerSide, attackerSide === 'p' ? playerPos : foePos, attackerIdx);
  const targetPos = targetSide === 'p' ? playerPos : foePos;
  const distances: [number, number][] = [];

  defenders.forEach((u, i) => {
    if (u.hp > 0) {
      const b = getSlotCoords(targetSide, targetPos, i);
      const dist = (a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1]) + Math.random() * 0.01;
      distances.push([i, dist]);
    }
  });

  return distances.sort((x, y) => x[1] - y[1]).map((z) => z[0]);
}

export function getFrontUnitIndex(units: BattleUnit[], pos: number[]): number {
  let best = -1;
  let bestCol = -1;
  units.forEach((u, i) => {
    const col = SLOTS[pos[i] ?? 0][0];
    if (u.hp > 0 && col > bestCol) {
      bestCol = col;
      best = i;
    }
  });
  return best;
}

export function isCardDisabled(unit: BattleUnit, card: BattleCard): boolean {
  return unit.disDelay === 0 && unit.disR > 0 && unit.dis === card.part;
}

export function computeLayoutMetrics(pos: number[]) {
  const cols = pos.map((s) => SLOTS[s][0]);
  const rows: number[] = [];
  pos.forEach((s) => {
    if (rows.indexOf(SLOTS[s][1]) < 0) rows.push(SLOTS[s][1]);
  });
  const minc = Math.min(...cols);
  return {
    dc: Math.max(...cols) - minc,
    minc,
    n: rows.length,
    rr: rows.sort((a, b) => a - b),
  };
}
