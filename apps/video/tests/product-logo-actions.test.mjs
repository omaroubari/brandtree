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

test("the same page expands with the close-up already moving as expansion settles", () => {
  const initial = style("Wipe generated page out of MDX", 222);
  const expanded = style("Wipe generated page out of MDX", 258);
  assert.deepEqual(
    [initial.left, initial.top, initial.width, initial.height],
    [876, 0, 844, 680],
  );
  assert.deepEqual(
    [expanded.left, expanded.top, expanded.width, expanded.height],
    [0, -200, 1720, 880],
  );
  assert.equal(style("Logo close-up zoom", 240).scale, 1);
  assert.equal(style("Logo exhibit cursor", 240).opacity, 0);
  for (let frame = 241; frame <= 270; frame++) {
    assert.ok(style("Logo close-up zoom", frame).scale > style("Logo close-up zoom", frame - 1).scale);
  }
  assert.ok(style("Logo close-up framing", 258).translate !== "0px 0px");
  assert.equal(style("Logo exhibit cursor", 246).opacity, 1);
  assert.equal(style("Logo close-up zoom", 282).scale, 1.85);
  assert.equal(style("Logo exhibit cursor", 282).translate, "1042px 382px");
  assert.equal(style("Scroll generated page", 258).translate, "0px -1128px");
  assert.equal(ui(222).toolbarSpace, 0);
  assert.equal(ui(258).toolbarSpace, 1);
  for (let frame = 222; frame < 258; frame++) {
    assert.ok(
      style("Wipe generated page out of MDX", frame + 1).width >=
        style("Wipe generated page out of MDX", frame).width,
    );
  }
});

test("ghost actions wait for exhibit hover and the format choice precedes Download focus", () => {
  for (const frame of [0, 221, 246, 258]) assert.equal(ui(frame).hover, 0);
  assert.ok(ui(264).hover > 0);
  assert.equal(ui(267).hover, 1);
  assert.equal(ui(276).formatHover, 0);
  assert.equal(ui(282).formatHover, 1);
  assert.equal(ui(282).formatOpen, 0);
  assert.ok(ui(283).formatOpen > 0, "the menu opens immediately on arrival");
  assert.equal(ui(288).formatOpen, 1);
  assert.equal(ui(311).pngSelected, false);
  assert.equal(ui(312).pngSelected, true);
  assert.equal(ui(315).formatOpen, 0);
  assert.equal(ui(324).downloadHover, 0);
  assert.equal(ui(330).downloadHover, 1);
});

test("Download visibly presses before the outro starts on mouse release", () => {
  assert.equal(ui(329).downloadPress, 0);
  for (const frame of [331, 332, 333]) {
    assert.equal(ui(frame).downloadPress, 1);
    assert.equal(evaluate(cursorPress, frame), true);
  }
  assert.equal(evaluate(cursorPress, 334), false);
  assert.ok(ui(335).downloadPress < ui(334).downloadPress);
  assert.equal(ui(337).downloadPress, 0);
  const authoringStart =
    evaluate(items["The product"].from, 0) +
    evaluate(items["Write pages in Markdown"].from, 0);
  assert.equal(evaluate(items["The outcome"].from, 0), authoringStart + 334);
});

test("reverse seeking restores the cursor, SVG selection and hidden controls", () => {
  const before = ui(250);
  const cursor = style("Logo exhibit cursor", 250);
  assert.equal(ui(330).pngSelected, true);
  assert.deepEqual(ui(250), before);
  assert.deepEqual(style("Logo exhibit cursor", 250), cursor);
  assert.equal(ui(250).pngSelected, false);
});
