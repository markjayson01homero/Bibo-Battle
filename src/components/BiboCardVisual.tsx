import React, { useState } from 'react';
import {
  BODY_PARTS,
  CARD_CATALOG,
  CLASSES,
  MAX_BREEDS,
  PART_NAMES,
  TYPE_ICONS,
  biboStats,
  formatEffectText,
  getBiboPartName,
  purityCount,
} from '../data/biboCatalog';
import type { Bibo, BiboCardDef, BiboClass, BodyPart } from '../types/bibo';
import { getBiboCombatCards } from '../utils/battleEngine';
import { getBibo3DLayers, getPartPreviewBiboSvg } from '../utils/biboArt';
import { PART_ICON_PATHS } from '../utils/biboPartArt';
import { triggerHaptic } from '../utils/haptics';

export function getCardVariantIdx(
  card: Pick<BiboCardDef, 'cc' | 'part' | 'pn' | 'nm'>
): number {
  const list = CARD_CATALOG[card.cc]?.[card.part] || [];
  const idx = list.findIndex((e) => e[6] === card.pn || e[0] === card.nm);
  return idx >= 0 ? idx : 0;
}

export const PartSlotIcon: React.FC<{
  part: BodyPart;
  cl: BiboClass;
  title?: string;
  className?: string;
  withChip?: boolean;
}> = ({ part, cl, title, className = 'w-4 h-4', withChip = true }) => {
  const svgEl = (
    <svg
      viewBox="0 0 16 16"
      aria-label={PART_NAMES[part]}
      className={className}
      style={{ color: CLASSES[cl].c }}
      dangerouslySetInnerHTML={{ __html: PART_ICON_PATHS[part] }}
    />
  );

  if (!withChip) {
    return (
      <span title={title} className="inline-flex items-center justify-center shrink-0">
        {svgEl}
      </span>
    );
  }

  return (
    <span
      title={title}
      className="inline-flex items-center justify-center rounded-md bg-white/92 border-[1.5px] border-[#4B2E83] p-[1.5px] shadow-[0_1px_0_rgba(45,27,85,0.35)] shrink-0"
    >
      {svgEl}
    </span>
  );
};

export const BiboAvatar: React.FC<{
  bibo: Bibo;
  foe?: boolean;
  className?: string;
  mirror?: boolean;
}> = ({ bibo, foe = false, className = 'w-20 h-20', mirror = false }) => {
  const layers = React.useMemo(() => getBibo3DLayers(bibo, foe), [bibo, foe]);
  return (
    <div
      className={`relative [transform-style:preserve-3d] ${className}`}
      style={{ transform: mirror ? 'scaleX(-1)' : undefined }}
    >
      <div
        className="absolute inset-0 [&_svg]:w-full [&_svg]:h-full [&_svg]:block pointer-events-none"
        style={{ transform: 'translateZ(-12px)' }}
        dangerouslySetInnerHTML={{ __html: layers.back }}
      />
      <div
        className="absolute inset-0 [&_svg]:w-full [&_svg]:h-full [&_svg]:block pointer-events-none"
        style={{ transform: 'translateZ(0px)' }}
        dangerouslySetInnerHTML={{ __html: layers.mid }}
      />
      <div
        className="absolute inset-0 [&_svg]:w-full [&_svg]:h-full [&_svg]:block pointer-events-none"
        style={{ transform: 'translateZ(14px)' }}
        dangerouslySetInnerHTML={{ __html: layers.front }}
      />
    </div>
  );
};

