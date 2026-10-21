import { defaultTimeline } from "./timeline.ts";
import type { Timeline } from "./timeline.ts";

/** World coordinates are pixels at zoom=1. Camera positions target the viewport centre. */
export interface CameraPose {
  x: number;
  y: number;
  zoom: number;
  rotation: number;
}
export interface CameraKeyframe extends CameraPose {
  frame: number;
  /** Pull back while travelling into this keyframe; zero for a hold. */
  pullback: number;
}
export const sceneStops = {
  problem: { x: 0, y: 0 },
  product: { x: 2400, y: 0 },
  outcome: { x: 4800, y: 0 },
} as const;
export const worldStops = Object.values(sceneStops);
export const worldSize = { width: 6720, height: 1080 };

const key = (
  frame: number,
  stop: number,
  zoom = 0.96,
  pullback = 0,
): CameraKeyframe => ({
  frame,
  x: worldStops[stop].x + 960,
  y: worldStops[stop].y + 540,
  zoom,
  rotation: 0,
  pullback,
});
/** Repeated poses create reading holds. Edit these keys to reframe or retime the camera. */
export function buildCameraKeyframes(
  timeline: Timeline,
): readonly CameraKeyframe[] {
  const { beats, scenes, cameraTransitions, driveSearchMotion } = timeline;
  const keys = [
    key(scenes.problem.from, 0),
    key(beats[1].from + driveSearchMotion.zoomFrom, 0),
    {
      ...key(beats[1].from + driveSearchMotion.zoomUntil, 0),
      x: 1270,
      y: 742,
      zoom: driveSearchMotion.focusZoom,
    },
    {
      ...key(beats[1].from + driveSearchMotion.zoomOutFrom, 0),
      x: 1270,
      y: 742,
      zoom: driveSearchMotion.focusZoom,
    },
    key(beats[1].from + driveSearchMotion.zoomOutUntil, 0),
    key(cameraTransitions[0].from, 0),
    key(cameraTransitions[0].until, 1, 0.96, 0.12),
    key(cameraTransitions[1].from, 1),
    key(cameraTransitions[1].until, 2, 0.96, 0.12),
    key(scenes.outcome.from + scenes.outcome.duration - 1, 2),
  ];
  // Overlap can collapse holds. Last pose at a shared frame wins.
  return [...new Map(keys.map((key) => [key.frame, key])).values()].sort(
    (a, b) => a.frame - b.frame,
  );
}
export const cameraKeyframes = buildCameraKeyframes(defaultTimeline);

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export function cameraAt(
  frame: number,
  keys: readonly CameraKeyframe[] = cameraKeyframes,
): CameraPose {
  if (!keys.length) throw new Error("Camera rig needs at least one keyframe");
  const end = keys.findIndex((key) => key.frame > frame);
  if (end === 0) return { ...keys[0] };
  if (end === -1) return { ...keys[keys.length - 1] };
  const a = keys[end - 1];
  const b = keys[end];
  const t = (frame - a.frame) / (b.frame - a.frame);
  // Quintic easing has zero velocity and acceleration at reading holds.
  const ease = t * t * t * (t * (t * 6 - 15) + 10);
  // Banking and pullback belong to chapter travel, not a focus zoom.
  const travel = (a.x !== b.x || a.y !== b.y) && b.pullback > 0;
  const arc = travel ? Math.sin(Math.PI * t) ** 2 : 0;
  return {
    x: mix(a.x, b.x, ease),
    y: mix(a.y, b.y, ease),
    zoom: mix(a.zoom, b.zoom, ease) - b.pullback * arc,
    rotation:
      mix(a.rotation, b.rotation, ease) +
      (travel ? Math.sin(2 * Math.PI * t) * arc * 0.85 : 0),
  };
}
