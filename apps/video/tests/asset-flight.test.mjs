import test from "node:test";
import assert from "node:assert/strict";
import {
  bezierPoint,
  orbitPose,
  easeInOut,
} from "../src/compositions/teaser/assetFlight.ts";

test("asset paths meet the departing orbit and the destination page without jumps", () => {
  for (let index = 0; index < 11; index++) {
    const departure = 110 + index * 3;
    const start = orbitPose(departure, 30, index, 11, 540);
    const end = { x: 545, y: 727.1875 };
    const a = { x: start.x + 160, y: 440 };
    const b = { x: end.x + 190, y: end.y - 170 };
    assert.deepEqual(bezierPoint(start, a, b, end, 0), {
      x: start.x,
      y: start.y,
    });
    assert.deepEqual(bezierPoint(start, a, b, end, 1), end);
    const before = bezierPoint(start, a, b, end, easeInOut(0.99999));
    assert.ok(Math.hypot(before.x - end.x, before.y - end.y) < 0.001);
    for (const t of [0.8, 0.1, 0.5, 0.8]) {
      const point = bezierPoint(start, a, b, end, easeInOut(t));
      assert.ok(Number.isFinite(point.x) && Number.isFinite(point.y));
    }
  }
});

test("the train keeps advancing with overlapping journeys on one shared track", async () => {
  const { trainPhase, railPoint } =
    await import("../src/compositions/teaser/assetFlight.ts");
  const count = 11;
  const speed = (Math.PI * 2) / (count * 6);
  let overlap = false;
  for (let frame = 0; frame < 100; frame++) {
    const phase = trainPhase(frame, 30, count, 6);
    assert.ok(trainPhase(frame + 1, 30, count, 6) > phase);
    const active = Array.from({ length: count }, (_, index) => {
      const distance =
        index === 0 ? 0 : ((count - index) / count) * Math.PI * 2;
      const progress = (phase - distance) / (speed * 24);
      return progress > 0 && progress < 1;
    }).filter(Boolean).length;
    if (active > 1) overlap = true;
  }
  assert.ok(
    overlap,
    "assets should share the track without waiting for the previous arrival",
  );
  assert.ok(
    trainPhase(100, 30, count, 6) > (10 / count) * Math.PI * 2 + speed * 24,
  );
  const a = { x: 1800, y: 600 };
  const b = { x: 1500, y: 850 };
  const c = { x: 950, y: 550 };
  const end = { x: 545, y: 727 };
  assert.deepEqual(railPoint(a, b, c, end, 0), a);
  assert.deepEqual(railPoint(a, b, c, end, 1), end);
});

test("each completed train arrival adds one blank PDF page before docking", async () => {
  const { arrivedPageCount } =
    await import("../src/compositions/teaser/assetFlight.ts");
  const { handoffMotion } =
    await import("../src/compositions/teaser/timeline.ts");
  let previous = 0;
  for (let frame = 0; frame <= handoffMotion.dockFrom; frame++) {
    const pages = arrivedPageCount(
      frame - handoffMotion.trainFrom,
      30,
      11,
      handoffMotion.gapFrames,
      handoffMotion.travelFrames,
    );
    assert.ok(pages >= previous && pages <= previous + 1);
    previous = pages;
  }
  assert.equal(previous, 11);
  assert.equal(arrivedPageCount(-1, 30, 11, 6, 24), 0);
});
