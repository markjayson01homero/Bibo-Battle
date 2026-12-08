import { BODY_PARTS, CLASSES, MAX_BREEDS, MAX_OWNED } from '../data/biboCatalog';
import type { Bibo, BiboClass, BodyPart, PlayerSave } from '../types/bibo';

export function cleanBibo(raw: unknown, fallbackId = 0): Bibo {
  if (!raw || typeof raw !== 'object') {
    throw new Error('Invalid Bibo data');
  }
  const o = raw as Record<string, unknown>;
  const cl = String(o.cl || '') as BiboClass;
  if (!CLASSES[cl] || !o.p || typeof o.p !== 'object') {
    throw new Error('Invalid Bibo class or parts');
  }
  const rawP = o.p as Record<string, unknown>;
  const rawV = (o.v && typeof o.v === 'object' ? o.v : {}) as Record<string, unknown>;
  const p = {} as Record<BodyPart, BiboClass>;
  const v = {} as Record<BodyPart, number>;

  BODY_PARTS.forEach((k) => {
    const pk = String(rawP[k] || '') as BiboClass;
    p[k] = CLASSES[pk] ? pk : cl;
    const val = Number(rawV[k]) | 0;
    v[k] = Math.max(0, Math.min(11, val));
  });

  const cleanName = String(o.nm || 'Bibo')
    .replace(/[^\w ]/g, '')
    .trim()
    .slice(0, 12);

  return {
    id: Math.max(0, Number(o.id ?? fallbackId) | 0),
    cl,
    p,
    v,
    nm: cleanName || 'Bibo',
    br: Math.max(0, Math.min(MAX_BREEDS, Number(o.br) | 0)),
  };
}

export function encodeBiboSaveCode(save: PlayerSave): string {
  const payload = {
    u: save.displayName.replace(/\W/g, '').slice(0, 12) || 'Trainer',
    f: 1,
    pot: save.pot,
    tro: save.tro,
    best: save.best,
    own: save.own,
    t: save.t || Date.now(),
    n: save.nextId,
  };
  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  let bin = '';
  bytes.forEach((b) => {
    bin += String.fromCharCode(b);
  });
  return 'BIBO1:' + btoa(bin);
}

export function decodeBiboSaveCode(code: string): {
  pot: number;
  tro: number;
  best: number;
  nextId: number;
  t: number;
  own: Bibo[];
} {
  const trimmed = code.trim();
  if (!trimmed.startsWith('BIBO1:')) {
    throw new Error('Code must start with BIBO1:');
  }
  const bin = atob(trimmed.slice(6));
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  const json = new TextDecoder().decode(bytes);
  const d = JSON.parse(json) as Record<string, unknown>;
  if (!Array.isArray(d.own) || d.own.length > MAX_OWNED) {
    throw new Error('Invalid Bibo list in code');
  }
  const own = d.own.map((item, idx) => cleanBibo(item, idx + 1));
  const maxId = own.reduce((acc, b) => Math.max(acc, b.id), 0);
  return {
    pot: Math.max(0, Number(d.pot) | 0),
    tro: Math.max(0, Number(d.tro) | 0),
    best: Math.max(0, Number(d.best) | 0),
    nextId: Math.max(Number(d.n) | 0 || 1, maxId + 1),
    t: Number(d.t) | 0,
    own,
  };
}
