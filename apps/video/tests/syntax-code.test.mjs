import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import video from "../video.config.ts";

const { brands } = JSON.parse(
  readFileSync(new URL("../src/generated/video.json", import.meta.url), "utf8"),
);

test("prepared syntax tokens preserve snippet text and provide both colour schemes", () => {
  for (const [id, brand] of Object.entries(brands)) {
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
    if (brand.authoringPage) {
      assert.equal(brand.authoringPage.snippet.language, "mdx");
      assert.equal(
        text(brand.authoringPage.snippet),
        brand.authoringPage.source,
        "the authoring preview must preserve the MDX source verbatim",
      );
      const source = readFileSync(
        new URL(`../${video.brands[id].authoringPage.source}`, import.meta.url),
        "utf8",
      );
      assert.ok(
        brand.authoringPage.source.startsWith(source.trimEnd()),
        "include the complete Logotype source before the merged usage guidance",
      );
      const usagePath = video.brands[id].authoringPage.usageSource;
      const usage = usagePath
        ? readFileSync(new URL(`../${usagePath}`, import.meta.url), "utf8")
        : "";
      if (usagePath) {
        for (const title of ["Safezone", "Usage", "Scaling"]) {
          assert.ok(brand.authoringPage.source.includes(`### ${title}`));
          assert.ok(usage.includes(`### ${title}`));
        }
      }
      assert.equal(
        brand.authoringPage.url,
        video.brands[id].authoringPage.displayUrl ??
          new URL(video.brands[id].authoringPage.route, brand.url).href,
      );
      for (const section of brand.authoringPage.sections) {
        assert.ok(
          source.includes(section.title) || usage.includes(section.title),
        );
        assert.ok(section.paragraphs.length > 0);
        if (section.kind === "logo")
          assert.ok(section.panel.logo.endsWith(".svg"));
        if (section.kind === "colorways")
          assert.ok(
            section.colorways.every((way) => way.logo.endsWith(".svg")),
          );
      }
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
