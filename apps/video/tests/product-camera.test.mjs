import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import ts from "typescript";
import { Easing, interpolate } from "remotion";
import {
  headlineWordFrames,
  headlineStaggerFrames,
} from "../src/compositions/teaser/headlineMotion.ts";
import {
  gridBounds,
  gridFocus,
  gridToScene,
} from "../src/compositions/teaser/exhibits/componentGrid.ts";

const source = ts.createSourceFile(
  "CameraRig.tsx",
  readFileSync(
    new URL("../src/compositions/teaser/CameraRig.tsx", import.meta.url),
    "utf8",
  ),
  ts.ScriptTarget.Latest,
  true,
  ts.ScriptKind.TSX,
);
const styles = {};
function visit(node) {
  if (
    ts.isJsxOpeningElement(node) &&
    node.tagName.getText(source) === "Interactive.Div"
  ) {
    const attrs = Object.fromEntries(
      node.attributes.properties
        .filter(ts.isJsxAttribute)
        .map((attr) => [attr.name.getText(source), attr.initializer]),
    );
    if (attrs.name && attrs.style)
      styles[attrs.name.text] = (frame) =>
        runInNewContext(`(${attrs.style.expression.getText(source)})`, {
          frame,
          Easing,
          interpolate,
        });
  }
  ts.forEachChild(node, visit);
}
visit(source);
function camera(frame) {
  const zoom = styles["Camera zoom and bank"](frame).scale;
  const [x, y = 0] = styles["Camera position"](frame)
    .translate.split(" ")
    .map(parseFloat);
  return { zoom, x, y };
}
const projected = (point, pose) => {
  const scene = gridToScene(point);
  return {
    x: (scene.x + 2400 + pose.x - 960) * pose.zoom + 960,
    y: (scene.y + pose.y - 540) * pose.zoom + 540,
  };
};

test("the grid pulls back with the headline and eases into the reading hold", () => {
  const start = 726;
  const caption = start + 8;
  const landed = caption + headlineWordFrames + 4 * headlineStaggerFrames;
  const zooms = Array.from({ length: 135 }, (_, i) => camera(start + i).zoom);
  const speeds = zooms.slice(1).map((zoom, i) => zooms[i] - zoom);
  const peak = Math.max(...speeds);
  const fastestFrame = start + speeds.indexOf(peak);
  assert.ok(fastestFrame > caption && fastestFrame < landed);
  assert.ok(speeds[0] > peak / 2, "the opening must already be moving");
  const travel = zooms[0] - zooms.at(-1);
  const revealed = (zooms[0] - zooms[landed - start]) / travel;
  assert.ok(revealed > 0.45 && revealed < 0.65, "share the move across the reveal and reading hold");
  for (let i = 1; i < speeds.length; i++) {
    assert.ok(Math.abs(speeds[i] - speeds[i - 1]) < peak * 0.04, "no sudden speed changes");
    if (start + i >= landed) assert.ok(speeds[i] <= speeds[i - 1]);
  }
});

test("the drift keeps moving through the full grid fade until opacity reaches zero", () => {
  const point = { x: gridBounds.x, y: gridBounds.y };
  for (const frame of [727, 766, 802, 814, 828, 844, 848, 852, 859, 860]) {
    const previous = camera(frame - 1);
    const current = camera(frame);
    assert.ok(current.zoom < previous.zoom, `drift stops at ${frame}`);
    const a = projected(point, previous);
    const b = projected(point, current);
    assert.ok(Math.hypot(b.x - a.x, b.y - a.y) > 0);
  }
  assert.ok(camera(726).zoom > 1, "the grid starts above 1×");
  const comparison = camera(1002);
  for (let frame = 860; frame <= 1304; frame++) {
    assert.deepEqual(
      camera(frame),
      comparison,
      `the camera must not zoom back in at ${frame}`,
    );
  }
});

