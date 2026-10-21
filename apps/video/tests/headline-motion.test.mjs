import test from "node:test";
import assert from "node:assert/strict";
import { headlineWordProgress } from "../src/compositions/teaser/headlineMotion.ts";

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

import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import ts from "typescript";
import { Easing, interpolate } from "remotion";

for (const file of ["ProblemScene", "ProductScene", "OutcomeScene"]) {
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
      }
      ts.forEachChild(node, visit);
    }
    visit(source);
  });
}
