import test from "node:test";
import assert from "node:assert/strict";
import {
  headlineWordProgress,
  headlineWordExitProgress,
} from "../src/compositions/teaser/headlineMotion.ts";

test("every word follows the same 16-frame entrance regardless of its position in the headline", () => {
  for (let word = 0; word < 20; word++) {
    for (const elapsed of [-1, 0, 1, 4, 8, 12, 16, 20]) {
      assert.equal(
        headlineWordProgress(word * 4 + elapsed, word),
        headlineWordProgress(elapsed, 0),
      );
    }
    assert.equal(headlineWordProgress(word * 4, word), 0);
    assert.equal(headlineWordProgress(word * 4 + 16, word), 1);
  }
});

test("word exit duration grows with word count while each word keeps its cadence", () => {
  for (let words = 1; words <= 20; words++) {
    const end = 16 + (words - 1) * 4;
    for (let word = 0; word < words; word++) {
      assert.equal(headlineWordExitProgress(word * 4, word), 0);
      assert.equal(headlineWordExitProgress(word * 4 + 16, word), 1);
      for (const elapsed of [0, 1, 4, 8, 12, 16])
        assert.equal(
          headlineWordExitProgress(word * 4 + elapsed, word),
          headlineWordExitProgress(elapsed, 0),
        );
    }
    assert.ok(headlineWordExitProgress(end - 1, words - 1) < 1);
    assert.equal(headlineWordExitProgress(end, words - 1), 1);
  }
});

import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import ts from "typescript";
import { Easing, interpolate } from "remotion";

for (const file of [
  "ProblemScene",
  "ProductIntroduction",
  "ProductScene",
  "OutcomeScene",
  "OutroScene",
]) {
  test(`${file} headline channels advance in real frames, independent of text length`, () => {
    const source = ts.createSourceFile(
      file,
      readFileSync(
        new URL(
          `../src/compositions/teaser/scenes/${file}.tsx`,
          import.meta.url,
        ),
        "utf8",
      ),
      ts.ScriptTarget.Latest,
      true,
      ts.ScriptKind.TSX,
    );
    function visit(node) {
      if (
        ts.isJsxSelfClosingElement(node) &&
        node.tagName.getText(source) === "Headline"
      ) {
        const attrs = Object.fromEntries(
          node.attributes.properties
            .filter(ts.isJsxAttribute)
            .map((a) => [a.name.getText(source), a.initializer]),
        );
        const from = Number(attrs.from.expression.text);
        const clock = (frame) =>
          runInNewContext(
            `(${attrs.entranceFrame.expression.getText(source)})`,
            { frame, Easing, interpolate },
          );
        assert.equal(
          clock(from),
          0,
          "first word must retain the clip's current entry time",
        );
        for (const elapsed of [4, 8, 16, 40, 80])
          assert.ok(Math.abs(clock(from + elapsed) - elapsed) < 1e-9);
        if (file === "ProductScene") {
          if (attrs.staggerExit) {
            const text = runInNewContext(
              `(${attrs.text.expression.getText(source)})`,
            );
            const words = text.trim().split(/\s+/).length;
            const exitClock = (frame) =>
              runInNewContext(
                `(${attrs.exitFrame.expression.getText(source)})`,
                { frame, Easing, interpolate },
              );
            const exitStart = Number(
              attrs.exitFrame.expression.arguments[1].elements[0].text,
            );
            const duration = Number(attrs.durationInFrames.expression.text);
            const end = exitStart + 16 + (words - 1) * 4;
            assert.equal(
              from + duration,
              end,
              "keep the clip alive through the complete word exit",
            );
            assert.equal(
              headlineWordExitProgress(exitClock(end), words - 1),
              1,
            );
          }
          const text = runInNewContext(
            `(${attrs.text.expression.getText(source)})`,
          );
          const complete =
            from + 16 + (text.trim().split(/\s+/).length - 1) * 4;
          const isSemantic = attrs.name.text === "Semantic Markdown caption";
          if (isSemantic) {
            const exitStart = Number(
              attrs.exit.expression.arguments[1].elements[0].text,
            );
            assert.equal(
              exitStart - complete,
              14,
              "match the handoff and product introduction reading hold",
            );
          }
          const exit = runInNewContext(
            `(${attrs.exit.expression.getText(source)})`,
            {
              frame: complete + (isSemantic ? 14 : 30),
              Easing,
              interpolate,
            },
          );
          assert.equal(
            exit,
            0,
            "the caption gets its reading hold after its last word enters",
          );
        }
      }
      ts.forEachChild(node, visit);
    }
    visit(source);
  });
}
