export type HapticKind = 'tap' | 'card' | 'hit' | 'crit' | 'shield' | 'victory';

const PATTERNS: Record<HapticKind, number | number[]> = {
  tap: 10,
  card: 16,
  hit: [22, 18, 28],
  crit: [35, 22, 55, 25, 40],
  shield: [14, 24, 18],
  victory: [25, 40, 30, 40, 65],
};

export function triggerHaptic(kind: HapticKind): void {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  try {
    if (typeof navigator.vibrate === 'function') {
      navigator.vibrate(PATTERNS[kind]);
    }
  } catch {
    // Ignore unsupported or blocked vibration API
  }
}