export const BiboTile: React.FC<{
  bibo: Bibo;
  selectedOrder?: number;
  disabled?: boolean;
  showPurity?: boolean;
  showBreed?: boolean;
  footerText?: string;
  onClick?: () => void;
  onInspect?: () => void;
}> = ({
  bibo,
  selectedOrder,
  disabled = false,
  showPurity = false,
  showBreed = false,
  footerText,
  onClick,
  onInspect,
}) => {
  const cls = CLASSES[bibo.cl];
  const s = biboStats(bibo);
  const purity = purityCount(bibo);
  const cards = React.useMemo(() => getBiboCombatCards(bibo, 1), [bibo]);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 35, active: false });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(1, rect.width);
    const ny = (e.clientY - rect.top) / Math.max(1, rect.height);
    setTilt({
      rx: (0.5 - ny) * 14,
      ry: (nx - 0.5) * 16,
      gx: Math.round(nx * 100),
      gy: Math.round(ny * 100),
      active: true,
    });
  };

  return (
    <div
      className="relative group"
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setTilt({ rx: 0, ry: 0, gx: 50, gy: 35, active: false })}
      style={{ perspective: '760px' }}
    >
      <button
        type="button"
        disabled={disabled}
        onClick={() => {
          triggerHaptic('tap');
          onClick?.();
        }}
        style={{
          backgroundColor: cls.c,
          transformStyle: 'preserve-3d',
          transform: tilt.active
            ? `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateY(-3px) scale(1.015)`
            : 'rotateX(0deg) rotateY(0deg)',
          transition: tilt.active
            ? 'transform 80ms ease-out'
            : 'transform 260ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
        className={`relative w-full text-left rounded-2xl border-[3px] border-[#4B2E83] p-3 flex flex-col items-center text-[#4B2E83] cursor-pointer focus-visible:outline-4 focus-visible:outline-[#FF7BB5] focus-visible:outline-offset-2 shadow-[inset_0_5px_0_rgba(255,255,255,0.45),0_6px_0_#4B2E83,0_12px_22px_rgba(45,27,85,0.22)] active:translate-y-0.5 disabled:opacity-45 disabled:pointer-events-none ${
          selectedOrder !== undefined ? 'ring-4 ring-[#FF7BB5] ring-offset-2' : ''
        }`}
      >
        {/* Dynamic 4D Specular Light Sheen */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[13px] transition-opacity duration-150"
          style={{
            opacity: tilt.active ? 0.55 : 0,
            background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.65), rgba(255,255,255,0) 60%)`,
          }}
        />

        {selectedOrder !== undefined && (
          <span
            style={{ transform: 'translateZ(18px)' }}
            className="absolute -top-2.5 -left-2 w-6 h-6 rounded-full bg-[#FF7BB5] border-[3px] border-[#4B2E83] text-white text-xs font-bold flex items-center justify-center tabular-nums"
          >
            {selectedOrder}
          </span>
        )}

        <div style={{ transform: 'translateZ(18px)', transformStyle: 'preserve-3d' }}>
          <BiboAvatar bibo={bibo} className="w-20 h-20" />
        </div>

        <div className="font-display font-bold text-sm leading-tight mt-1 text-center">
          {bibo.nm}
          {bibo.id > 0 && (
            <span className="text-[11px] opacity-75 ml-1 tabular-nums">#{bibo.id}</span>
          )}
        </div>

        <div className="text-[11px] font-semibold opacity-90 mt-0.5">
          {cls.i} {cls.n}
        </div>

        <div className="flex gap-1 justify-center my-1.5" aria-label="Body part icons">
          {BODY_PARTS.map((part) => (
            <PartSlotIcon
              key={part}
              part={part}
              cl={bibo.p[part]}
              className="w-3.5 h-3.5"
              title={`${PART_NAMES[part]}: ${getBiboPartName(bibo.p[part], part, bibo.v?.[part] || 0)} (${CLASSES[bibo.p[part]].n})`}
            />
          ))}
        </div>

        {(showPurity || showBreed) && (
          <div className="text-[11px] font-bold tabular-nums text-center">
            {showPurity ? `Purity ${purity}/${BODY_PARTS.length}` : ''}
            {showPurity && showBreed ? ' · ' : ''}
            {showBreed
              ? bibo.br >= MAX_BREEDS
                ? `Full Breed ${bibo.br}/${MAX_BREEDS}`
                : `Breed ${bibo.br}/${MAX_BREEDS}`
              : ''}
          </div>
        )}

        <div className="text-[11px] font-bold tabular-nums text-center leading-snug">
          HP {s[0]} · SPD {s[1]}
        </div>
        <div className="text-[11px] font-bold tabular-nums text-center leading-snug">
          SKL {s[2]} · MRL {s[3]}
        </div>

        {/* Instant 6-card & part preview without needing to open inspector */}
        <div className="w-full mt-2 rounded-xl bg-white/65 px-1.5 py-1.5 grid grid-cols-2 gap-x-1.5 gap-y-0.5 text-[9.5px] font-bold text-[#2d1b55] tabular-nums">
          {cards.map((c) => (
            <div key={c.uid} className="flex items-center justify-between gap-0.5 leading-tight min-w-0">
              <span className="flex items-center gap-0.5 min-w-0">
                <PartSlotIcon part={c.part} cl={c.cc} className="w-2.5 h-2.5" withChip={false} />
                <span className="truncate">{c.nm}</span>
              </span>
              <span className="shrink-0 opacity-85">
                {c.cost}⚡
              </span>
            </div>
          ))}
        </div>

        {footerText && (
          <div className="mt-1.5 text-xs font-bold tabular-nums text-[#2d1b55] bg-white/75 px-2.5 py-0.5 rounded-lg">
            {footerText}
          </div>
        )}
      </button>

      {onInspect && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            triggerHaptic('tap');
            onInspect();
          }}
          title={`Inspect ${bibo.nm}'s cards and parts`}
          className="absolute top-2 right-2 w-7 h-7 rounded-full bg-white/90 text-[#4B2E83] border-2 border-[#4B2E83] text-xs font-bold flex items-center justify-center cursor-pointer hover:bg-[#FFD43B] z-10"
        >
          ?
        </button>
      )}
    </div>
  );
};

