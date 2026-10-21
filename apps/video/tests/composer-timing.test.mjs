import test from "node:test";
import assert from "node:assert/strict";
import {
  beats,
  cameraTransitions,
  composerMotion,
} from "../src/compositions/teaser/timeline.ts";

test("the full context tooltip gets a readable hold before chapter travel", () => {
  const beat = beats.find((beat) => beat.id === "pdf");
  const completed = beat.from + composerMotion.resultFrom;
  assert.ok(
    cameraTransitions[0].from - completed >= 45,
    "hold the result for at least 1.5 seconds",
  );
  assert.ok(
    composerMotion.focusUntil <= composerMotion.resultFrom,
    "finish the zoom before the result reading hold",
  );
  assert.ok(
    composerMotion.thumbnailUntil < composerMotion.tooltipFrom,
    "the circular meter finishes filling with the attachment before the tooltip opens",
  );
});

test("the composer finishes expanding at the attachment overshoot peak", () => {
  assert.ok(composerMotion.expandUntil > composerMotion.expandFrom);
  assert.ok(composerMotion.thumbnailFrom > composerMotion.expandFrom);
  assert.equal(composerMotion.expandUntil, composerMotion.thumbnailPeak);
  assert.ok(composerMotion.thumbnailUntil > composerMotion.thumbnailPeak);
  assert.ok(composerMotion.captionFrom >= composerMotion.thumbnailUntil);
});

test("the attachment entrance follows the PDF landing without an idle gap", () => {
  assert.equal(composerMotion.thumbnailFrom, composerMotion.jumpUntil);
  assert.ok(composerMotion.expandFrom < composerMotion.jumpUntil);
  assert.equal(composerMotion.typeFrom, composerMotion.thumbnailUntil);
  assert.equal(
    cameraTransitions[0].from - beats[2].from - composerMotion.resultFrom,
    composerMotion.resultHold,
  );
});

test("typing waits for the attachment to settle and finishes before zoom", () => {
  assert.ok(composerMotion.driveJumpFrom < composerMotion.jumpFrom);
  assert.ok(composerMotion.driveJumpUntil < composerMotion.jumpUntil);
  assert.ok(composerMotion.typeFrom > composerMotion.jumpUntil);
  assert.ok(composerMotion.typeFrom >= composerMotion.thumbnailUntil);
  assert.ok(composerMotion.typeUntil < composerMotion.focusFrom);
  assert.ok(composerMotion.tooltipFrom > composerMotion.focusFrom);
  assert.ok(composerMotion.tooltipUntil <= composerMotion.resultFrom);
});

test("the cursor reaches the context meter and hovers before the tooltip opens", () => {
  assert.ok(composerMotion.cursorFrom >= composerMotion.typeUntil);
  assert.ok(composerMotion.cursorHoverFrom > composerMotion.cursorFrom);
  assert.ok(composerMotion.tooltipFrom - composerMotion.cursorHoverFrom >= 6);
  assert.ok(composerMotion.tooltipUntil <= composerMotion.resultFrom);
});

test("the caption enters with the zoom and finishes before the reading hold", () => {
  assert.equal(composerMotion.captionFrom, composerMotion.focusFrom);
  const words = beats[2].title.split(/\s+/).length;
  const captionUntil = composerMotion.captionFrom + (words - 1) * 4 + 16;
  assert.ok(captionUntil <= composerMotion.resultFrom);
  assert.equal(composerMotion.resultFrom, composerMotion.focusUntil);
  assert.ok(composerMotion.tooltipUntil <= composerMotion.resultFrom);
});
