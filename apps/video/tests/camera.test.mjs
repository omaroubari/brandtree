import test from "node:test";
import {
  beats,
  driveSearchMotion,
  cameraTransitions,
  scenes,
} from "../src/compositions/teaser/timeline.ts";
import assert from "node:assert/strict";
import {
  cameraAt,
  cameraKeyframes,
  worldStops,
} from "../src/compositions/teaser/camera.ts";

test("the camera reaches every authored keyframe exactly", () => {
  for (const key of cameraKeyframes) {
    const pose = cameraAt(key.frame);
    for (const property of ["x", "y", "zoom", "rotation"]) {
      assert.ok(
        Math.abs(pose[property] - key[property]) < 1e-9,
        `${key.frame}: ${property}`,
      );
    }
  }
});

test("the entire rig is continuous, finite, and safe to scrub out of order", () => {
  for (let frame = 0; frame <= cameraKeyframes.at(-1).frame; frame++) {
    const pose = cameraAt(frame);
    assert.ok(Object.values(pose).every(Number.isFinite));
    assert.ok(pose.zoom > 0.6 && pose.zoom <= driveSearchMotion.focusZoom);
    const next = cameraAt(frame + 0.001);
    assert.ok(Math.hypot(next.x - pose.x, next.y - pose.y) < 0.15);
    assert.ok(Math.abs(next.zoom - pose.zoom) < 0.001);
    assert.ok(Math.abs(next.rotation - pose.rotation) < 0.001);
    cameraAt(cameraKeyframes.at(-1).frame - frame);
    assert.deepEqual(cameraAt(frame), pose);
  }
});

test("reading holds stay anchored and every story point is visited", () => {
  for (const stop of worldStops) {
    assert.ok(
      cameraKeyframes.some(
        (key) => key.x === stop.x + 960 && key.y === stop.y + 540,
      ),
    );
  }
  for (let i = 1; i < cameraKeyframes.length; i++) {
    const a = cameraKeyframes[i - 1];
    const b = cameraKeyframes[i];
    if (a.x === b.x && a.y === b.y && a.zoom === b.zoom) {
      assert.deepEqual(cameraAt((a.frame + b.frame) / 2), {
        x: a.x,
        y: a.y,
        zoom: a.zoom,
        rotation: a.rotation,
      });
    }
  }
});

test("camera motion is limited to Drive focus and the two chapter transitions", () => {
  const windows = cameraTransitions.map(({ from, until }) => [from, until]);
  assert.equal(windows.length, 2);
  windows.push(
    [
      beats[1].from + driveSearchMotion.zoomFrom,
      beats[1].from + driveSearchMotion.zoomUntil,
    ],
    [
      beats[1].from + driveSearchMotion.zoomOutFrom,
      beats[1].from + driveSearchMotion.zoomOutUntil,
    ],
  );
  let travellingFrames = 0;
  for (
    let frame = 0;
    frame < scenes.outcome.from + scenes.outcome.duration - 1;
    frame++
  ) {
    const a = cameraAt(frame);
    const b = cameraAt(frame + 1);
    const moving =
      a.x !== b.x ||
      a.y !== b.y ||
      a.zoom !== b.zoom ||
      a.rotation !== b.rotation;
    const inTransition = windows.some(
      ([from, until]) => frame >= from && frame < until,
    );
    assert.equal(
      moving,
      inTransition,
      `unexpected camera movement at ${frame}`,
    );
    if (moving) travellingFrames++;
  }
  assert.equal(
    travellingFrames,
    windows.reduce((total, [from, until]) => total + until - from, 0),
  );
});

test("Drive focus starts with the cursor and zooms out alongside the caption after backtracking", () => {
  const motion = driveSearchMotion;
  assert.equal(motion.zoomFrom, motion.cursorFrom);
  const start = beats[1].from + motion.cursorFrom;
  assert.deepEqual(cameraAt(start), cameraAt(start - 1));
  assert.ok(cameraAt(start + 1).zoom > cameraAt(start).zoom);
  const focused = cameraAt(beats[1].from + motion.zoomUntil);
  assert.equal(focused.zoom, motion.focusZoom);
  assert.equal(focused.rotation, 0);
  assert.ok(motion.zoomOutFrom > motion.backToPrimary - 6);
  assert.ok(motion.zoomOutUntil < motion.openFormat);
  assert.equal(motion.captionFrom, motion.zoomOutFrom);
  assert.deepEqual(
    cameraAt(beats[1].from + motion.zoomOutUntil),
    cameraAt(start),
  );
});
