import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import ts from "typescript";
import { Easing, interpolate } from "remotion";

const items = {};
const origins = new WeakMap();
let interaction;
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
  }
  ts.forEachChild(node, (child) => visit(child, source));
}
for (const name of ["ProductAuthoringClip", "ProductPageClip"]) {
  const source = ts.createSourceFile(
    name,
    readFileSync(
      new URL(`../src/compositions/teaser/scenes/${name}.tsx`, import.meta.url),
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

test("caption and MDX finish exiting before the page expands, with no re-entry during focus", () => {
  const caption = items["Write pages in Markdown caption"];
  assert.equal(
    evaluate(caption.from, 0) + evaluate(caption.durationInFrames, 0),
    240,
  );
  assert.equal(evaluate(caption.exit, 240), 1);
  assert.equal(style("MDX file entrance and move aside", 222).opacity, 1);
  for (const frame of [240, 276, 312, 399, 420]) {
    assert.equal(style("MDX file entrance and move aside", frame).opacity, 0);
  }
});

test("the same page expands from the comparison pane and settles before the close-up", () => {
  const initial = style("Wipe generated page out of MDX", 240);
  const expanded = style("Wipe generated page out of MDX", 276);
  assert.deepEqual(
    [initial.left, initial.top, initial.width, initial.height],
    [876, 0, 844, 680],
  );
  assert.deepEqual(
    [expanded.left, expanded.top, expanded.width, expanded.height],
    [0, -200, 1720, 880],
  );
  assert.equal(style("Logo close-up zoom", 276).scale, 1);
  assert.equal(style("Logo close-up zoom", 312).scale, 1.85);
  assert.equal(style("Logo exhibit cursor", 312).translate, "1042px 382px");
  assert.equal(style("Scroll generated page", 276).translate, "0px -1128px");
  assert.equal(ui(240).toolbarSpace, 0);
  assert.equal(ui(276).toolbarSpace, 1);
  for (let frame = 240; frame < 276; frame++) {
    assert.ok(
      style("Wipe generated page out of MDX", frame + 1).width >=
        style("Wipe generated page out of MDX", frame).width,
    );
  }
});

test("ghost actions wait for exhibit hover and the format choice precedes Download focus", () => {
  for (const frame of [0, 239, 276, 288]) assert.equal(ui(frame).hover, 0);
  assert.ok(ui(294).hover > 0);
  assert.equal(ui(297).hover, 1);
  assert.equal(ui(306).formatHover, 0);
  assert.equal(ui(312).formatHover, 1);
  assert.equal(ui(312).formatOpen, 0);
  assert.ok(ui(313).formatOpen > 0, "the menu opens immediately on arrival");
  assert.equal(ui(318).formatOpen, 1);
  assert.equal(ui(341).pngSelected, false);
  assert.equal(ui(342).pngSelected, true);
  assert.equal(ui(345).formatOpen, 0);
  assert.equal(ui(354).downloadHover, 0);
  assert.equal(ui(360).downloadHover, 1);
});

test("reverse seeking restores the cursor, SVG selection and hidden controls", () => {
  const before = ui(280);
  const cursor = style("Logo exhibit cursor", 280);
  assert.equal(ui(360).pngSelected, true);
  assert.deepEqual(ui(280), before);
  assert.deepEqual(style("Logo exhibit cursor", 280), cursor);
  assert.equal(ui(280).pngSelected, false);
});
