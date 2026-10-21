import test from "node:test";
import assert from "node:assert/strict";
import {
  pdfStackPose,
  pdfStackPageOffset,
  pdfStackPageOffsets,
} from "../src/compositions/teaser/pdfMotion.ts";

// Exercise the same cover/relative-page pipeline as the live PDF component.
test("delayed pages catch the docked cover and settle into its fan", () => {
  const landing = pdfStackPose(208, 220, 0);
  const settled = pdfStackPose(208, 300, 0);
  assert.deepEqual(settled, landing, "the cover holds while the sheets settle");
  for (let depth = 1; depth <= 11; depth++) {
    const first = pdfStackPageOffset(220, depth, landing);
    const last = pdfStackPageOffset(300, depth, settled);
    assert.ok(Math.abs(last.x - depth * -4) < 0.1);
    assert.ok(Math.abs(last.y - depth * 3.5) < 0.1);
    assert.ok(Math.hypot(last.x, last.y) < Math.hypot(first.x, first.y));
    assert.ok(Math.abs(last.scale - 0.99 ** depth) < 1e-9);
  }
});

test("docking stays independent of the old attachment cue when keyframes are moved later", () => {
  const expected = pdfStackPose(208, 300, 0);
  assert.deepEqual(pdfStackPose(208, 600, 0), expected);
  const jumped = pdfStackPose(208, 600, 1);
  assert.equal(jumped.x, 1080);
  assert.equal(jumped.y, 760);
  assert.equal(jumped.scale, 0.18);
});

test("accumulating sheets grow with the cover while retaining their relative dimensions", () => {
  const small = pdfStackPose(150, 208, 0);
  const large = pdfStackPose(190, 208, 0);
  const a = pdfStackPageOffsets(208, 4, small);
  const b = pdfStackPageOffsets(208, 4, large);
  assert.ok(large.scale > small.scale);
  assert.deepEqual(
    a,
    b,
    "page transforms must remain relative to the cover during growth",
  );
  for (const [index, page] of b.entries()) {
    assert.ok(page.scale < 1);
    if (index) assert.ok(page.scale < b[index - 1].scale);
    const smallWidth = 600 * small.scale * a[index].scale;
    const largeWidth = 600 * large.scale * page.scale;
    assert.ok(largeWidth > smallWidth);
    assert.ok(
      Math.abs(largeWidth / smallWidth - large.scale / small.scale) < 1e-9,
    );
  }
});

test("new arrivals append behind existing pages without moving the first page or leaving a gap", () => {
  const cover = pdfStackPose(180, 208, 0);
  const first = pdfStackPageOffsets(208, 1, cover)[0];
  assert.equal(first.x, 5);
  assert.equal(first.y, -5);
  for (let count = 2; count <= 11; count++) {
    const before = pdfStackPageOffsets(208, count - 1, cover);
    const after = pdfStackPageOffsets(208, count, cover);
    assert.deepEqual(
      after.slice(0, -1),
      before,
      "arrival must not reorder or spread existing sheets",
    );
    assert.ok(after.at(-1).scale < after.at(-2).scale);
  }
});
