import { bezierPoint } from "./assetFlight.ts";

/** One continuous exit arc; position and shrink share the same progress clock. */
export function driveFlightPose(
  entranceProgress: number,
  jumpProgress: number,
) {
  const jump = Math.max(0, Math.min(1, jumpProgress));
  const position = bezierPoint(
    { x: 620 + 310 * entranceProgress, y: 500 },
    { x: 990, y: 170 },
    { x: 730, y: 180 },
    { x: 620, y: 540 },
    jump,
  );
  return { ...position, scale: 1 * (1 - jump) + 0.2 * jump };
}