export const AbilityCardVisual: React.FC<{
  card: BiboCardDef;
  subLabel?: string;
  variantIdx?: number;
}> = ({ card, subLabel, variantIdx }) => {
  const col = CLASSES[card.cc];
  const resolvedIdx = variantIdx ?? getCardVariantIdx(card);
  const svg = React.useMemo(
    () => getPartPreviewBiboSvg(card.cc, card.part, resolvedIdx, true),
    [card.cc, card.part, resolvedIdx]
  );
  const fxList = card.fx ? card.fx.split(',').filter(Boolean) : [];
  const icon = fxList.length ? '✦' : TYPE_ICONS[card.type];
  const text = formatEffectText(card.fx);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 35, active: false });

  return (
    <div
      className="flex flex-col text-[#4B2E83] dark:text-[#FFF6E5]"
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / Math.max(1, rect.width);
        const ny = (e.clientY - rect.top) / Math.max(1, rect.height);
        setTilt({
          rx: (0.5 - ny) * 16,
          ry: (nx - 0.5) * 18,
          gx: Math.round(nx * 100),
          gy: Math.round(ny * 100),
          active: true,
        });
      }}
      onPointerLeave={() => setTilt({ rx: 0, ry: 0, gx: 50, gy: 35, active: false })}
      style={{ perspective: '740px' }}
    >
      <div className="text-xs font-semibold mb-1 capitalize flex items-center justify-between gap-2 px-1">
        <span className="flex items-center gap-1 min-w-0 font-bold">
          <PartSlotIcon part={card.part} cl={card.cc} className="w-3.5 h-3.5" />
          <span className="truncate">{card.pn}</span>
        </span>
        <span className="opacity-75 whitespace-nowrap shrink-0">
          {card.type} · {PART_NAMES[card.part]}
        </span>
      </div>

      <div
        className="relative rounded-2xl border-4 overflow-hidden text-white flex flex-col min-h-[215px] shadow-[0_8px_18px_rgba(45,27,85,0.28)]"
        style={{
          backgroundColor: col.c,
          borderColor: col.dk,
          transformStyle: 'preserve-3d',
          transform: tilt.active
            ? `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) scale(1.02)`
            : 'rotateX(0deg) rotateY(0deg)',
          transition: tilt.active
            ? 'transform 80ms ease-out'
            : 'transform 260ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        {/* Holographic 4D Light Sheen */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-150"
          style={{
            opacity: tilt.active ? 0.5 : 0,
            background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.68), rgba(255,255,255,0) 58%)`,
          }}
        />

        <span className="absolute -top-0.5 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-gradient-to-b from-white to-[#e8b8ff] border-[3px] border-white text-[#7b2fb3] font-display font-bold text-base flex items-center justify-center z-10 tabular-nums">
          {card.cost}
        </span>

        <span
          className="absolute left-1 top-6 w-8 h-9 bg-[#e0541a] flex items-center justify-center font-bold text-sm z-10 tabular-nums"
          style={{ clipPath: 'polygon(50% 0,100% 22%,100% 78%,50% 100%,0 78%,0 22%)' }}
          title="Attack"
        >
          {card.atk}
        </span>

        <span
          className="absolute left-1 top-16 w-8 h-9 bg-[#1f9a7a] flex items-center justify-center font-bold text-sm z-10 tabular-nums"
          style={{ clipPath: 'polygon(50% 0,100% 22%,100% 78%,50% 100%,0 78%,0 22%)' }}
          title="Shield"
        >
          {card.def}
        </span>

        <div
          className="flex-1 flex items-center justify-center pt-6 pb-1 px-4"
          style={{
            background: 'radial-gradient(rgba(255,255,255,0.35), transparent 70%)',
            transform: 'translateZ(16px)',
          }}
        >
          <div className="w-24 h-24 [&_svg]:w-full [&_svg]:h-full drop-shadow-[0_6px_6px_rgba(45,27,85,0.32)]" dangerouslySetInnerHTML={{ __html: svg }} />
        </div>

        <div className="mx-2 bg-white/92 text-[#4B2E83] font-display font-bold text-xs py-1 px-2 rounded-md text-center truncate">
          {card.nm}
        </div>

        <div className="bg-[#1a0a24] m-1.5 rounded-xl p-2 flex gap-1.5 items-start text-left min-h-[58px] text-[11px] leading-snug">
          <span className="text-sm shrink-0">{icon}</span>
          <p className="m-0 text-white/95">{text}</p>
        </div>
      </div>

      {subLabel && (
        <div className="text-[11px] mt-1 opacity-80 px-1 leading-snug">{subLabel}</div>
      )}
    </div>
  );
};

export const BiboInspectorModal: React.FC<{
  bibo: Bibo;
  onClose: () => void;
}> = ({ bibo, onClose }) => {
  const cls = CLASSES[bibo.cl];
  const stats = biboStats(bibo);
  const purity = purityCount(bibo);
  const cards = React.useMemo(() => getBiboCombatCards(bibo, 1), [bibo]);

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-[#4B2E83]/80 flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-w-3xl w-full max-h-[90vh] overflow-y-auto bg-[#FFF6E5] dark:bg-[#2a1a5e] border-4 border-[#4B2E83] rounded-3xl p-5 sm:p-6 shadow-2xl text-[#4B2E83] dark:text-[#FFF6E5]"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#4B2E83]/15 dark:border-white/15">
          <div className="flex items-center gap-4">
            <div
              className="w-20 h-20 rounded-2xl border-[3px] border-[#4B2E83] flex items-center justify-center shrink-0"
              style={{ backgroundColor: cls.c }}
            >
              <BiboAvatar bibo={bibo} className="w-16 h-16" />
            </div>
            <div>
              <h2 className="font-display text-2xl font-bold leading-tight">
                {bibo.nm}{' '}
                {bibo.id > 0 && (
                  <span className="text-base opacity-75 tabular-nums">#{bibo.id}</span>
                )}
              </h2>
              <p className="text-sm font-semibold opacity-85 tabular-nums">
                {cls.i} {cls.n} · Purity {purity}/6 · Breeds {bibo.br}/{MAX_BREEDS}
              </p>
              <p className="text-xs font-bold mt-1 tabular-nums">
                HP {stats[0]} · Speed {stats[1]} · Skill {stats[2]} · Morale {stats[3]}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-[#FFA630] text-[#4B2E83] font-bold text-sm border-2 border-[#4B2E83] cursor-pointer"
          >
            Close
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 mt-4">
          {BODY_PARTS.map((part) => {
            const partClass = CLASSES[bibo.p[part]];
            const vIdx = bibo.v?.[part] || 0;
            const partName = getBiboPartName(bibo.p[part], part, vIdx);
            const partSvg = getPartPreviewBiboSvg(bibo.p[part], part, vIdx, true);
            return (
              <div
                key={part}
                className="rounded-xl bg-white/80 dark:bg-[#1f1240] border-2 border-[#4B2E83] p-2 text-center"
              >
                <div className="flex items-center justify-center gap-1 text-[10px] font-bold opacity-80">
                  <PartSlotIcon part={part} cl={bibo.p[part]} className="w-3.5 h-3.5" />
                  <span>{PART_NAMES[part]}</span>
                </div>
                <div
                  className="w-11 h-11 mx-auto my-1 rounded-lg bg-[#FFF6E5]/70 dark:bg-[#2a1a5e]/70 [&_svg]:w-full [&_svg]:h-full"
                  dangerouslySetInnerHTML={{ __html: partSvg }}
                />
                <div className="text-xs font-bold truncate" title={partName}>
                  {partName}
                </div>
                <div className="text-[10px] opacity-70">
                  {partClass.n}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-5">
          <h3 className="font-display text-lg font-bold mb-1">
            Battle Cards (6 Body Part Cards)
          </h3>
          <p className="text-xs opacity-80 mb-3">
            All 6 body parts (Horn, Mouth, Back, Tail, Eyes, and Ears) each contribute 1 balanced battle card to your 18-card team deck.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {cards.map((card) => (
              <AbilityCardVisual
                key={card.uid}
                card={card}
                variantIdx={bibo.v?.[card.part] ?? getCardVariantIdx(card)}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

