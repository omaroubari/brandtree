import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { runInNewContext } from "node:vm";
import { createJiti } from "jiti";
import ts from "typescript";
import { Easing, interpolate } from "remotion";
import { componentGridScale } from "../src/compositions/teaser/exhibits/componentGrid.ts";

test("prepared exhibit geometry, weights, colorways and contrast match each source identity", async () => {
  const root = fileURLToPath(new URL("..", import.meta.url));
  const jiti = createJiti(import.meta.url);
  const configPath = resolve(
    root,
    process.env.VIDEO_CONFIG ?? "video.config.ts",
  );
  const { default: video } = await jiti.import(configPath);
  const {
    brandtreeConfigSchema,
    resolveBrand,
    resolveColor,
    colorCss,
    contrastRatio,
    contrastGrade,
  } = await jiti.import("brandtree");
  const { brands } = JSON.parse(
    readFileSync(resolve(root, "src/generated/video.json"), "utf8"),
  );
  for (const [id, source] of Object.entries(video.brands)) {
    const { default: config } = await jiti.import(
      resolve(dirname(configPath), source.config),
    );
    const parsed = brandtreeConfigSchema.parse(config);
    const brand = resolveBrand(parsed.brand, source.locale, parsed.i18n);
    assert.deepEqual(brands[id].logo.clearspace, brand.logo.clearspace, id);
    assert.equal(brands[id].logo.aspect, brand.logo.logotype.aspect, id);
    assert.deepEqual(
      brands[id].typography.weights,
      brand.typography.weights,
      id,
    );
    const selected =
      brand.colors.swatches.find((swatch) => swatch.category === "primary") ??
      brand.colors.swatches[0];
    const semantic = brands[id].componentMarkdown;
    assert.equal(semantic.name, selected.name);
    assert.equal(semantic.token, selected.color);
    assert.equal(semantic.usage, selected.usage ?? "");
    if (semantic.usage) assert.ok(semantic.text.includes(semantic.usage));
    assert.equal(
      semantic.value,
      colorCss(resolveColor(brand, selected.color).value),
    );
    assert.ok(semantic.text.startsWith(`### ${selected.name}\n`));
    assert.ok(semantic.text.includes(`\`${selected.color}\``));
    assert.ok(semantic.text.includes(semantic.value));
    assert.ok(!semantic.text.includes("<ColorPalette"));
    if (id === "valence") {
      assert.equal(
        semantic.text.trimEnd(),
        readFileSync(
          new URL("../fixtures/valence-black.md", import.meta.url),
          "utf8",
        ).trimEnd(),
        "offline semantic output matches the captured real endpoint block",
      );
    }
    assert.deepEqual(
      brands[id].logo.colorways,
      brand.logo.colorways.map((way) => ({
        id: way.id,
        ...(way.label === undefined ? {} : { label: way.label }),
        fg: colorCss(resolveColor(brand, way.fg).value),
        bg: colorCss(resolveColor(brand, way.bg).value),
      })),
      id,
    );
    for (const [row, fg] of brand.colors.swatches.slice(0, 3).entries()) {
      for (const [column, bg] of brand.colors.swatches.slice(0, 3).entries()) {
        const ratio = contrastRatio(
          resolveColor(brand, fg.color).value,
          resolveColor(brand, bg.color).value,
        );
        assert.deepEqual(
          brands[id].contrast[row][column],
          {
            ratio,
            grade: contrastGrade(ratio),
            passes: ratio >= 4.5,
            same: fg.color === bg.color,
          },
          `${id}: ${fg.name} on ${bg.name}`,
        );
      }
    }
  }
});

// Evaluate the authored JSX channels, so changing Studio keyframes exercises the contract.
const source = ts.createSourceFile(
  "ProductComponentsClip.tsx",
  readFileSync(
    new URL(
      "../src/compositions/teaser/scenes/ProductComponentsClip.tsx",
      import.meta.url,
    ),
    "utf8",
  ),
  ts.ScriptTarget.Latest,
  true,
  ts.ScriptKind.TSX,
);
const channels = {};
function visit(node) {
  if (
    ts.isJsxSelfClosingElement(node) &&
    node.tagName.getText(source) === "ComponentsMotion"
  ) {
    for (const attr of node.attributes.properties) {
      if (
        !ts.isJsxAttribute(attr) ||
        !attr.initializer ||
        !ts.isJsxExpression(attr.initializer)
      )
        continue;
      const expression = attr.initializer.expression.getText(source);
      if (
        expression.startsWith("interpolate(") ||
        ts.isNumericLiteral(attr.initializer.expression)
      )
        channels[attr.name.getText(source)] = (frame) =>
          runInNewContext(`(${expression})`, { frame, Easing, interpolate });
    }
  }
  ts.forEachChild(node, visit);
}
visit(source);
const pose = (frame) =>
  Object.fromEntries(
    Object.entries(channels).map(([key, evaluate]) => [key, evaluate(frame)]),
  );

test("copy waits for cursor arrival and six hover frames, then crossfades to the circle icon", () => {
  const arrival = Array.from({ length: 241 }, (_, frame) => frame).find(
    (frame) => channels.cursor(frame) === 1,
  );
  const press = Array.from({ length: 241 }, (_, frame) => frame).find(
    (frame) => channels.press(frame) === 1,
  );
  assert.equal(press - arrival, 6);
  assert.ok(channels.hover(press) > 0);
  for (let frame = 0; frame < press; frame++) {
    assert.equal(channels.press(frame), 0);
    assert.equal(channels.feedback(frame), 0);
  }
  assert.equal(channels.press(press + 3), 1);
  assert.equal(channels.press(press + 4), 0);
  assert.equal(channels.feedback(press + 4), 0);
  assert.ok(channels.feedback(press + 5) > 0);
});

