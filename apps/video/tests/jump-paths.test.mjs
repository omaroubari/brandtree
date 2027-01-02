import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import ts from "typescript";
import { Easing, interpolate } from "remotion";
import { driveFlightPose } from "../src/compositions/teaser/driveMotion.ts";
import { headlineWordProgress } from "../src/compositions/teaser/headlineMotion.ts";
import { pdfStackPose } from "../src/compositions/teaser/pdfMotion.ts";

// Evaluate the actual inline Studio channels, so regressions at the JSX call site
// are covered as well as the geometry helper. No separate test timing preset.
const source = ts.createSourceFile(
  "ProblemClips.tsx",
  readFileSync(
    new URL(
      "../src/compositions/teaser/scenes/ProblemClips.tsx",
      import.meta.url,
    ),
    "utf8",
  ),
  ts.ScriptTarget.Latest,
  true,
  ts.ScriptKind.TSX,
);
function channel(component, prop, frame, tree = source, label) {
  let expression;
  function visit(node) {
    if (
      (ts.isJsxSelfClosingElement(node) || ts.isJsxOpeningElement(node)) &&
      node.tagName.getText(tree) === component &&
      (!label ||
        node.attributes.properties.some(
          (a) =>
            ts.isJsxAttribute(a) &&
            ["name", "id"].includes(a.name.getText(tree)) &&
            a.initializer &&
            ts.isStringLiteral(a.initializer) &&
            a.initializer.text === label,
        ))
    ) {
      const attr = node.attributes.properties.find(
        (a) => ts.isJsxAttribute(a) && a.name.getText(tree) === prop,
      );
      if (attr && ts.isJsxExpression(attr.initializer))
        expression = attr.initializer.expression.getText(tree);
      else if (attr && ts.isStringLiteral(attr.initializer))
        expression = JSON.stringify(attr.initializer.text);
    }
    ts.forEachChild(node, visit);
  }
  visit(tree);
  assert.ok(
    expression,
    `${component}.${prop} must have an editable inline channel`,
  );
  return runInNewContext(`(${expression})`, {
    frame,
    Easing,
    interpolate,
  });
}
const drive = (frame) =>
  driveFlightPose(
    channel("DriveFolder", "entranceProgress", frame),
    channel("DriveFolder", "jumpProgress", frame),
  );
const pdf = (frame) =>
  pdfStackPose(
    channel("PdfMotion", "assemblyFrame", frame),
    channel("PdfMotion", "dockFrame", frame),
    channel("PdfMotion", "jump", frame),
  );
const velocity = (pose, frame, step = 0.001) => {
  const a = pose(frame),
    b = pose(frame + step);
  return {
    x: (b.x - a.x) / step,
    y: (b.y - a.y) / step,
    scale: (b.scale - a.scale) / step,
  };
};

test("Drive follows one arc without stopping at the old intermediate waypoints", () => {
  for (const frame of [210, 217]) {
    const v = velocity(drive, frame);
    assert.ok(Math.hypot(v.x, v.y) > 5, `unexpected stop at ${frame}`);
  }
  assert.deepEqual(drive(204), { x: 930, y: 500, scale: 1 });
  assert.deepEqual(drive(224), { x: 620, y: 540, scale: 0.2 });
});

test("PDF and Drive velocities join continuously at their easing midpoints", () => {
  for (const [pose, midpoint, from, until] of [
    [drive, 214, 204, 224],
    [pdf, 330, 320, 340],
  ]) {
    const before = velocity(pose, midpoint - 0.001),
      after = velocity(pose, midpoint);
    for (const key of ["x", "y", "scale"])
      assert.ok(
        Math.abs(before[key] - after[key]) < 0.1,
        `${key} jumps at the midpoint`,
      );
    for (const frame of [from, until]) {
      const v = velocity(pose, frame);
      assert.ok(
        Math.hypot(v.x, v.y) < 0.01,
        "launch and landing should meet their holds at rest",
      );
    }
  }
});

const sceneSource = ts.createSourceFile(
  "ProblemScene.tsx",
  readFileSync(
    new URL(
      "../src/compositions/teaser/scenes/ProblemScene.tsx",
      import.meta.url,
    ),
    "utf8",
  ),
  ts.ScriptTarget.Latest,
  true,
  ts.ScriptKind.TSX,
);
const depth = (component, frame) =>
  channel(component, "style", frame, sceneSource).zIndex;

test("composer fades behind both props, then each prop crosses behind it during its own jump", () => {
  const composer = depth("ComposerClip", 422);
  for (const frame of [410, 422, 430]) {
    assert.ok(
      depth("PdfClip", frame) > composer,
      "PDF must cover the fading composer",
    );
    assert.ok(
      depth("DriveClip", frame) > composer,
      "Drive must cover the fading composer",
    );
  }
  for (const [component, motionComponent, prop] of [
    ["DriveClip", "DriveFolder", "jumpProgress"],
    ["PdfClip", "PdfMotion", "jump"],
  ]) {
    const from = channel(component, "from", 0, sceneSource);
    for (let frame = 422; frame < 450; frame++) {
      const jump = channel(motionComponent, prop, frame - from);
      if (jump < 0.5) assert.ok(depth(component, frame) > composer);
      else assert.ok(depth(component, frame) < composer);
    }
  }
  assert.ok(depth("DriveClip", 435) < composer);
  assert.ok(
    depth("PdfClip", 435) > composer,
    "PDF still leads while Drive has crossed behind",
  );
});

