import { defaultTimeline } from "../timeline.ts";
import type { Timeline } from "../timeline.ts";

/** Match the editable units' presence to the existing visual entrance/exit windows. */
export function problemVisibility(
  frame: number,
  pdfRetreat: number,
  driveRetreat: number,
  timeline: Timeline = defaultTimeline,
) {
  const { beats, scenes, composerMotion, driveSearchMotion, handoffMotion } =
    timeline;
  return {
    opening: frame < handoffMotion.headlineUntil,
    filesCaption:
      frame >= beats[1].from + driveSearchMotion.captionFrom &&
      frame < beats[2].from,
    contextCaption:
      frame >= beats[2].from + composerMotion.captionFrom &&
      frame < scenes.problem.duration - Math.min(10, 30),
    pdf: frame >= handoffMotion.cut && pdfRetreat < 1,
    drive:
      frame >= beats[1].from + driveSearchMotion.entranceFrom &&
      driveRetreat < 1,
    composer:
      frame >= beats[2].from - 12 && frame < scenes.problem.duration + 18,
  };
}
