import React, { useEffect, useMemo, useState } from 'react';
import {
  BIBO_NAMES,
  BODY_PARTS,
  CLASSES,
  CLASS_KEYS,
  MAX_BREEDS,
  MAX_OWNED,
  biboPrice,
  mkBibo,
  pick,
  purityCount,
  rnd,
} from '../data/biboCatalog';
import type { Bibo, BiboClass, BodyPart, PlayerSave } from '../types/bibo';
import { cleanBibo } from '../utils/saveCode';
import { sound } from '../utils/sound';
import { BiboInspectorModal, BiboTile } from './BiboCardVisual';

interface MarketAndBreedingProps {
  save: PlayerSave;
  onUpdateSave: (next: PlayerSave) => void;
}

const MARKET_STORAGE_PREFIX = 'bibo-market-v2-';

function loadMarketStock(uid: string, startId: number): Bibo[] {
  if (typeof window !== 'undefined') {
    try {
      const raw = localStorage.getItem(`${MARKET_STORAGE_PREFIX}${uid}`);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return parsed.map((item, idx) => {
            const cleaned = cleanBibo(item, startId + idx);
            const rawObj = item as Record<string, unknown>;
            return {
              ...cleaned,
              listed: Boolean(rawObj?.listed),
            };
          });
        }
      }
    } catch {
      // Fallback to freshly generated stock
    }
  }
  return generateMarketStock(startId).list;
}

function saveMarketStock(uid: string, list: Bibo[]) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(`${MARKET_STORAGE_PREFIX}${uid}`, JSON.stringify(list));
  } catch {
    // Storage unavailable or full
  }
}

function makeHybridFullBreed(cl: BiboClass, id: number): Bibo {
  const o = mkBibo(cl, pick(BIBO_NAMES), 0.65, id);
  // Guarantee at least 2 cross-class parts for varied hybrid builds
  if (purityCount(o) > 4) {
    const others = CLASS_KEYS.filter((k) => k !== cl);
    const swapParts = BODY_PARTS.slice().sort(() => Math.random() - 0.5).slice(0, 2);
    swapParts.forEach((part) => {
      o.p[part] = pick(others);
    });
  }
  o.br = MAX_BREEDS;
  o.sold = false;
  return o;
}

function generateMarketStock(startId: number): { list: Bibo[]; nextId: number } {
  const shuffled = CLASS_KEYS.slice().sort(() => Math.random() - 0.5);
  let idCounter = startId;
  const list: Bibo[] = [];

  // 1 Pure-Breed (0/7 Breeds, 6/6 Pure) per class
  shuffled.forEach((cl) => {
    const pureVirgin = mkBibo(cl, pick(BIBO_NAMES), 0, idCounter++);
    pureVirgin.br = 0;
    pureVirgin.sold = false;
    list.push(pureVirgin);
  });

  // 2 Full-Breed (7/7 Breeds) per class: 1 pure class build + 1 cross-class hybrid build
  shuffled.forEach((cl) => {
    const pureFull = mkBibo(cl, pick(BIBO_NAMES), 0, idCounter++);
    pureFull.br = MAX_BREEDS;
    pureFull.sold = false;
    list.push(pureFull);

    list.push(makeHybridFullBreed(cl, idCounter++));
  });

  return { list, nextId: idCounter };
}

