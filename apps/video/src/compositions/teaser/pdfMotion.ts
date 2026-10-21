import { defaultTimeline } from "./timeline.ts";
import type { Timeline } from "./timeline.ts";
import { bezierPoint, easeInOut, handoffRail } from "./assetFlight.ts";

const clamp = (value: number) => Math.max(0, Math.min(1, value));
const progress = (frame: number, from: number, until: number) =>
  easeInOut(clamp((frame - from) / (until - from)));

/** Short, smooth acceleration; steady rail speed; a longer feathered landing. */
function glideProgress(frame: number, from: number, until: number) {
  if (frame <= from) return 0;
  if (frame >= until) return 1;
  const t = (frame - from) / (until - from);
  const launch = 0.15;
  const landing = 0.3;
  const speed = 1 / (1 - (launch + landing) / 2);
  if (t < launch) {
    return (
      (speed * (t - (launch / Math.PI) * Math.sin((Math.PI * t) / launch))) / 2
    );
  }
  if (t <= 1 - landing) return speed * (t - launch / 2);
  const tail = t - (1 - landing);
  return (
    speed *
    (1 -
      landing -
      launch / 2 +
      tail / 2 +
      (landing / (2 * Math.PI)) * Math.sin((Math.PI * tail) / landing))
  );
}

/** One continuous gesture: entrance momentum decays into a slow drifting zoom. */
export function pdfGrowthScale(
  frame: number,
  motion = defaultTimeline.handoffMotion,
) {
  const duration = Math.max(1, motion.dockFrom - motion.cut);
  const elapsed = Math.max(0, Math.min(duration, frame - motion.cut));
  // Let the slow drift decelerate over the final eight frames before docking.
  const settle = Math.min(8, duration / 2);
  const tail = Math.max(0, elapsed - (duration - settle));
  const driftClock = elapsed - tail ** 2 / (2 * settle);
  const momentum = (1 - Math.exp(-elapsed / 3)) / (1 - Math.exp(-duration / 3));
  return 0.84 + 0.12 * momentum + (0.24 * driftClock) / (duration - settle / 2);
}

/** Docking pose has no attachment cue: its clock may keep running while pages settle. */
export function pdfDockPose(
  frame: number,
  timeline: Timeline = defaultTimeline,
) {
  const motion = timeline.handoffMotion;
  const dock = glideProgress(frame, motion.dockFrom, motion.dockUntil);
  const grow = pdfGrowthScale(frame, motion);
  const position = handoffRail(
    { x: 960, y: 540 },
    { x: 545, y: 727.1875 },
    dock,
    { launch: { x: -240, y: -210 }, approach: { x: 210, y: -90 } },
  );
  return { ...position, scale: grow + (1.05 - grow) * dock };
}

/** Reference full-scene pose, including the original attachment jump. */
export function pdfCoverPose(
  frame: number,
  timeline: Timeline = defaultTimeline,
) {
  const { beats, scenes, composerMotion } = timeline;
  const dockPosition = pdfDockPose(frame, timeline);
  const attachFrom = beats[2].from - scenes.problem.from;
  const retreat = progress(
    frame,
    attachFrom + composerMotion.jumpFrom,
    attachFrom + composerMotion.jumpUntil,
  );
  const position = bezierPoint(
    dockPosition,
    { x: 620, y: 390 },
    { x: 1000, y: 400 },
    { x: 1080, y: 760 },
    retreat,
  );
  return {
    ...position,
    scale: dockPosition.scale * (1 - retreat) + 0.18 * retreat,
    retreat,
  };
}

export type PdfPageOffset = {
  x: number;
  y: number;
  scale: number;
  rotation: number;
};

/** Stable perspective: each later sheet is one percent smaller than its predecessor. */
export const pdfPageScale = (depth: number) => 0.99 ** depth;

/** Sheets trail the cover, slide past its landing point, then settle bottom-left. */
function pdfPageMotion(
  frame: number,
  depth: number,
  timeline: Timeline = defaultTimeline,
) {
  const motion = timeline.handoffMotion;
  const cover = pdfDockPose(frame, timeline);
  const delay = 3 + (depth - 1) * 0.55;
  const delayed =
    frame < motion.dockFrom ? frame : Math.max(motion.dockFrom, frame - delay);
  const page = pdfDockPose(delayed, timeline);
  const fan = glideProgress(
    frame,
    motion.dockFrom + delay,
    motion.dockUntil + delay,
  );
  const afterLanding = Math.max(0, frame - motion.dockUntil - delay);
  const slip =
    depth *
    2.2 *
    Math.sin((Math.PI * afterLanding) / 14) *
    Math.exp(-afterLanding / 11);
  return {
    lagX: page.x - cover.x,
    lagY: page.y - cover.y,
    x: depth * (5 - 9 * fan) - slip,
    y: depth * (-5 + 8.5 * fan) + slip * 0.7,
    scale: pdfPageScale(depth),
    rotation: -slip * 0.025,
  };
}

/** Reference sheet offsets, relative to the reference docking cover. */
export function pdfPageOffset(
  frame: number,
  depth: number,
  timeline: Timeline = defaultTimeline,
): PdfPageOffset {
  const page = pdfPageMotion(frame, depth, timeline);
  const cover = pdfDockPose(frame, timeline);
  return {
    x: page.lagX / cover.scale + page.x,
    y: page.lagY / cover.scale + page.y,
    scale: page.scale,
    rotation: page.rotation,
  };
}

/** Live clip pose: assembly, docking and jump are independently editable channels. */
export function pdfStackPose(
  assemblyFrame: number,
  dockFrame: number,
  jump: number,
) {
  const { dockFrom, dockUntil } = defaultTimeline.handoffMotion;
  const dock = clamp((dockFrame - dockFrom) / (dockUntil - dockFrom));
  const position = bezierPoint(
    pdfDockPose(dockFrame),
    { x: 620, y: 390 },
    { x: 1000, y: 400 },
    { x: 1080, y: 760 },
    jump,
  );
  const growth = pdfGrowthScale(assemblyFrame);
  return {
    ...position,
    scale: (growth + (1.05 - growth) * dock) * (1 - jump) + 0.18 * jump,
  };
}

/** Keep stack geometry in cover-local coordinates; only docking lag is in world pixels. */
export function pdfStackPageOffset(
  frame: number,
  depth: number,
  cover: { x: number; y: number; scale: number },
): PdfPageOffset {
  const page = pdfPageMotion(frame, depth);
  return {
    x: page.lagX / cover.scale + page.x,
    y: page.lagY / cover.scale + page.y,
    scale: page.scale,
    rotation: page.rotation,
  };
}

/** Arrival index is stable: the first sheet stays nearest the cover. */
export function pdfStackPageOffsets(
  frame: number,
  pageCount: number,
  cover: { x: number; y: number; scale: number },
): PdfPageOffset[] {
  return Array.from({ length: pageCount }, (_, index) =>
    pdfStackPageOffset(frame, index + 1, cover),
  );
}
