import React, { useMemo, useState } from 'react';
import {
  BODY_PARTS,
  CLASSES,
  CLASS_KEYS,
  EFFECTS,
  PART_CATALOG,
  PART_NAMES,
  getAllBodyParts,
  getAllCards,
} from '../data/biboCatalog';
import { getPartPreviewBiboSvg } from '../utils/biboArt';
import { AbilityCardVisual, PartSlotIcon } from './BiboCardVisual';

export const CardExplorer: React.FC = () => {
  const allCards = useMemo(() => getAllCards(), []);
  const allParts = useMemo(() => getAllBodyParts(), []);
  const [viewMode, setViewMode] = useState<'cards' | 'parts'>('cards');
  const [search, setSearch] = useState('');
  const [clsFilter, setClsFilter] = useState('');
  const [partFilter, setPartFilter] = useState('');
  const [costFilter, setCostFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');

  const filteredCards = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allCards.filter((c) => {
      if (clsFilter && c.cc !== clsFilter) return false;
      if (partFilter && c.part !== partFilter) return false;
      if (costFilter !== '' && c.cost !== Number(costFilter)) return false;
      if (typeFilter && c.type !== typeFilter) return false;
      if (q && !c.nm.toLowerCase().includes(q) && !c.pn.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [allCards, search, clsFilter, partFilter, costFilter, typeFilter]);

  const filteredParts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allParts.filter((p) => {
      if (clsFilter && p.cc !== clsFilter) return false;
      if (partFilter && p.part !== partFilter) return false;
      if (q && !p.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [allParts, search, clsFilter, partFilter]);

  const activePartsDropdown = BODY_PARTS;

  return (
    <div className="max-w-6xl mx-auto w-full px-4 py-6">
      <div className="bg-[#FFF6E5] dark:bg-[#2a1a5e] border-4 border-[#4B2E83] rounded-3xl p-5 sm:p-6 shadow-[0_8px_0_#2d1b55]">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#4B2E83]/15 dark:border-white/15">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold">
              {viewMode === 'cards' ? 'Card Explorer' : 'Body Parts Codex'}
            </h1>
            <p className="text-sm opacity-80 tabular-nums">
              {viewMode === 'cards'
                ? `Showing ${filteredCards.length} of ${allCards.length} cards (6 classes × 30 body parts: 6 Horn, 4 Mouth, 6 Back, 6 Tail, 4 Eyes, 4 Ears)`
                : `Showing ${filteredParts.length} of ${allParts.length} body parts (all 6 classes × 30 parts grant balanced battle cards)`}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 p-1 bg-[#4B2E83]/10 dark:bg-black/25 rounded-xl">
              <button
                type="button"
                onClick={() => setViewMode('cards')}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                  viewMode === 'cards'
                    ? 'bg-[#FFA630] text-[#4B2E83] shadow-sm'
                    : 'hover:bg-white/40 dark:hover:bg-white/10'
                }`}
              >
                Cards ({allCards.length})
              </button>
              <button
                type="button"
                onClick={() => setViewMode('parts')}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                  viewMode === 'parts'
                    ? 'bg-[#FFA630] text-[#4B2E83] shadow-sm'
                    : 'hover:bg-white/40 dark:hover:bg-white/10'
                }`}
              >
                Body Parts ({allParts.length})
              </button>
            </div>

            {(search || clsFilter || partFilter || costFilter !== '' || typeFilter) && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setClsFilter('');
                  setPartFilter('');
                  setCostFilter('');
                  setTypeFilter('');
                }}
                className="px-3 py-1.5 rounded-lg bg-white dark:bg-[#1f1240] border-2 border-[#4B2E83] text-xs font-bold cursor-pointer whitespace-nowrap shrink-0"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 mt-4">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={viewMode === 'cards' ? 'Search card or body part...' : 'Search body part name...'}
            className="sm:col-span-2 lg:col-span-1 px-3 py-2 rounded-xl bg-white dark:bg-[#1f1240] border-[3px] border-[#4B2E83] text-sm font-semibold"
          />
          <select
            value={clsFilter}
            onChange={(e) => setClsFilter(e.target.value)}
            aria-label="Filter by Class"
            className="px-3 py-2 rounded-xl bg-white dark:bg-[#1f1240] border-[3px] border-[#4B2E83] text-sm font-semibold"
          >
            <option value="">Class (All)</option>
            {CLASS_KEYS.map((k) => (
              <option key={k} value={k}>
                {CLASSES[k].i} {CLASSES[k].n}
              </option>
            ))}
          </select>
          <select
            value={partFilter}
            onChange={(e) => setPartFilter(e.target.value)}
            aria-label="Filter by Body Part"
            className="px-3 py-2 rounded-xl bg-white dark:bg-[#1f1240] border-[3px] border-[#4B2E83] text-sm font-semibold"
          >
            <option value="">Body Part (All)</option>
            {activePartsDropdown.map((p) => (
              <option key={p} value={p}>
                {PART_NAMES[p]}
              </option>
            ))}
          </select>
          {viewMode === 'cards' && (
            <>
              <select
                value={costFilter}
                onChange={(e) => setCostFilter(e.target.value)}
                aria-label="Filter by Energy Cost"
                className="px-3 py-2 rounded-xl bg-white dark:bg-[#1f1240] border-[3px] border-[#4B2E83] text-sm font-semibold"
              >
                <option value="">Energy Cost (All)</option>
                <option value="0">0 Energy</option>
                <option value="1">1 Energy</option>
                <option value="2">2 Energy</option>
              </select>
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                aria-label="Filter by Action Type"
                className="px-3 py-2 rounded-xl bg-white dark:bg-[#1f1240] border-[3px] border-[#4B2E83] text-sm font-semibold"
              >
                <option value="">Action Type (All)</option>
                <option value="melee">Melee</option>
                <option value="ranged">Ranged</option>
                <option value="support">Support</option>
              </select>
            </>
          )}
        </div>

        <details className="mt-4 rounded-2xl bg-white/60 dark:bg-[#1f1240]/70 border-2 border-[#4B2E83]/40 p-3 text-xs">
          <summary className="font-bold cursor-pointer select-none">
            Effect Reference Guide ({Object.keys(EFFECTS).length} tactical effects)
          </summary>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 mt-3">
            {Object.entries(EFFECTS).map(([key, [icon, label, desc]]) => (
              <div key={key} className="leading-snug">
                <span className="font-bold">
                  {icon} {label}:
                </span>{' '}
                <span className="opacity-85">{desc}</span>
              </div>
            ))}
          </div>
        </details>

        {viewMode === 'cards' ? (
          filteredCards.length === 0 ? (
            <div className="py-12 text-center text-sm opacity-75">
              No cards match your current filters.
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 mt-6">
              {filteredCards.map((card, i) => (
                <AbilityCardVisual key={`${card.cc}-${card.part}-${card.nm}-${i}`} card={card} />
              ))}
            </div>
          )
        ) : filteredParts.length === 0 ? (
          <div className="py-12 text-center text-sm opacity-75">
            No body parts match your current filters.
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-6 gap-3 mt-6">
            {filteredParts.map((item, i) => {
              const cls = CLASSES[item.cc];
              const vIdx = Math.max(0, PART_CATALOG[item.cc][item.part].indexOf(item.name));
              const partSvg = getPartPreviewBiboSvg(item.cc, item.part, vIdx, true);
              return (
                <div
                  key={`${item.cc}-${item.part}-${item.name}-${i}`}
                  style={{ backgroundColor: cls.c, borderColor: cls.dk }}
                  className="rounded-2xl border-[3px] p-3 text-[#4B2E83] shadow-[inset_0_4px_0_rgba(255,255,255,0.45),0_3px_0_#4B2E83] flex flex-col items-center text-center"
                >
                  <div className="flex items-center justify-center gap-1 text-[10px] font-bold uppercase opacity-90">
                    <PartSlotIcon part={item.part} cl={item.cc} className="w-3.5 h-3.5" />
                    <span>
                      {cls.n} · {PART_NAMES[item.part]}
                    </span>
                  </div>
                  <div
                    className="w-16 h-16 my-1.5 rounded-xl bg-white/55 p-1 [&_svg]:w-full [&_svg]:h-full"
                    dangerouslySetInnerHTML={{ __html: partSvg }}
                  />
                  <div className="font-display font-bold text-sm leading-tight">
                    {item.name}
                  </div>
                  <div className="mt-2 inline-block px-2 py-0.5 rounded-md bg-white/75 text-[10px] font-bold">
                    {item.hasCard ? 'Battle Card' : 'Passive Stats'}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

