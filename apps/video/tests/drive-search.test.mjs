import test from "node:test";
import assert from "node:assert/strict";
import { driveSearchAt } from "../src/compositions/teaser/driveSearch.ts";
import {
  beats,
  driveSearchMotion,
} from "../src/compositions/teaser/timeline.ts";

test("the client takes a wrong turn and backtracks before comparing SVG variations", () => {
  assert.deepEqual(driveSearchAt(118).path, [
    "01_Logos",
    "Primary",
    "Full colour",
  ]);
  assert.deepEqual(driveSearchAt(140).path, ["01_Logos", "Primary"]);
  const final = driveSearchAt(215);
  assert.deepEqual(final.path, ["01_Logos", "Primary", "Reversed", "SVG"]);
  assert.equal(
    final.selected,
    null,
    "the scene should end in uncertainty, not a successful handoff",
  );
  assert.ok(
    final.entries.filter((entry) => entry.name.includes("final")).length >= 2,
  );
});

test("scrolling reveals the clicked folder and cursor targets match the row centres", () => {
  const state = driveSearchAt(64);
  const index = state.entries.findIndex((entry) => entry.id === "logos");
  const row = index * 46 - state.scroll;
  assert.ok(row >= 0 && row + 46 <= 276);
  assert.equal(state.cursor.y, row + 23);
  assert.equal(driveSearchAt(130).hover, "back");
  assert.ok(
    driveSearchAt(130).cursor.y < 0,
    "the cursor should reach the breadcrumb back button",
  );
});

test("the caption starts with the Drive zoom-out without a long hold before the next beat", () => {
  const beat = beats[1];
  const words = beat.title.split(/\s+/).length;
  const fullyEntered = driveSearchMotion.captionFrom + (words - 1) * 4 + 16;
  const holdFrames = beat.duration - 16 - fullyEntered;
  assert.equal(driveSearchMotion.captionFrom, driveSearchMotion.zoomOutFrom);
  assert.ok(holdFrames >= 24 && holdFrames <= 45);
  assert.equal(beats[2].from, beat.from + beat.duration);
});

test("the search continues during zoom-out and seeking is deterministic", () => {
  assert.ok(
    driveSearchAt(driveSearchMotion.openFormat + 24).cursor.opacity > 0,
  );
  assert.equal(driveSearchAt(driveSearchMotion.cursorUntil).hover, null);
  assert.equal(driveSearchAt(driveSearchMotion.cursorFrom).cursor.opacity, 0);
  assert.ok(driveSearchAt(driveSearchMotion.cursorFrom + 1).cursor.opacity > 0);
  for (const frame of [0, 64, 118, 140, 215, 64]) {
    const state = driveSearchAt(frame);
    driveSearchAt(240 - frame);
    assert.deepEqual(driveSearchAt(frame), state);
    assert.ok(
      Number.isFinite(state.cursor.x) && Number.isFinite(state.cursor.y),
    );
  }
});
