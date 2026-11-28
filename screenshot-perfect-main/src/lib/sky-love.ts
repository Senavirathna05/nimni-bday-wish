export const LOVE_STAR_COUNT = 5;
export function discoverLoveStar(discovered: readonly number[], index: number): number[] {
  if (!Number.isInteger(index) || index < 0 || index >= LOVE_STAR_COUNT || discovered.includes(index)) return [...discovered];
  return [...discovered, index];
}
export function loveConstellationComplete(discovered: readonly number[]) {
  return new Set(discovered.filter(index => Number.isInteger(index) && index >= 0 && index < LOVE_STAR_COUNT)).size === LOVE_STAR_COUNT;
}
export const LOVE_STAR_POSITIONS = [{ x: 50, y: 31 }, { x: 23, y: 25 }, { x: 17, y: 49 }, { x: 50, y: 79 }, { x: 83, y: 49 }];
export const LOVE_HEART_PATH = "M50 31 C35 9 8 12 17 49 C22 62 40 73 50 79 C60 73 78 62 83 49 C92 12 65 9 50 31";