test("live camera preserves the problem and product travel outside the component shot", () => {
  const options = {
    easing: Easing.bezier(0.44, 0, 0.34, 1),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  };
  for (let frame = 0; frame <= 1304; frame++) {
    const referenceFrame =
      frame >= 594 ? frame + 58 : frame >= 262 ? frame + 20 : frame;
    if (referenceFrame > 783 && referenceFrame < 958) continue;
    const baselineFrame =
      referenceFrame >= 958 ? Math.min(referenceFrame - 104, 982) : referenceFrame;
    const expectedZoom = interpolate(
      baselineFrame,
      [0, 232, 262, 356, 380, 652, 667, 682, 982, 997, 1012, 1251],
      [0.96, 0.96, 1.65, 1.65, 0.96, 0.96, 0.84, 0.96, 0.96, 0.84, 0.96, 0.96],
      options,
    );
    const expectedTranslation = interpolate(
      baselineFrame,
      [0, 232, 262, 356, 380, 652, 682, 982, 1012, 1251],
      [
        "0px 0px",
        "0px 0px",
        "-310px -202px",
        "-310px -202px",
        "0px 0px",
        "0px 0px",
        "-2400px 0px",
        "-2400px 0px",
        "-4800px 0px",
        "-4800px 0px",
      ],
      options,
    );
    assert.equal(camera(frame).zoom, expectedZoom, `zoom at ${frame}`);
    assert.equal(
      styles["Camera position"](frame).translate,
      expectedTranslation,
      `position at ${frame}`,
    );
  }
});

test("outro travel decelerates into a stable landing without overshoot", () => {
  assert.deepEqual(camera(1304), { zoom: 0.96, x: -2400, y: 0 });
  for (let frame = 1305; frame <= 1346; frame++) {
    const previous = camera(frame - 1);
    const current = camera(frame);
    assert.ok(current.x < previous.x, `camera keeps moving at ${frame}`);
    assert.ok(current.x >= -4800, `no overshoot at ${frame}`);
  }
  const distance = (frame) => camera(frame - 1).x - camera(frame).x;
  for (let frame = 1326; frame <= 1346; frame++) {
    assert.ok(distance(frame) < distance(frame - 1), `landing slows at ${frame}`);
  }
  assert.ok(distance(1346) < 1, "the last frame settles by less than one pixel");
  for (const frame of [1346, 1347, 1437, 1573]) {
    assert.deepEqual(camera(frame), { zoom: 0.96, x: -4800, y: 0 });
    assert.equal(styles["Camera zoom and bank"](frame).rotate, "0deg");
  }
});

test("the introduction completes its shared cubic exit before the moving grid begins", () => {
  const readTree = (path) =>
    ts.createSourceFile(
      path,
      readFileSync(new URL(path, import.meta.url), "utf8"),
      ts.ScriptTarget.Latest,
      true,
      ts.ScriptKind.TSX,
    );
  const attribute = (tree, tag, name, prop, frame = 0) => {
    let expression;
    const visit = (node) => {
      if (
        (ts.isJsxSelfClosingElement(node) || ts.isJsxOpeningElement(node)) &&
        node.tagName.getText(tree) === tag
      ) {
        const attrs = Object.fromEntries(
          node.attributes.properties
            .filter(ts.isJsxAttribute)
            .map((attr) => [attr.name.getText(tree), attr.initializer]),
        );
        if (attrs.name?.text === name && attrs[prop]) {
          if (ts.isJsxExpression(attrs[prop]))
            expression = attrs[prop].expression.getText(tree);
          else if (ts.isStringLiteral(attrs[prop]))
            expression = JSON.stringify(attrs[prop].text);
        }
      }
      ts.forEachChild(node, visit);
    };
    visit(tree);
    assert.ok(expression, `${tag} ${name}: ${prop}`);
    return runInNewContext(`(${expression})`, { frame, Easing, interpolate });
  };
  const teaser = readTree("../src/compositions/teaser/Teaser.tsx");
  const introduction = readTree(
    "../src/compositions/teaser/scenes/ProductIntroduction.tsx",
  );
  const scene = readTree("../src/compositions/teaser/scenes/ProductScene.tsx");
  const clip = readTree(
    "../src/compositions/teaser/scenes/ProductComponentsClip.tsx",
  );
  const chapterFrom = attribute(
    teaser,
    "ProductIntroduction",
    "Product introduction",
    "from",
  );
  const gridFrom = attribute(
    scene,
    "ProductComponentsClip",
    "Built-in brand components",
    "from",
  );
  const introDuration = attribute(
    teaser,
    "ProductIntroduction",
    "Product introduction",
    "durationInFrames",
  );
  assert.equal(
    introDuration,
    gridFrom,
    "the intro ends on the grid's first frame",
  );
  const descriptionFrom = attribute(
    introduction,
    "Headline",
    "Product description caption",
    "from",
  );
  const descriptionText = attribute(
    introduction,
    "Headline",
    "Product description caption",
    "text",
  );
  const finalWordLanding =
    descriptionFrom +
    headlineWordFrames +
    (descriptionText.trim().split(/\s+/).length - 1) * headlineStaggerFrames;
  const exitStart = introDuration - 16;
  assert.equal(
    exitStart - finalWordLanding,
    14,
    "match the Handoff caption's reading hold",
  );
  for (const [tag, name] of [
    ["LogoClip", "Product signature"],
    ["Headline", "Product reveal caption"],
    ["Headline", "Product reveal comma"],
    ["Headline", "Product description caption"],
  ]) {
    assert.equal(
      attribute(introduction, tag, name, "from") +
        attribute(introduction, tag, name, "durationInFrames"),
      introDuration,
      `${name} stays mounted through the reading hold`,
    );
  }
  for (const frame of [
    exitStart - 1,
    exitStart,
    exitStart + 8,
    introDuration,
  ]) {
    const expected = Easing.in(Easing.cubic)(
      Math.max(0, Math.min(1, (frame - exitStart) / 16)),
    );
    for (const [tag, name] of [
      ["LogoClip", "Product signature"],
      ["Headline", "Product reveal caption"],
      ["Headline", "Product reveal comma"],
      ["Headline", "Product description caption"],
    ]) {
      assert.equal(
        attribute(introduction, tag, name, "exit", frame),
        expected,
        `${name} shares the same exit`,
      );
    }
  }
  assert.equal(
    attribute(
      clip,
      "ComponentsMotion",
      "Brand components choreography",
      "style",
      0,
    ).opacity,
    1,
  );
  for (const channel of [
    "paletteEntrance",
    "logoEntrance",
    "typeEntrance",
    "libraryEntrance",
  ]) {
    assert.equal(
      attribute(
        clip,
        "ComponentsMotion",
        "Brand components choreography",
        channel,
        0,
      ),
      1,
    );
  }
  const captionFrom =
    chapterFrom +
    attribute(scene, "Headline", "Built-in components caption", "from");
  const captionPose = camera(captionFrom);
  assert.equal(captionFrom, chapterFrom + gridFrom + 8);
  assert.ok(
    camera(captionFrom + 1).zoom < captionPose.zoom,
    "the caption enters after eight frames while the drift continues",
  );
  assert.ok(
    camera(chapterFrom + gridFrom + 1).zoom <
      camera(chapterFrom + gridFrom).zoom,
  );
});

