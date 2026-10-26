import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { catalog } from "../catalog.ts";
import {
  defaultCamera,
  fitCamera,
  readCamera,
  validCamera,
  zoomAt,
} from "../camera-state.ts";

test("catalog covers every built-in export, with unique groups and variants", () => {
  const source = readFileSync(
    new URL(
      "../../../../../packages/brandtree/src/components/index.ts",
      import.meta.url,
    ),
    "utf8",
  );
  const exports = source
    .match(/export \{([\s\S]*?)\};/)![1]
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  assert.deepEqual(catalog.map((g) => g.name).sort(), exports.sort());
  assert.equal(new Set(catalog.map((g) => g.id)).size, catalog.length);
  for (const group of catalog) {
    assert.ok(group.variants.length > 0);
    assert.equal(new Set(group.variants).size, group.variants.length);
  }
});

test("camera persistence rejects corrupt, excessive, obsolete and invalid input", () => {
  for (const raw of [
    null,
    "{",
    "x".repeat(513),
    "null",
    JSON.stringify({ version: 2, camera: defaultCamera }),
    JSON.stringify({ version: 1, camera: { ...defaultCamera, zoom: 0 } }),
    JSON.stringify({ version: 1, camera: { ...defaultCamera, x: 100001 } }),
  ])
    assert.equal(readCamera(raw), undefined);
  assert.deepEqual(
    readCamera(
      JSON.stringify({ version: 1, camera: defaultCamera, positions: [1] }),
    ),
    defaultCamera,
  );
});

test("named visual variants stay covered when public component APIs change", () => {
  const checks = [
    ["Callout", "tone"],
    ["PhotoGrid", "treatment"],
    ["Figure", "fit"],
    ["Logo", "on"],
    ["LogoClearspace", "mark"],
    ["LogoColorways", "mark"],
    ["LogoScaling", "mark"],
    ["ConstructionGrid", "mark"],
    ["TypeSpecimen", "font"],
    ["FontWeights", "font"],
    ["Glyphs", "font"],
  ] as const;
  for (const [name, prop] of checks) {
    const source = readFileSync(
      new URL(
        `../../../../../packages/brandtree/src/components/content/${name}.astro`,
        import.meta.url,
      ),
      "utf8",
    );
    const declaration = source.match(new RegExp(`${prop}\\?:\\s*([^;]+);`))![1];
    const values = [...declaration.matchAll(/"([^"]+)"/g)].map(
      (match) => match[1],
    );
    const labels = catalog
      .find((group) => group.name === name)!
      .variants.map((value) => value.toLowerCase());
    for (const value of values)
      assert.ok(
        labels.includes(value),
        `${name}.${prop}=${value} needs a canvas sample`,
      );
  }
});

test("zoom preserves the world point under the pointer, including at limits", () => {
  const camera = { x: 100, y: -100, zoom: 0.5 };
  for (const factor of [0.0001, 0.8, 2, 1000]) {
    const next = zoomAt(camera, factor, 320, 240);
    assert.ok(validCamera(next));
    assert.ok(
      Math.abs((320 - next.x) / next.zoom - (320 - camera.x) / camera.zoom) <
        0.00001,
    );
    assert.ok(
      Math.abs((240 - next.y) / next.zoom - (240 - camera.y) / camera.zoom) <
        0.00001,
    );
  }
});

test("fit includes the complete measured world and reserves space for controls", () => {
  for (const [width, height] of [
    [1280, 800],
    [390, 844],
  ]) {
    const next = fitCamera(width, height, 6800, 7588);
    assert.ok(validCamera(next));
    assert.ok(next.x >= 0 && next.y >= 0);
    assert.ok(next.x + 6800 * next.zoom <= width);
    assert.ok(next.y + 7588 * next.zoom <= height - 64);
  }
});