test("copied icon and component geometry hold for 24 frames before resetting", () => {
  const framingPose = (frame) => {
    const { microFrame, ...framing } = pose(frame);
    return framing;
  };
  const held = framingPose(32);
  assert.equal(held.feedback, 1);
  for (let frame = 32; frame <= 56; frame++)
    assert.deepEqual(framingPose(frame), held);
  assert.ok(channels.feedback(60) > 0 && channels.feedback(60) < 1);
  assert.equal(channels.feedback(64), 0);
  assert.ok(channels.microFrame(122) > channels.microFrame(92));
  assert.equal(channels.translation(118), 0);
  assert.ok(channels.translation(126) > 0 && channels.translation(126) < 1);
  const comparison = pose(172);
  assert.equal(comparison.translation, 1);
  assert.equal(comparison.feedback, 0);
  assert.equal(comparison.press, 0);
  assert.equal(comparison.paletteEntrance, 1);
  assert.deepEqual(pose(375), comparison);
});

test("copy interaction repeats every 64 frames until the grid exits", () => {
  for (const channel of ["cursor", "hover", "press", "feedback"]) {
    for (let frame = 0; frame < 54; frame++) {
      assert.equal(channels[channel](frame + 64), channels[channel](frame));
    }
  }
  assert.equal(channels.press(86), 1);
  assert.equal(channels.feedback(100), 1);
  assert.equal(channels.feedback(134), 0);
  for (let frame = 118; frame <= 134; frame++) {
    assert.equal(channels.hover(frame), 0, "copy controls stay hidden throughout expansion");
    assert.equal(channels.feedback(frame), 0);
  }
});

test("the editable caption opacity matches the grid fade without a second word exit", () => {
  const scene = ts.createSourceFile(
    "ProductScene.tsx",
    readFileSync(
      new URL(
        "../src/compositions/teaser/scenes/ProductScene.tsx",
        import.meta.url,
      ),
      "utf8",
    ),
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );
  const items = {};
  function visit(node) {
    if (ts.isJsxSelfClosingElement(node) || ts.isJsxOpeningElement(node)) {
      const attrs = Object.fromEntries(
        node.attributes.properties
          .filter(ts.isJsxAttribute)
          .map((attr) => [attr.name.getText(scene), attr.initializer]),
      );
      if (attrs.name && ts.isStringLiteral(attrs.name))
        items[attrs.name.text] = attrs;
      if ("data-grid-caption" in attrs) items.gridCaptionGate = attrs;
    }
    ts.forEachChild(node, visit);
  }
  visit(scene);
  const caption = items["Built-in components caption"];
  const evaluate = (attr, frame = 0) =>
    runInNewContext(`(${attr.expression.getText(scene)})`, {
      frame,
      Easing,
      interpolate,
      componentGridScale,
    });
  const gridFrom = evaluate(items["Built-in brand components"].from);
  const captionFrom = evaluate(caption.from);
  assert.equal(
    evaluate(items.gridCaptionGate.style, captionFrom - 1).opacity,
    0,
    "hide all caption words during the introduction, including preloaded layers",
  );
  assert.equal(evaluate(items.gridCaptionGate.style, captionFrom).opacity, 1);
  const captionEnd =
    evaluate(caption.from) + evaluate(caption.durationInFrames);
  const captionWords = evaluate(caption.text).trim().split(/\s+/).length;
  const captionLanded = captionFrom + 16 + (captionWords - 1) * 4;
  const opacityFrames = caption.style.expression.properties
    .find((property) => property.name.getText(scene) === "opacity")
    .initializer.arguments[1].elements.map((frame) => Number(frame.text));
  assert.equal(captionFrom - gridFrom, 8);
  assert.equal(evaluate(caption.entranceFrame, captionFrom), 0);
  assert.equal(
    opacityFrames[0] - captionLanded,
    62,
    "the eight-frame entrance delay leaves the grid exit fixed",
  );
  assert.equal(
    evaluate(caption.exit),
    0,
    "word masking must not add another exit",
  );
  assert.ok(!caption.staggerExit, "the caption exits as one unit");
  for (let frame = gridFrom; frame <= captionEnd; frame++) {
    const opacity = evaluate(caption.style, frame).opacity;
    assert.ok(
      Math.abs(opacity - (1 - channels.translation(frame - gridFrom))) < 1e-9,
    );
  }
  assert.equal(evaluate(caption.style, captionEnd).opacity, 0);
  assert.ok(
    evaluate(caption.style, captionEnd - 1).opacity > 0,
    "keep the caption mounted through its final fade frame",
  );
});

test("micro-motion pauses for the cursor and copy feedback, resumes, then stops for the Markdown comparison", () => {
  const paused = channels.microFrame(46);
  for (let frame = 46; frame <= 92; frame++)
    assert.equal(channels.microFrame(frame), paused);
  assert.ok(channels.microFrame(93) > paused);
  assert.equal(channels.microFrame(122), channels.microFrame(375));
});
