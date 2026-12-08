export type BiboClass = 'plant' | 'reptile' | 'aquatic' | 'bird' | 'bug' | 'beast';
export type BodyPart = 'horn' | 'mouth' | 'back' | 'tail' | 'eyes' | 'ears';
export type CardActionType = 'melee' | 'ranged' | 'support';

export interface Bibo {
  id: number;
  cl: BiboClass;
  nm: string;
  br: number;
  p: Record<BodyPart, BiboClass>;
  v: Record<BodyPart, number>;
  sold?: boolean;
  listed?: boolean;
}

export interface BiboCardDef {
  nm: string;
  type: CardActionType;
  cost: number;
  atk: number;
  def: number;
  fx: string;
  pn: string;
  lv: number;
  cc: BiboClass;
  part: BodyPart;
}

export interface BattleCard extends BiboCardDef {
  uid: string;
  u: number;
}

export interface BattleUnit {
  o?: Bibo;
  mob?: MobKey;
  nm: string;
  e: BiboClass;
  hp: number;
  max: number;
  spd: number;
  skl: number;
  mor: number;
  sh: number;
  shR: number;
  ls: number;
  lsBars: number;
  ps: number;
  pd: number;
  stun: number;
  acted: number;
  nc: number;
  rf: { melee?: number; ranged?: number } | null;
  rfR: number;
  eb: number;
  eg: string;
  egR: number;
  spT: number;
  spD: number;
  disR: number;
  disDelay: number;
  dis: string;
  rgR: number;
  amR: number;
  am: number;
  jxR: number;
  cards: BattleCard[];
}

export interface BuffDurationRules {
  shieldRounds: number;
  buffRounds: number;
  debuffRounds: number;
  effectRounds: number;
}

export interface BattleLogEntry {
  id: string;
  round: number;
  side: 'p' | 'f' | 'sys';
  text: string;
}

export type MobKey =
  | 'slime'
  | 'mushroom'
  | 'bat'
  | 'goblin'
  | 'wolf'
  | 'skeleton'
  | 'golem'
  | 'dragon';

export interface PlayerSave {
  uid: string;
  displayName: string;
  pot: number;
  tro: number;
  best: number;
  nextId: number;
  own: Bibo[];
  selectedTeam: number[];
  formationPos: number[];
  t: number;
}

export interface LadderEntry {
  uid: string;
  name: string;
  tro: number;
  w: number;
  l: number;
}

export interface OpponentInfo {
  name: string;
  tro: number;
  units: BattleUnit[];
  pos: number[];
}

export type AppSection = 'arena' | 'market' | 'cards' | 'account';
export type BattleMode = 'adv' | 'arena';
