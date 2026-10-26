import test from "node:test";
import assert from "node:assert/strict";
import {
  pdfCoverPose,
  pdfGrowthScale,
  pdfPageOffset,
} from "../src/compositions/teaser/pdfMotion.ts";
import {
  beats,
  handoffMotion,
  scenes,
} from "../src/compositions/teaser/timeline.ts";

test("the cover leads and the sheets trail its move to the bottom-left", () => {
  const launch = pdfCoverPose(handoffMotion.dockFrom);
  const mainTravel =
    handoffMotion.dockFrom +
    (handoffMotion.dockUntil - handoffMotion.dockFrom) * 0.4;
  const cover = pdfCoverPose(mainTravel);
  assert.ok(cover.x < launch.x);
  assert.ok(cover.y < launch.y, "the cover should jump upward before landing");
  for (let depth = 1; depth <= 11; depth++) {
    const initial = pdfPageOffset(handoffMotion.dockFrom, depth);
    const offset = pdfPageOffset(mainTravel, depth);
    assert.ok(
      offset.x > initial.x,
      `page ${depth} should lag right of its stack offset`,
    );
    assert.ok(
      offset.y > initial.y,
      `page ${depth} should lag below its stack offset`,
    );
  }
});

test("the Drive beat follows the PDF landing with no gap and later beats stay contiguous", () => {
  assert.equal(beats[1].from, handoffMotion.dockUntil);
  for (let index = 1; index < beats.length; index++) {
    assert.equal(
      beats[index].from,
      beats[index - 1].from + beats[index - 1].duration,
    );
  }
  assert.equal(scenes.problem.from + scenes.problem.duration, beats[3].from);
  assert.equal(scenes.product.from + scenes.product.duration, beats[6].from);
  assert.equal(
    scenes.outcome.from + scenes.outcome.duration,
    beats[7].from + beats[7].duration,
  );
});

test("the stack follows a curved jump and lands at its existing bottom-left position", () => {
  const { dockFrom, dockUntil } = handoffMotion;
  const start = pdfCoverPose(dockFrom);
  const end = pdfCoverPose(dockUntil);
  assert.deepEqual({ x: start.x, y: start.y }, { x: 960, y: 540 });
  assert.deepEqual({ x: end.x, y: end.y }, { x: 545, y: 727.1875 });
  const poses = Array.from({ length: dockUntil - dockFrom + 1 }, (_, i) =>
    pdfCoverPose(dockFrom + i),
  );
  assert.ok(Math.min(...poses.map((pose) => pose.y)) < start.y - 60);
  assert.ok(dockFrom < 222, "start the jump sooner than the previous dock");
  for (const frame of [dockFrom, dockUntil]) {
    const at = pdfCoverPose(frame);
    const next = pdfCoverPose(frame + 0.001);
    assert.ok(Math.hypot(next.x - at.x, next.y - at.y) < 0.01);
  }
});

test("the sway accelerates smoothly through the middle and feathers its landing", () => {
  const { dockFrom, dockUntil } = handoffMotion;
  // Compare the velocity profile at equal fractions so duration stays editable.
  const samples = 32;
  const step = (dockUntil - dockFrom) / samples;
  const speeds = Array.from({ length: samples }, (_, index) => {
    const a = pdfCoverPose(dockFrom + index * step);
    const b = pdfCoverPose(dockFrom + (index + 1) * step);
    return Math.hypot(b.x - a.x, b.y - a.y);
  });
  for (let index = 1; index < samples / 2; index++) {
    assert.ok(speeds[index] > speeds[index - 1], "accelerate into the middle");
  }
  for (let index = samples / 2 + 1; index < samples; index++) {
    assert.ok(speeds[index] < speeds[index - 1], "decelerate into the landing");
  }
  assert.ok(speeds[0] < 2 && speeds.at(-1) < 2);
  for (let index = 1; index < speeds.length; index++) {
    assert.ok(Math.abs(speeds[index] - speeds[index - 1]) < 8);
  }
});

test("pages overshoot and settle into a bottom-left fan without shadows or flips", () => {
  for (let depth = 1; depth <= 11; depth++) {
    const settle = pdfPageOffset(330, depth);
    assert.ok(settle.x < 0 && settle.y > 0);
    assert.ok(Math.abs(settle.x + depth * 4) < 0.01);
    assert.ok(Math.abs(settle.y - depth * 3.5) < 0.01);
    const landing = handoffMotion.dockUntil + 3 + (depth - 1) * 0.55;
    const overshoot = pdfPageOffset(landing + 5, depth);
    assert.ok(
      overshoot.x < settle.x,
      `page ${depth} should slide past its resting offset`,
    );
    const before = pdfPageOffset(landing + 0.0001, depth);
    const at = pdfPageOffset(landing, depth);
    assert.ok(Math.hypot(before.x - at.x, before.y - at.y) < 0.01);
  }
});

test("page motion is finite and deterministic when scrubbing through the attachment", () => {
  for (const frame of [109, 222, 231, 240, 255, 300, 375, 392, 410, 231]) {
    const pose = pdfCoverPose(frame);
    assert.ok(Object.values(pose).every(Number.isFinite));
    const offset = pdfPageOffset(frame, 11);
    assert.ok(Object.values(offset).every(Number.isFinite));
    pdfPageOffset(1020 - frame, 11);
    assert.deepEqual(pdfPageOffset(frame, 11), offset);
  }
});

test("the PDF entrance decelerates continuously into its slow growth", () => {
  const from = handoffMotion.cut;
  const until = handoffMotion.dockFrom;
  assert.ok(Math.abs(pdfGrowthScale(from) - 0.84) < 1e-9);
  assert.ok(Math.abs(pdfGrowthScale(until) - 1.2) < 1e-9);
  let speed = Infinity;
  for (let frame = from; frame < until; frame++) {
    const nextSpeed = pdfGrowthScale(frame + 1) - pdfGrowthScale(frame);
    assert.ok(nextSpeed > 0);
    assert.ok(
      nextSpeed <= speed + 1e-9,
      `entrance restarted at frame ${frame}`,
    );
    speed = nextSpeed;
  }
  const seam = from + 6;
  const step = 0.001;
  const before = (pdfGrowthScale(seam) - pdfGrowthScale(seam - step)) / step;
  const after = (pdfGrowthScale(seam + step) - pdfGrowthScale(seam)) / step;
  assert.ok(Math.abs(before - after) < 0.0001);
});

test("the PDF jumps upward on a curve and shrinks behind the composer before the thumbnail enters", async () => {
  const { beats, composerMotion } =
    await import("../src/compositions/teaser/timeline.ts");
  const from = beats[2].from + composerMotion.jumpFrom;
  const until = beats[2].from + composerMotion.jumpUntil;
  const start = pdfCoverPose(from);
  const middle = pdfCoverPose((from + until) / 2);
  const end = pdfCoverPose(until);
  assert.ok(middle.y < start.y - 180, "the document must visibly jump upward");
  assert.ok(end.y > middle.y, "the document must descend into its landing");
  assert.ok(start.scale > middle.scale && middle.scale > end.scale);
  assert.equal(end.retreat, 1);
  assert.equal(composerMotion.thumbnailFrom, composerMotion.jumpUntil);
});
