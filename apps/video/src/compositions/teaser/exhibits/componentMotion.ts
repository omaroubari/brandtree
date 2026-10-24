/** A quiet two-second loop, measured in authored frames at the film's 30 fps. */
export const microLoopFrames = 60;

export type ExhibitMotion = { microFrame: number; motionAmount: number };

export function loopPhase(frame: number, offset = 0) {
  return (
    ((((frame + offset) % microLoopFrames) + microLoopFrames) %
      microLoopFrames) /
    microLoopFrames
  );
}

const smoothstep = (value: number) => {
  const t = Math.max(0, Math.min(1, value));
  return t * t * (3 - 2 * t);
};

/** One item at a time; zero velocity and intensity at each handoff and loop seam. */
export function itemPulse(
  frame: number,
  index: number,
  count: number,
  offset = 0,
) {
  if (count < 1) return 0;
  const distance = loopPhase(frame, offset) * count - index;
  if (distance <= 0 || distance >= 1) return 0;
  return Math.sin(Math.PI * distance) ** 2;
}

/** A broader, continuous highlight for dense glyph rows and contrast cells. */
export function scanPulse(
  frame: number,
  index: number,
  count: number,
  offset = 0,
) {
  if (count < 1) return 0;
  const distance = Math.abs(loopPhase(frame, offset) * count - index);
  const wrapped = Math.min(distance, count - distance);
  return Math.max(0, 1 - wrapped / 3) ** 2;
}

/** Draw, hold, then fade the trace before resetting the dash position invisibly. */
export function traceLoop(frame: number, offset = 0) {
  const phase = loopPhase(frame, offset);
  return {
    progress: smoothstep(phase / 0.5),
    opacity: smoothstep(phase / 0.1) * (1 - smoothstep((phase - 0.75) / 0.25)),
  };
}

/** Crossfade pairs without an empty frame or a jump when the last sample wraps. */
export function sampleCycle(frame: number, count: number, offset = 0) {
  const position = loopPhase(frame, offset) * count;
  const current = Math.floor(position);
  return {
    current,
    next: (current + 1) % count,
    blend: smoothstep((position - current - 0.7) / 0.3),
  };
}