export const MarketAndBreeding: React.FC<MarketAndBreedingProps> = ({ save, onUpdateSave }) => {
  const [subTab, setSubTab] = useState<'market' | 'breed'>('market');
  const [stock, setStock] = useState<Bibo[]>(() => loadMarketStock(save.uid, save.nextId));
  const [classFilter, setClassFilter] = useState<BiboClass | 'all'>('all');
  const [breedFilter, setBreedFilter] = useState<'all' | 'pure' | 'full'>('all');
  const [parents, setParents] = useState<number[]>([]);
  const [hatching, setHatching] = useState(false);
  const [hatchedKid, setHatchedKid] = useState<Bibo | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [inspectedBibo, setInspectedBibo] = useState<Bibo | null>(null);

  useEffect(() => {
    setStock(loadMarketStock(save.uid, save.nextId));
  }, [save.uid]);

  const updateStock = (nextStock: Bibo[]) => {
    setStock(nextStock);
    saveMarketStock(save.uid, nextStock);
  };

  const filteredPureStock = useMemo(
    () =>
      stock.filter((b) => {
        if (b.br >= MAX_BREEDS) return false;
        if (classFilter !== 'all' && b.cl !== classFilter) return false;
        return true;
      }),
    [stock, classFilter]
  );

  const filteredFullStock = useMemo(
    () =>
      stock.filter((b) => {
        if (b.br < MAX_BREEDS) return false;
        if (classFilter !== 'all' && b.cl !== classFilter) return false;
        return true;
      }),
    [stock, classFilter]
  );

  const handleBuy = (biboId: number) => {
    const item = stock.find((b) => b.id === biboId);
    if (!item) return;
    if (save.own.length >= MAX_OWNED) {
      setStatusMessage(`Roster is full (max ${MAX_OWNED} Bibos). Sell one first.`);
      return;
    }
    const cost = biboPrice(item);
    if (save.pot < cost) {
      setStatusMessage(`Need 🧪 ${cost} Potions to adopt ${item.nm}.`);
      return;
    }
    sound.heal();
    const updatedStock = stock.filter((b) => b.id !== biboId);
    updateStock(updatedStock);

    const bought: Bibo = {
      id: item.id,
      cl: item.cl,
      nm: item.nm,
      p: { ...item.p },
      v: { ...item.v },
      br: item.br ?? 0,
    };
    const nextOwn = [...save.own, bought];
    const nextSelected =
      save.selectedTeam.length < 3
        ? nextOwn.slice(0, 3).map((_, i) => i)
        : save.selectedTeam;

    onUpdateSave({
      ...save,
      pot: save.pot - cost,
      nextId: Math.max(save.nextId, item.id + 1),
      own: nextOwn,
      selectedTeam: nextSelected,
      t: Date.now(),
    });
    const breedNote = bought.br >= MAX_BREEDS ? ' (Full Breed 7/7)' : '';
    setStatusMessage(`Adopted ${bought.nm} (#${bought.id})${breedNote} for 🧪 ${cost} and removed from Market.`);
  };

  const handleRefresh = () => {
    if (save.pot < 10) {
      setStatusMessage('Need 🧪 10 Potions to refresh Market stock.');
      return;
    }
    sound.cardSelect();
    const maxListedId = stock.reduce((acc, b) => Math.max(acc, b.id), 0);
    const maxOwnedId = save.own.reduce((acc, b) => Math.max(acc, b.id), 0);
    const startId = Math.max(save.nextId, maxListedId + 1, maxOwnedId + 1);
    const { list, nextId } = generateMarketStock(startId);
    const playerListings = stock.filter((b) => b.listed);
    updateStock([...playerListings, ...list]);
    onUpdateSave({
      ...save,
      pot: save.pot - 10,
      nextId,
      t: Date.now(),
    });
    setStatusMessage('Market refreshed with Pure-Breed (0/7) & Full-Breed (7/7) Bibos across all classes.');
  };

  const handleSell = (idx: number) => {
    if (save.own.length <= 3) return;
    const target = save.own[idx];
    if (!target) return;
    const refund = Math.floor(biboPrice(target) / 2);
    const nextOwn = save.own.filter((_, i) => i !== idx);

    // Preserve remaining selected team members and fill up to 3 if needed
    const remapped = save.selectedTeam
      .filter((teamIdx) => teamIdx !== idx)
      .map((teamIdx) => (teamIdx > idx ? teamIdx - 1 : teamIdx))
      .filter((teamIdx, pos, arr) => teamIdx >= 0 && teamIdx < nextOwn.length && arr.indexOf(teamIdx) === pos);
    for (let i = 0; i < nextOwn.length && remapped.length < 3; i++) {
      if (!remapped.includes(i)) remapped.push(i);
    }

    const listedBibo: Bibo = {
      id: target.id,
      cl: target.cl,
      nm: target.nm,
      p: { ...target.p },
      v: { ...target.v },
      br: target.br ?? 0,
      listed: true,
    };
    const nextStock = [listedBibo, ...stock.filter((b) => b.id !== listedBibo.id)];
    updateStock(nextStock);

    if (classFilter !== 'all' && classFilter !== listedBibo.cl) {
      setClassFilter('all');
    }
    if (breedFilter === 'pure' && listedBibo.br >= MAX_BREEDS) {
      setBreedFilter('all');
    } else if (breedFilter === 'full' && listedBibo.br < MAX_BREEDS) {
      setBreedFilter('all');
    }

    setParents([]);
    sound.cardDeselect();
    onUpdateSave({
      ...save,
      pot: save.pot + refund,
      own: nextOwn,
      selectedTeam: remapped,
      t: Date.now(),
    });
    setStatusMessage(`Sold ${target.nm} (#${target.id}) for 🧪 ${refund} and added to the Marketplace!`);
  };

  const breedCost =
    parents.length === 2
      ? 30 + 10 * ((save.own[parents[0]]?.br || 0) + (save.own[parents[1]]?.br || 0))
      : 0;

  const toggleParent = (idx: number) => {
    if (save.own[idx].br >= MAX_BREEDS) return;
    setParents((prev) => {
      if (prev.includes(idx)) return prev.filter((x) => x !== idx);
      if (prev.length < 2) return [...prev, idx];
      return prev;
    });
  };

  const handleHatch = () => {
    if (parents.length !== 2) return;
    if (save.own.length >= MAX_OWNED) {
      setStatusMessage(`Roster is full (max ${MAX_OWNED} Bibos).`);
      return;
    }
    const a = save.own[parents[0]];
    const b = save.own[parents[1]];
    if (!a || !b || save.pot < breedCost) return;

    const cl = Math.random() < 0.1 ? pick(CLASS_KEYS) : pick([a.cl, b.cl]);
    const p = {} as Record<BodyPart, typeof cl>;
    const v = {} as Record<BodyPart, number>;
    BODY_PARTS.forEach((k) => {
      const mutate = Math.random() < 0.12;
      const src = pick([a, b]);
      p[k] = mutate ? pick(CLASS_KEYS) : src.p[k];
      v[k] = mutate ? rnd(0, 11) : ((src.v && src.v[k]) | 0);
    });

    const rawNm =
      a.nm.slice(0, Math.ceil(a.nm.length / 2)) +
      b.nm.slice(Math.floor(b.nm.length / 2)).toLowerCase();
    const kid: Bibo = {
      id: save.nextId,
      cl,
      p,
      v,
      br: 0,
      nm: rawNm.charAt(0).toUpperCase() + rawNm.slice(1),
    };

    const nextOwn = save.own.map((item, idx) =>
      idx === parents[0] || idx === parents[1] ? { ...item, br: item.br + 1 } : item
    );
    nextOwn.push(kid);

    setParents([]);
    setHatching(true);
    setHatchedKid(null);
    sound.victory();

    onUpdateSave({
      ...save,
      pot: save.pot - breedCost,
      nextId: save.nextId + 1,
      own: nextOwn,
      t: Date.now(),
    });

    setTimeout(() => {
      setHatching(false);
      setHatchedKid(kid);
    }, 1500);
  };

  return (
    <div className="max-w-5xl mx-auto w-full px-4 py-6">
      <div className="bg-[#FFF6E5] dark:bg-[#2a1a5e] border-4 border-[#4B2E83] rounded-3xl p-5 sm:p-6 shadow-[0_8px_0_#2d1b55]">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#4B2E83]/15 dark:border-white/15">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold">
              Bibo Market &amp; Breeding Lab
            </h1>
            <p className="text-sm opacity-80 mt-0.5 tabular-nums">
              Available Potions: 🧪 {save.pot} · Roster: {save.own.length}/{MAX_OWNED}
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-[#4B2E83]/10 dark:bg-black/25 rounded-xl">
            <button
              type="button"
              onClick={() => setSubTab('market')}
              className={`px-4 py-2 text-sm font-bold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                subTab === 'market'
                  ? 'bg-[#FFA630] text-[#4B2E83] shadow-sm'
                  : 'hover:bg-white/40 dark:hover:bg-white/10'
              }`}
            >
              Market
            </button>
            <button
              type="button"
              onClick={() => setSubTab('breed')}
              className={`px-4 py-2 text-sm font-bold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                subTab === 'breed'
                  ? 'bg-[#FFA630] text-[#4B2E83] shadow-sm'
                  : 'hover:bg-white/40 dark:hover:bg-white/10'
              }`}
            >
              Breeding Lab
            </button>
          </div>
        </div>

        {statusMessage && (
          <div className="mt-4 px-4 py-2.5 rounded-xl bg-white/80 dark:bg-[#1f1240] border-2 border-[#4B2E83] text-sm font-semibold">
            {statusMessage}
          </div>
        )}

        {subTab === 'market' ? (
          <div className="mt-6 space-y-8">
            {/* Marketplace Filter Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setClassFilter('all')}
                  className={`px-3 py-1.5 rounded-xl border-2 border-[#4B2E83] text-xs font-bold cursor-pointer ${
                    classFilter === 'all'
                      ? 'bg-[#FFA630] text-[#4B2E83]'
                      : 'bg-white/80 dark:bg-[#1f1240] text-[#4B2E83] dark:text-[#FFF6E5]'
                  }`}
                >
                  All Classes
                </button>
                {CLASS_KEYS.map((cl) => (
                  <button
                    key={cl}
                    type="button"
                    onClick={() => setClassFilter(cl)}
                    style={
                      classFilter === cl ? { backgroundColor: CLASSES[cl].c } : undefined
                    }
                    className={`px-2.5 py-1.5 rounded-xl border-2 border-[#4B2E83] text-xs font-bold cursor-pointer ${
                      classFilter === cl
                        ? 'text-[#4B2E83] ring-2 ring-[#FF7BB5]'
                        : 'bg-white/80 dark:bg-[#1f1240] text-[#4B2E83] dark:text-[#FFF6E5]'
                    }`}
                  >
                    {CLASSES[cl].i} {CLASSES[cl].n}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={breedFilter}
                  onChange={(e) => setBreedFilter(e.target.value as 'all' | 'pure' | 'full')}
                  aria-label="Filter by Breed Status"
                  className="px-3 py-1.5 rounded-xl bg-white dark:bg-[#1f1240] border-2 border-[#4B2E83] text-xs font-bold"
                >
                  <option value="all">All Breeds (0/7 &amp; 7/7)</option>
                  <option value="pure">Pure 0/7 Breeds</option>
                  <option value="full">Full Breed 7/7 (Discounted)</option>
                </select>
                <button
                  type="button"
                  onClick={handleRefresh}
                  disabled={save.pot < 10}
                  className="px-4 py-1.5 rounded-xl bg-[#FFA630] text-[#4B2E83] font-bold text-xs sm:text-sm border-[3px] border-[#4B2E83] shadow-[0_3px_0_#4B2E83] cursor-pointer disabled:opacity-45 whitespace-nowrap shrink-0"
                >
                  Refresh Stock (🧪 10)
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs font-bold opacity-80 tabular-nums">
              <span>Market Available: {stock.length} Bibos</span>
              <span>Showing: {(breedFilter === 'pure' ? filteredPureStock.length : breedFilter === 'full' ? filteredFullStock.length : filteredPureStock.length + filteredFullStock.length)}</span>
            </div>

            {stock.length === 0 ? (
              <div className="rounded-2xl border-2 border-dashed border-[#4B2E83]/40 p-6 text-center space-y-3">
                <p className="font-display font-bold text-lg">
                  All Bibos in the Market have been adopted!
                </p>
                <p className="text-sm opacity-80">
                  Sell one of your extra Bibos below to list it here, or refresh stock for 🧪 10.
                </p>
              </div>
            ) : (
              (breedFilter === 'pure'
                ? filteredPureStock.length
                : breedFilter === 'full'
                ? filteredFullStock.length
                : filteredPureStock.length + filteredFullStock.length) === 0 && (
                <div className="rounded-2xl border-2 border-dashed border-[#4B2E83]/40 p-5 text-center text-sm opacity-80">
                  No Bibos match the current Class / Breed filter.
                </div>
              )
            )}

            {breedFilter !== 'pure' && filteredFullStock.length > 0 && (
              <div>
                <div className="mb-3">
                  <h2 className="font-display text-xl font-bold">
                    Full-Breed Collection (7/7 Breeds · {filteredFullStock.length})
                  </h2>
                  <p className="text-sm opacity-80">
                    Battle-ready 7/7 Full-Breed pure &amp; cross-class Bibos across all 6 classes at discounted Potion prices.
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
                  {filteredFullStock.map((b) => (
                    <BiboTile
                      key={b.id}
                      bibo={b}
                      showPurity
                      showBreed
                      footerText={
                        b.listed
                          ? `Listed · Buy 🧪 ${biboPrice(b)}`
                          : `Buy · 🧪 ${biboPrice(b)}`
                      }
                      onClick={() => handleBuy(b.id)}
                      onInspect={() => setInspectedBibo(b)}
                    />
                  ))}
                </div>
              </div>
            )}

            {breedFilter !== 'full' && filteredPureStock.length > 0 && (
              <div className={breedFilter === 'all' && filteredFullStock.length > 0 ? 'pt-6 border-t border-[#4B2E83]/15 dark:border-white/15' : ''}>
                <div className="mb-3">
                  <h2 className="font-display text-xl font-bold">
                    Adoption &amp; Breedable Bibos (0–6/7 Breeds · {filteredPureStock.length})
                  </h2>
                  <p className="text-sm opacity-80">
                    Fresh 0/7 pure breeds and player-sold Bibos ready to battle or breed in the Lab.
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
                  {filteredPureStock.map((b) => (
                    <BiboTile
                      key={b.id}
                      bibo={b}
                      showPurity
                      showBreed
                      footerText={
                        b.listed
                          ? `Listed · Buy 🧪 ${biboPrice(b)}`
                          : `Buy · 🧪 ${biboPrice(b)}`
                      }
                      onClick={() => handleBuy(b.id)}
                      onInspect={() => setInspectedBibo(b)}
                    />
                  ))}
                </div>
              </div>
            )}

            <div className="pt-6 border-t border-[#4B2E83]/15 dark:border-white/15">
              <h2 className="font-display text-xl font-bold">Sell Bibos to Marketplace</h2>
              <p className="text-sm opacity-80 mb-3">
                You must keep at least 3 Bibos on your roster. Sold Bibos give half Potion value and are added to the Market above.
              </p>
              <div className="flex flex-wrap gap-2">
                {save.own.map((o, i) => (
                  <button
                    key={`${o.id}-${o.nm}-${i}`}
                    type="button"
                    disabled={save.own.length <= 3}
                    onClick={() => handleSell(i)}
                    className="px-3 py-2 rounded-xl bg-white dark:bg-[#1f1240] text-[#4B2E83] dark:text-[#FFF6E5] border-2 border-[#4B2E83] text-xs font-bold tabular-nums cursor-pointer hover:bg-[#FFD43B]/30 disabled:opacity-40 disabled:cursor-default whitespace-nowrap shrink-0"
                  >
                    {CLASSES[o.cl].i} {o.nm} #{o.id} ({o.br}/{MAX_BREEDS}) · Sell 🧪 {Math.floor(biboPrice(o) / 2)}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-6">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
              <div>
                <h2 className="font-display text-xl font-bold">Select 2 Parents</h2>
                <p className="text-sm opacity-80">
                  Each body part comes from either parent with a 12% chance to mutate (max {MAX_BREEDS} breeds each).
                </p>
              </div>
              <button
                type="button"
                disabled={parents.length !== 2 || save.pot < breedCost}
                onClick={handleHatch}
                className="px-5 py-2.5 rounded-xl bg-[#FFA630] text-[#4B2E83] font-bold text-base border-[3px] border-[#4B2E83] shadow-[0_4px_0_#4B2E83] cursor-pointer disabled:opacity-45 whitespace-nowrap shrink-0 tabular-nums"
              >
                {parents.length === 2 ? `Breed Parents · 🧪 ${breedCost}` : 'Pick 2 Parents'}
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {save.own.map((o, i) => {
                const order = parents.indexOf(i);
                return (
                  <BiboTile
                    key={`${o.id}-${i}`}
                    bibo={o}
                    selectedOrder={order >= 0 ? order + 1 : undefined}
                    disabled={o.br >= MAX_BREEDS}
                    footerText={`Breeds: ${o.br}/${MAX_BREEDS}`}
                    onClick={() => toggleParent(i)}
                    onInspect={() => setInspectedBibo(o)}
                  />
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Hatching Overlay */}
      {(hatching || hatchedKid) && (
        <div className="fixed inset-0 z-50 bg-[#4B2E83]/85 flex items-center justify-center p-4">
          <div className="max-w-xs w-full bg-[#FFF6E5] dark:bg-[#2a1a5e] border-4 border-[#4B2E83] rounded-3xl p-6 text-center shadow-2xl">
            {hatching ? (
              <>
                <h2 className="font-display text-2xl font-bold mb-4">Hatching Egg...</h2>
                <div className="text-7xl inline-block anim-egg my-4">🥚</div>
                <p className="text-sm opacity-80">Combining parent traits and genes...</p>
              </>
            ) : hatchedKid ? (
              <>
                <h2 className="font-display text-2xl font-bold mb-3">A New Bibo Hatched!</h2>
                <div className="max-w-[200px] mx-auto mb-4">
                  <BiboTile bibo={hatchedKid} showPurity />
                </div>
                <button
                  type="button"
                  onClick={() => setHatchedKid(null)}
                  className="w-full py-2.5 px-5 rounded-2xl bg-[#FFA630] text-[#4B2E83] font-bold border-[3px] border-[#4B2E83] shadow-[0_4px_0_#4B2E83] cursor-pointer"
                >
                  Collect Bibo
                </button>
              </>
            ) : null}
          </div>
        </div>
      )}

      {inspectedBibo && (
        <BiboInspectorModal
          bibo={inspectedBibo}
          onClose={() => setInspectedBibo(null)}
        />
      )}
    </div>
  );
};