function readSource(path) {
  return ts.createSourceFile(
    path,
    readFileSync(new URL(path, import.meta.url), "utf8"),
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );
}
test("authored jump and chapter-camera positions remain intact during caption edits", () => {
  assert.equal(channel("DriveFolder", "jumpProgress", 204), 0);
  assert.ok(channel("DriveFolder", "jumpProgress", 205) > 0);
  assert.equal(channel("PdfMotion", "jump", 320), 0);
  assert.ok(channel("PdfMotion", "jump", 321) > 0);
  assert.equal(channel("ComposerClip", "from", 0, sceneSource), 410);
  assert.equal(
    channel("Headline", "from", 0, sceneSource, "Agent context caption"),
    488,
  );
  const world = readSource("../src/compositions/teaser/World.tsx");
  assert.equal(
    channel("Interactive.Div", "durationInFrames", 0, world, "The problem"),
    654,
  );
  assert.equal(
    channel("Interactive.Div", "from", 0, world, "The product"),
    594,
  );
  assert.equal(
    channel("Interactive.Div", "from", 0, world, "The outcome"),
    1304,
  );
  const camera = readSource("../src/compositions/teaser/CameraRig.tsx");
  assert.equal(
    channel("Interactive.Div", "style", 624, camera, "Camera position")
      .translate,
    "-2400px 0px",
  );
  assert.equal(
    channel("Interactive.Div", "style", 1346, camera, "Camera position")
      .translate,
    "-4800px 0px",
  );
  const root = readSource("../src/Root.tsx");
  assert.equal(
    channel("Composition", "durationInFrames", 0, root, "SourceTimeline"),
    1574,
  );
});

test("the PDF is identified on entry and the full caption lands before the context zoom", () => {
  const label = "Agent context caption";
  const from = channel("Headline", "from", 0, sceneSource, label);
  const words = channel("Headline", "text", 0, sceneSource, label)
    .trim()
    .split(/\s+/).length;
  const landing = from + 16 + (words - 1) * 4;
  const entrance = (frame) =>
    channel("Headline", "entranceFrame", frame, sceneSource, label);
  const composerFrom = channel("ComposerClip", "from", 0, sceneSource);
  const focus = (frame) =>
    channel(
      "Interactive.Div",
      "style",
      frame - composerFrom,
      source,
      "Composer focus",
    );
  assert.equal(headlineWordProgress(entrance(landing), words - 1), 1);
  assert.ok(headlineWordProgress(entrance(landing - 1), words - 1) < 1);
  const edit = readSource("../src/compositions/teaser/Launch.tsx");
  const entry = channel("Sequence", "trimBefore", 0, edit, "PDF context cost");
  assert.match(channel("Headline", "text", 0, sceneSource, label), /^PDFs\b/);
  assert.ok(headlineWordProgress(entrance(entry), 0) > 0);
  assert.equal(focus(landing).scale, 1);
  assert.equal(focus(580).scale, 2.1);
  const product = readSource(
    "../src/compositions/teaser/scenes/ProductScene.tsx",
  );
  const solution = "Semantic Markdown caption";
  const world = readSource("../src/compositions/teaser/World.tsx");
  const comparison =
    channel("Sequence", "trimBefore", 0, edit, "Agent-readable swatch") -
    channel("Interactive.Div", "from", 0, world, "The product");
  assert.match(
    channel("Headline", "text", 0, product, solution),
    /^Brandtree\b/,
  );
  assert.equal(channel("Headline", "from", 0, product, solution), comparison);
});

test("handoff caption remains mounted through its full word entrance and a reading hold", () => {
  const label = "Handoff caption";
  const from = channel("Headline", "from", 0, sceneSource, label);
  const duration = channel(
    "Headline",
    "durationInFrames",
    0,
    sceneSource,
    label,
  );
  const count = channel("Headline", "text", 0, sceneSource, label)
    .trim()
    .split(/\s+/).length;
  const entranceDuration = 16 + (count - 1) * 4;
  const readingFrame = from + entranceDuration + 4;
  assert.ok(from + duration > readingFrame);
  const clock = channel(
    "Headline",
    "entranceFrame",
    readingFrame,
    sceneSource,
    label,
  );
  assert.equal(headlineWordProgress(clock, count - 1), 1);
  assert.equal(
    channel("Headline", "exit", readingFrame, sceneSource, label),
    0,
  );
});

test("launch shots overlap for eight frames without changing the 41-second runtime", () => {
  const edit = readSource("../src/compositions/teaser/Launch.tsx");
  const root = readSource("../src/Root.tsx");
  const duration = channel(
    "Composition",
    "durationInFrames",
    0,
    root,
    "Teaser",
  );
  assert.equal(duration, 41 * channel("Composition", "fps", 0, root, "Teaser"));
  const value = (label, key) => channel("Sequence", key, 0, edit, label);
  let end = 0;
  for (const [name, rate] of [
    ["Handoff and search", true],
    ["Competing versions", false],
    ["Reveal", true],
    ["Component library", true],
    ["Author and download", false],
    ["PDF context cost", true],
    ["Agent-readable swatch", true],
    ["Signature", false],
  ]) {
    const start = value(name, "from");
    assert.equal(start, Math.max(0, end - 8), name);
    const length =
      value(name, "durationInFrames") /
      (rate ? value(name, "playbackRate") : 1);
    assert.ok(Math.abs(length - Math.round(length)) < 1e-8);
    end = start + Math.round(length);
  }
  assert.equal(end, duration);
  assert.equal(
    value("Agent-readable swatch", "trimBefore"),
    860,
    "skip the previous grid",
  );
  assert.equal(
    value("Download confirmed", "from"),
    338,
    "confirm on pointer release",
  );
  assert.equal(
    value("Download confirmed", "from") +
      value("Download confirmed", "durationInFrames"),
    value("Author and download", "durationInFrames"),
  );
});
