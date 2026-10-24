import test from "node:test";
import assert from "node:assert/strict";
import {
  microLoopFrames,
  loopPhase,
  itemPulse,
  scanPulse,
  traceLoop,
  sampleCycle,
} from "../src/compositions/teaser/exhibits/componentMotion.ts";

test("exhibit micro-motion repeats and is deterministic when seeking out of order", () => {
  for (const frame of [180, 0, -1, 27.5, 89.999, -97, 71, 12, 180]) {
    for (const offset of [0, 12, 24, 36, 48, 60, 72]) {
      const phase = loopPhase(frame, offset);
      assert.ok(phase >= 0 && phase < 1);
      assert.ok(
        Math.abs(phase - loopPhase(frame + microLoopFrames, offset)) < 1e-10,
      );
      for (const count of [1, 2, 3, 6, 9, 26]) {
        for (let index = 0; index < count; index++) {
          for (const pulse of [itemPulse, scanPulse]) {
            const value = pulse(frame, index, count, offset);
            assert.ok(value >= 0 && value <= 1);
            assert.ok(
              Math.abs(
                value - pulse(frame + microLoopFrames, index, count, offset),
              ) < 1e-10,
            );
          }
        }
      }
    }
  }
});

test("clearspace trace resets only while invisible and highlights meet across loop boundaries", () => {
  const epsilon = 0.00001;
  const before = traceLoop(microLoopFrames - epsilon),
    after = traceLoop(0);
  assert.equal(before.progress, 1);
  assert.equal(after.progress, 0);
  assert.ok(before.opacity < 1e-8 && after.opacity === 0);
  for (const count of [2, 6, 9, 26]) {
    for (let index = 0; index < count; index++) {
      assert.ok(itemPulse(microLoopFrames - epsilon, index, count) < 1e-8);
      assert.equal(itemPulse(0, index, count), 0);
      assert.ok(
        Math.abs(
          scanPulse(microLoopFrames - epsilon, index, count) -
            scanPulse(0, index, count),
        ) < 1e-5,
      );
    }
  }
});

test("type specimen sample crossfades wrap without a blank frame or visible jump", () => {
  const layers = (frame) => {
    const cycle = sampleCycle(frame, 3);
    const opacity = [0, 0, 0];
    opacity[cycle.current] += 1 - cycle.blend;
    opacity[cycle.next] += cycle.blend;
    assert.equal(
      opacity.reduce((sum, value) => sum + value, 0),
      1,
    );
    return opacity;
  };
  for (let frame = 0; frame <= microLoopFrames; frame++) layers(frame);
  const before = layers(microLoopFrames - 0.00001),
    after = layers(0);
  for (let index = 0; index < 3; index++)
    assert.ok(Math.abs(before[index] - after[index]) < 1e-8);
});