test("the drift remains centered and the larger grid covers the frame throughout", () => {
  const close = camera(726),
    wide = camera(860);
  assert.ok(close.zoom > wide.zoom);
  assert.equal(
    close.zoom,
    1.2126315789473683 + 0.5,
    "preserve the closer starting zoom",
  );
  assert.ok(
    camera(727).zoom < close.zoom,
    "zoom-out starts on the next frame without an opening hold",
  );
  assert.ok(camera(731).zoom < camera(727).zoom);
  const center = projected(gridFocus, close);
  assert.ok(Math.abs(center.x - 960) < 0.00001);
  assert.ok(Math.abs(center.y - 540) < 0.00001);
  for (let frame = 726; frame <= 860; frame++) {
    const pose = camera(frame);
    const topLeft = projected(gridBounds, pose);
    const bottomRight = projected(
      {
        x: gridBounds.x + gridBounds.width,
        y: gridBounds.y + gridBounds.height,
      },
      pose,
    );
    assert.ok(
      topLeft.x < 0 && topLeft.y < 0,
      `drawing covers top and left at ${frame}`,
    );
    assert.ok(
      bottomRight.x > 1920 && bottomRight.y > 1080,
      `drawing covers bottom and right at ${frame}`,
    );
  }
  for (let frame = 726; frame <= 860; frame++) {
    const center = projected(gridFocus, camera(frame));
    assert.ok(Math.abs(center.x - 960) < 1e-9);
    assert.ok(Math.abs(center.y - 540) < 1e-9);
  }
  for (let frame = 726; frame < 860; frame++) {
    const a = camera(frame),
      b = camera(frame + 0.001);
    assert.ok(Object.values(a).every(Number.isFinite));
    assert.ok(b.zoom <= a.zoom);
    assert.ok(Math.hypot(b.x - a.x, b.y - a.y) < 0.15);
    assert.ok(Math.abs(b.zoom - a.zoom) < 0.001);
  }
  assert.ok(
    camera(814).zoom > wide.zoom && camera(814).zoom < close.zoom,
    "direct reverse seeking restores the in-progress drift",
  );
});
