import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import ts from "typescript";
import { Easing, interpolate } from "remotion";

const items = {};
const origins = new WeakMap();
let interaction;
let cursorPress;
function visit(node, source) {
  if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
    const attrs = Object.fromEntries(
      node.attributes.properties
        .filter(ts.isJsxAttribute)
        .map((a) => [a.name.getText(source), a.initializer]),
    );
    for (const attr of Object.values(attrs)) {
      if (attr) origins.set(attr, source);
    }
    if (attrs.name && ts.isStringLiteral(attrs.name))
      items[attrs.name.text] = attrs;
    if (node.tagName.getText(source) === "AuthoringPage")
      interaction = attrs.interaction;
    if (node.tagName.getText(source) === "PointerCursor")
      cursorPress = attrs.pressed;
  }
  ts.forEachChild(node, (child) => visit(child, source));
}
for (const name of [
  "scenes/ProductAuthoringClip",
  "scenes/ProductPageClip",
  "scenes/ProductScene",
  "World",
]) {
  const source = ts.createSourceFile(
    name,
    readFileSync(
      new URL(`../src/compositions/teaser/${name}.tsx`, import.meta.url),
      "utf8",
    ),
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );
  visit(source, source);
}
const evaluate = (attr, frame) =>
  JSON.parse(
    JSON.stringify(
      runInNewContext(`(${attr.expression.getText(origins.get(attr))})`, {
        frame,
        fps: 30,
        Easing,
        interpolate,
      }),
    ),
  );
const style = (name, frame) => evaluate(items[name].style, frame);
const ui = (frame) => evaluate(interaction, frame);

test("MDX and generated page scroll together throughout the comparison", () => {
  for (let frame = 0; frame <= 222; frame++) {
    assert.equal(
      style("Scroll generated page", frame).translate,
      style("Scroll authored MDX", frame).translate,
      `scrolls match at frame ${frame}`,
    );
  }
});

test("MDX content holds its scroll position while the window exits", () => {
  const settled = style("Scroll authored MDX", 210).translate;
  for (const frame of [222, 228, 234, 240]) {
    assert.equal(style("Scroll authored MDX", frame).translate, settled);
  }
});

test("page expansion starts with caption and MDX exit, with no re-entry during focus", () => {
  const caption = items["Write pages in Markdown caption"];
  assert.equal(
    evaluate(caption.from, 0) + evaluate(caption.durationInFrames, 0),
    240,
  );
  assert.equal(evaluate(caption.exit, 240), 1);
  assert.equal(style("MDX file entrance and move aside", 222).opacity, 1);
  assert.equal(evaluate(caption.exit, 222), 0);
  assert.equal(style("Wipe generated page out of MDX", 222).width, 844);
  assert.ok(evaluate(caption.exit, 223) > 0);
  assert.ok(style("MDX file entrance and move aside", 223).opacity < 1);
  assert.ok(style("Wipe generated page out of MDX", 223).width > 844);
  for (const frame of [240, 258, 294, 381, 402]) {
    assert.equal(style("MDX file entrance and move aside", frame).opacity, 0);
  }
});

