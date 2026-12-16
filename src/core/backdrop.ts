// Background scene rotation: each tab starts on its own landmark, then the five scenes take turns.
// Pure, no React.

/** Seconds each scene stays before the next one fades in. */
export const SCENE_SECONDS = 14

/** Scene shown on a tab after `tick` changes: starts at the tab's own scene and walks through all of them. */
export function rotatingScene<T>(order: readonly T[], start: T, tick: number): T {
  const first = Math.max(0, order.indexOf(start))
  return order[(first + tick) % order.length]!
}
