import { expect, it } from "vitest";
import { execFile } from "node:child_process";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import fixtureConfig from "../../../apps/sandbox/brandtree.config";
import { generateRuntime } from "../src/astro/generate";
import { resolveUIStrings } from "../src/core/i18n-ui";
import { scanProject } from "../src/core/project-tree";

it("renders Figure media, editorial notes, and localized placeholders through authored MDX", async () => {
  const parent = fileURLToPath(new URL("../tmp/", import.meta.url));
  await mkdir(parent, { recursive: true });
  const root = await mkdtemp(join(parent, "mdx-figure-"));
  try {
    const config = structuredClone(fixtureConfig);
    config.fonts = [];
    config.brand.typography.display = "system-ui";
    config.brand.typography.text = "system-ui";
    config.seo = { og: { enabled: false } };
    await writeFile(
      join(root, "brandtree.config.ts"),
      `export default ${JSON.stringify(config)};`,
    );
    const body = `---
title: Figure
---

<Figure class="fixture" aria-label="Stationery" label="01 / A" caption="مُعاينة A4 للطباعة" credit="Production proof / v2">
  <Panel ratio="3 / 2"><img src="/assets/mockup.svg" alt="Stationery mockup" loading="lazy" /></Panel>
</Figure>

<Figure caption="نسخة الهاتف">
  <Panel ratio="9 / 16"><span>{props.ui.content.artworkPending}</span></Panel>
</Figure>

<Figure><img src="/assets/decoration.svg" alt="" /></Figure>

<Figure caption="Unused fallback" credit="Production team">
  <Panel>Original sample</Panel>
  <Fragment slot="caption"><strong>Rich caption</strong></Fragment>
</Figure>
`;
    for (const locale of ["en", "ar"]) {
      await mkdir(join(root, "content", locale), { recursive: true });
      await writeFile(join(root, "content", locale, "figure.mdx"), body);
    }
    const project = await scanProject(root, { mode: "build" });
    await generateRuntime(project);
    const probe = join(project.context.outDir, "verify-figure.mjs");
    await writeFile(
      probe,
      `
delete process.env.VITEST;
process.env.NODE_ENV = 'production';
import { build } from 'astro';
const root = new URL("./", import.meta.url);
await build({ root, logLevel: "silent" });
`,
    );
    await promisify(execFile)(process.execPath, [probe], { timeout: 90000 });
    for (const locale of ["en", "ar"]) {
      const dir = join(project.context.distDir!, locale);
      const html = await readFile(join(dir, "figure", "index.html"), "utf8");
      const markdown = await readFile(join(dir, "figure.md"), "utf8");
      const pending = resolveUIStrings(locale, { defaultLocale: "en" }).content
        .artworkPending;
      const figures =
        html.match(/<figure\b[^>]*data-slot="figure"[\s\S]*?<\/figure>/gu) ??
        [];
      expect(figures).toHaveLength(4);
      const [artwork, placeholder, decorative, rich] = figures;
      expect(artwork).toContain('alt="Stationery mockup"');
      expect(artwork).toContain('loading="lazy"');
      expect(artwork).toContain('aria-label="Stationery"');
      expect(artwork).toContain('class="fixture');
      expect(artwork).not.toMatch(/\s(?:brand|ui)=/);
      expect(artwork).toContain('data-slot="figure-label"');
      expect(artwork).toContain('data-slot="figure-credit"');
      expect(artwork).toMatch(
        /<figcaption\b[\s\S]*<bdi[^>]*>01 \/ A<\/bdi>[\s\S]*<bdi[^>]*>مُعاينة A4 للطباعة<\/bdi>[\s\S]*<bdi[^>]*>Production proof \/ v2<\/bdi>/u,
      );
      expect(placeholder).toContain(pending);
      expect(placeholder!.match(/نسخة الهاتف/gu)).toHaveLength(1);
      expect(decorative).toMatch(/\salt(?:="")?(?=\s|\/?>)/u);
      expect(decorative).not.toContain("<figcaption");
      expect(rich).toContain("<strong>Rich caption</strong>");
      expect(rich).not.toContain("Unused fallback");
      expect(figures.join("")).not.toMatch(/<script|astro-island/);
      expect(markdown).toContain("Stationery mockup");
      expect(markdown).toContain("Production proof / v2");
    }
  } finally {
    await rm(root, { recursive: true, force: true });
  }
}, 90000);
