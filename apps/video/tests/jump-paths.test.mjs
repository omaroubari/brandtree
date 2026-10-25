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
  for (const frame of [230, 237]) {
    const v = velocity(drive, frame);
    assert.ok(Math.hypot(v.x, v.y) > 5, `unexpected stop at ${frame}`);
  }
  assert.deepEqual(drive(224), { x: 930, y: 500, scale: 1 });
  assert.deepEqual(drive(244), { x: 620, y: 540, scale: 0.2 });
});

test("PDF and Drive velocities join continuously at their easing midpoints", () => {
  for (const [pose, midpoint, from, until] of [
    [drive, 234, 224, 244],
    [pdf, 350, 340, 360],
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
  const composer = depth("ComposerClip", 442);
  for (const frame of [430, 442, 450]) {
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
    for (let frame = 442; frame < 470; frame++) {
      const jump = channel(motionComponent, prop, frame - from);
      if (jump < 0.5) assert.ok(depth(component, frame) > composer);
      else assert.ok(depth(component, frame) < composer);
    }
  }
  assert.ok(depth("DriveClip", 455) < composer);
  assert.ok(
    depth("PdfClip", 455) > composer,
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
  assert.equal(channel("DriveFolder", "jumpProgress", 224), 0);
  assert.ok(channel("DriveFolder", "jumpProgress", 225) > 0);
  assert.equal(channel("PdfMotion", "jump", 340), 0);
  assert.ok(channel("PdfMotion", "jump", 341) > 0);
  assert.equal(channel("ComposerClip", "from", 0, sceneSource), 430);
  assert.equal(
    channel("Headline", "from", 0, sceneSource, "Agent context caption"),
    572,
  );
  const world = readSource("../src/compositions/teaser/World.tsx");
  assert.equal(
    channel("Interactive.Div", "durationInFrames", 0, world, "The problem"),
    674,
  );
  assert.equal(
    channel("Interactive.Div", "from", 0, world, "The product"),
    614,
  );
  assert.equal(
    channel("Interactive.Div", "from", 0, world, "The outcome"),
    1329,
  );
  const camera = readSource("../src/compositions/teaser/CameraRig.tsx");
  assert.equal(
    channel("Interactive.Div", "style", 644, camera, "Camera position")
      .translate,
    "-2400px 0px",
  );
  assert.equal(
    channel("Interactive.Div", "style", 1371, camera, "Camera position")
      .translate,
    "-4800px 0px",
  );
  const root = readSource("../src/Root.tsx");
  assert.equal(
    channel("Composition", "durationInFrames", 0, root, "Teaser"),
    1599,
  );
});

test("agent caption's last word lands as the composer zoom settles", () => {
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
  assert.ok(focus(landing - 1).scale < focus(landing).scale);
  assert.equal(focus(landing).scale, focus(landing + 1).scale);
  const world = readSource("../src/compositions/teaser/World.tsx");
  assert.equal(
    channel("Interactive.Div", "from", 0, world, "The product") - landing,
    14,
    "match the semantic Markdown reading hold",
  );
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
