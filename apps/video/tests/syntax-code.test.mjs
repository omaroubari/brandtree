import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const { brands } = JSON.parse(
  readFileSync(new URL("../src/generated/video.json", import.meta.url), "utf8"),
);

test("prepared syntax tokens preserve snippet text and provide both colour schemes", () => {
  for (const brand of Object.values(brands)) {
    const text = (snippet) =>
      snippet.lines
        .map((line) => line.map((token) => token.content).join(""))
        .join("\n");
    assert.equal(text(brand.snippets.agent), brand.agentExcerpt);
    assert.equal(
      text(brand.snippets.config),
      [
        "export default defineConfig({",
        "  brand: {",
        `    meta: { name: ${JSON.stringify(brand.name)} },`,
        "    // palette, typography, logos…",
        "  },",
        "});",
      ].join("\n"),
    );
    assert.equal(
      text(brand.snippets.componentMarkdown),
      brand.componentMarkdown.text.trimEnd(),
    );
    if (brand.guidelines) {
      assert.equal(brand.guidelines.authoringSnippet.language, "mdx");
      assert.equal(
        text(brand.guidelines.authoringSnippet),
        brand.guidelines.authoringSource,
        "the authoring preview must preserve the MDX source verbatim",
      );
    }
    for (const snippet of Object.values(brand.snippets)) {
      const tokens = snippet.lines.flat();
      assert.equal(
        new Set(tokens.map((token) => token.offset)).size,
        tokens.length,
      );
      for (const scheme of ["light", "dark"]) {
        assert.ok(
          new Set(tokens.map((token) => token[scheme])).size >=
            (snippet.language === "markdown" ? 2 : 3),
        );
        assert.ok(tokens.every((token) => typeof token[scheme] === "string"));
      }
    }
  }
});
