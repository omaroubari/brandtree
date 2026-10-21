export type Point = { x: number; y: number };
const clamp = (value: number) => Math.max(0, Math.min(1, value));
export const easeInOut = (t: number) =>
  t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;

export function bezierPoint(
  start: Point,
  controlA: Point,
  controlB: Point,
  end: Point,
  progress: number,
): Point {
  const t = clamp(progress);
  const inverse = 1 - t;
  return {
    x:
      inverse ** 3 * start.x +
      3 * inverse ** 2 * t * controlA.x +
      3 * inverse * t ** 2 * controlB.x +
      t ** 3 * end.x,
    y:
      inverse ** 3 * start.y +
      3 * inverse ** 2 * t * controlA.y +
      3 * inverse * t ** 2 * controlB.y +
      t ** 3 * end.y,
  };
}

/** Sample the orbit at departure, so the moving path's origin never drifts. */
export function orbitPose(
  frame: number,
  fps: number,
  index: number,
  count: number,
  centerY: number,
) {
  const expansion = easeInOut(clamp((frame / fps - 0.18) / (1.55 - 0.18)));
  const rotation = 0.2 * Math.max(0, frame / fps) + 1.2 * expansion;
  const angle = (index / count) * Math.PI * 2 - Math.PI / 2 + rotation;
  const depth = Math.sin(angle) * 280 * expansion;
  const perspective = 1400 / (1400 - depth);
  return {
    x: 960 + Math.cos(angle) * 1000 * expansion * perspective,
    y: centerY + (Math.sin(angle) * 490 * perspective - 102.083) * expansion,
    scale: (0.28 + expansion * 0.72) * perspective,
    depth,
  };
}

/** All assets keep circulating until they reach one shared exit gate. */
export function trainPhase(
  elapsed: number,
  fps: number,
  count: number,
  gapFrames: number,
) {
  const time = Math.max(0, elapsed);
  const drift = 0.2 / fps;
  const speed = (Math.PI * 2) / (count * gapFrames);
  const ramp = 10;
  return time < ramp
    ? drift * time + ((speed - drift) * time ** 2) / (2 * ramp)
    : ((drift + speed) * ramp) / 2 + (time - ramp) * speed;
}

/** Approximate arc-length sampling keeps the train evenly spaced on the bend. */
export function railPoint(
  start: Point,
  controlA: Point,
  controlB: Point,
  end: Point,
  fraction: number,
): Point {
  const points = Array.from({ length: 49 }, (_, index) =>
    bezierPoint(start, controlA, controlB, end, index / 48),
  );
  const lengths = [0];
  for (let index = 1; index < points.length; index++) {
    lengths.push(
      lengths[index - 1] +
        Math.hypot(
          points[index].x - points[index - 1].x,
          points[index].y - points[index - 1].y,
        ),
    );
  }
  const distance = clamp(fraction) * lengths[lengths.length - 1];
  const next = lengths.findIndex((length) => length >= distance);
  if (next <= 0) return points[0];
  const segment = lengths[next] - lengths[next - 1];
  const mix = segment === 0 ? 0 : (distance - lengths[next - 1]) / segment;
  return {
    x: points[next - 1].x + (points[next].x - points[next - 1].x) * mix,
    y: points[next - 1].y + (points[next].y - points[next - 1].y) * mix,
  };
}

/** Shared handoff rail: a curved departure and an upper-right approach to landing. */
export function handoffRail(
  start: Point,
  end: Point,
  fraction: number,
  {
    launch = { x: -300, y: 250 },
    approach = { x: 420, y: -180 },
  }: { launch?: Point; approach?: Point } = {},
): Point {
  return railPoint(
    start,
    { x: start.x + launch.x, y: start.y + launch.y },
    { x: end.x + approach.x, y: end.y + approach.y },
    end,
    fraction,
  );
}

export function arrivedPageCount(
  elapsed: number,
  fps: number,
  count: number,
  gapFrames: number,
  travelFrames: number,
) {
  const phase = trainPhase(elapsed, fps, count, gapFrames);
  const speed = (Math.PI * 2) / (count * gapFrames);
  return Array.from({ length: count }, (_, index) => {
    const distance = index === 0 ? 0 : ((count - index) / count) * Math.PI * 2;
    return phase >= distance + speed * travelFrames;
  }).filter(Boolean).length;
}