test("expansion, scroll, zoom and framing share one continuous action", () => {
  const initial = style("Wipe generated page out of MDX", 222);
  const expanded = style("Wipe generated page out of MDX", 286);
  assert.deepEqual(
    [initial.left, initial.top, initial.width, initial.height],
    [876, 0, 844, 680],
  );
  assert.deepEqual(
    [expanded.left, expanded.top, expanded.width, expanded.height],
    [0, -200, 1720, 880],
  );
  assert.equal(style("Logo close-up zoom", 222).scale, 1);
  assert.equal(style("Logo exhibit cursor", 222).opacity, 0);
  assert.equal(style("Logo exhibit cursor", 228).opacity, 1);
  assert.equal(style("Logo close-up zoom", 286).scale, 1.85);
  assert.equal(style("Logo exhibit cursor", 286).translate, "1042px 382px");
  assert.equal(style("Scroll generated page", 286).translate, "0px -1128px");
  assert.equal(ui(222).toolbarSpace, 0);
  assert.equal(ui(286).toolbarSpace, 1);
  const vector = (value) => value.split(" ").map(parseFloat);
  for (let frame = 222; frame <= 286; frame++) {
    const page = style("Wipe generated page out of MDX", frame);
    const progress = (page.width - 844) / 876;
    const zoom = style("Logo close-up zoom", frame).scale;
    const [x, y] = vector(style("Logo close-up framing", frame).translate);
    const [, scroll] = vector(style("Scroll generated page", frame).translate);
    const [cursorX, cursorY] = vector(style("Logo exhibit cursor", frame).translate);
    for (const fraction of [
      1 - page.left / 876,
      -page.top / 200,
      (page.height - 680) / 200,
      (zoom - 1) / 0.85,
      x / -40,
      y / 90,
      (scroll + 2080) / 952,
      (cursorX - 1260) / -218,
      (cursorY - 900) / -518,
      ui(frame).toolbarSpace,
    ]) {
      assert.ok(Math.abs(fraction - progress) < 0.00001, `shared progress at ${frame}`);
    }
    if (frame > 222 && frame < 286) {
      assert.ok(page.width > style("Wipe generated page out of MDX", frame - 1).width);
      assert.ok(zoom > style("Logo close-up zoom", frame - 1).scale);
    }
  }
});

test("ghost actions wait for exhibit hover and the format choice precedes Download focus", () => {
  for (const frame of [0, 221, 250, 262]) assert.equal(ui(frame).hover, 0);
  assert.ok(ui(268).hover > 0);
  assert.equal(ui(271).hover, 1);
  assert.equal(ui(280).formatHover, 0);
  assert.equal(ui(286).formatHover, 1);
  assert.equal(ui(286).formatOpen, 0);
  assert.ok(ui(287).formatOpen > 0, "the menu opens immediately on arrival");
  assert.equal(ui(292).formatOpen, 1);
  assert.equal(ui(315).svgSelected, false);
  assert.equal(ui(316).svgSelected, true);
  assert.equal(ui(319).formatOpen, 0);
  assert.equal(ui(328).downloadHover, 0);
  assert.equal(ui(334).downloadHover, 1);
});

test("Download visibly presses before the outro starts on mouse release", () => {
  assert.equal(ui(333).downloadPress, 0);
  for (const frame of [335, 336, 337]) {
    assert.equal(ui(frame).downloadPress, 1);
    assert.equal(evaluate(cursorPress, frame), true);
  }
  assert.equal(evaluate(cursorPress, 338), false);
  assert.ok(ui(339).downloadPress < ui(338).downloadPress);
  assert.equal(ui(341).downloadPress, 0);
  const authoringStart =
    evaluate(items["The product"].from, 0) +
    evaluate(items["Write pages in Markdown"].from, 0);
  assert.equal(evaluate(items["The outcome"].from, 0), authoringStart + 338);
});

test("reverse seeking restores the cursor, PNG selection and hidden controls", () => {
  const before = ui(254);
  const cursor = style("Logo exhibit cursor", 254);
  assert.equal(ui(334).svgSelected, true);
  assert.deepEqual(ui(254), before);
  assert.deepEqual(style("Logo exhibit cursor", 254), cursor);
  assert.equal(ui(254).svgSelected, false);
});

test("longer scrolls get more frames to keep peak speed consistent", () => {
  const position = (frame) =>
    parseFloat(style("Scroll generated page", frame).translate.split(" ")[1]);
  const peaks = [];
  let speed = 0;
  let previous = position(0);
  for (let frame = 1; frame <= 222; frame++) {
    const current = position(frame);
    const step = Math.abs(current - previous);
    if (step === 0 && speed > 0) {
      peaks.push(speed);
      speed = 0;
    }
    speed = Math.max(speed, step);
    previous = current;
  }
  assert.equal(peaks.length, 3);
  // The longest move used to run almost twice as fast as the shortest.
  assert.ok(Math.max(...peaks) / Math.min(...peaks) < 1.35);
});
