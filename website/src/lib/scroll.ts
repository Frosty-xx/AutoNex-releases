export const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

/** 0 when `value` is before `from`, 1 after `to`, eased in between. */
export function smooth(value: number, from: number, to: number) {
  const t = clamp01((value - from) / (to - from));
  return t * t * (3 - 2 * t);
}

/** How far a tall section with a sticky child has been scrolled: 0 when it reaches the top, 1 when it lets go. */
export function sectionProgress(section: HTMLElement | null) {
  if (!section) return 0;
  const { top, height } = section.getBoundingClientRect();
  return clamp01(-top / Math.max(1, height - window.innerHeight));
}
