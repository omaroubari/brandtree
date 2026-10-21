export const headlineWordFrames = 16;
export const headlineStaggerFrames = 4;

/** The clock is elapsed frames, so neither word count nor line breaks change speed. */
export function headlineWordProgress(entranceFrame: number, wordIndex: number) {
  const t = Math.max(
    0,
    Math.min(
      1,
      (entranceFrame - wordIndex * headlineStaggerFrames) / headlineWordFrames,
    ),
  );
  return 1 - (1 - t) ** 2;
}
