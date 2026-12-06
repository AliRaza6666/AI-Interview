/*
 * Shared motion values (CLAUDE.md "Motion"). The keyframes and easing live in index.css.
 */

/** Delay between siblings in a staggered group (cards in a grid, steps in a flow). */
export const STAGGER_MS = 90

/** Longer lists stop adding delay after this many items, so the last ones don't lag behind. */
export const MAX_STAGGER_STEPS = 6

/** Delay in ms for the item at `index` of a staggered group. */
export function staggerDelay(index: number): number {
  return Math.min(index, MAX_STAGGER_STEPS) * STAGGER_MS
}
