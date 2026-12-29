import { chromium } from "playwright-core";
import { afterEach, expect, it } from "vitest";
import {
  mkdir,
  mkdtemp,
  readFile,
  readdir,
  rm,
  writeFile,
} from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import fixtureConfig from "../../../apps/sandbox/brandtree.config";
import { scanProject } from "../src/core/project-tree";
import { generateRuntime } from "../src/astro/generate";
import { resolveUIStrings } from "../src/core/i18n-ui";

const roots: string[] = [];
afterEach(async () => {
  await Promise.all(
    roots.splice(0).map((root) => rm(root, { recursive: true, force: true })),
  );
});

it("injects built-in props and preserves explicit custom props in generated dev, check and static builds", async () => {
  const parent = fileURLToPath(new URL("../tmp/", import.meta.url));
  await mkdir(parent, { recursive: true });
  const root = await mkdtemp(join(parent, "mdx-consumer-"));
  roots.push(root);
  await Promise.all(
    ["content/en", "content/ar", "components"].map((path) =>
      mkdir(join(root, path), { recursive: true }),
    ),
  );
  const config = structuredClone(fixtureConfig);
  config.fonts = [];
  config.brand.typography.display = "system-ui";
  config.brand.typography.text = "system-ui";
  config.brand.typography.scale = [
    {
      id: "display-test",
      name: "Display Test",
      role: "Test role",
      font: "display",
      size: "clamp(2rem, 5vw, 4rem)",
      lineHeight: "1.15",
      tracking: "0",
      weight: 600,
      print: { size: "38pt", leading: "44pt", tracking: "0" },
      sample: "Configured English specimen",
    },
    {
      id: "note-test",
      name: "Note Test",
      size: "0.875rem",
      lineHeight: "1.5",
      tracking: "0",
    },
  ];
  config.brand.localeOverrides = {
    ar: {
      meta: { tagline: "هوية عربية" },
      typography: {
        scale: [{ id: "display-test", sample: "مُحَمَّد · API ١٢٣" }],
      },
    },
  };
  config.seo = { og: { enabled: false } };
  await writeFile(
    join(root, "brandtree.config.ts"),
    `export default ${JSON.stringify(config)};`,
  );
  await writeFile(
    join(root, "components/Summary.astro"),
    `---
import type { BrandtreeBaseComponentProps } from "brandtree/components";
interface Props extends BrandtreeBaseComponentProps { heading?: string }
const { brand, ui, dir, heading = "Default summary" } = Astro.props;
---
<p data-summary data-dir={dir} data-tagline={brand.meta.tagline} data-ui={ui.typography.letters}>{heading}</p>
`,
  );
  await writeFile(
    join(root, "components/Unrelated.astro"),
    `---
export const brandtreeProps = ["brand", "ui", "dir"];
const keys = Object.keys(Astro.props).join(",");
---
<p data-unrelated={keys}>Unrelated component</p>
`,
  );
  await writeFile(
    join(root, "components/Badge.ts"),
    `
import { createElement } from "react";
import type { BrandtreeBaseComponentProps } from "brandtree/components";
export default function Badge({ui, dir}: Pick<BrandtreeBaseComponentProps, "ui" | "dir">) {
  return createElement("p", {"data-island": dir}, ui.typography.letters);
}
`,
  );
  await writeFile(
    join(root, "content/_partial.mdx"),
    `---\ntitle: Partial\n---\n<Glyphs />`,
  );
  const content = `---\ntitle: Injection\n---
import Identity from '../../components/Summary.astro';
import Unrelated from '../../components/Unrelated.astro';
import Partial from '../_partial.mdx';
import Badge from '../../components/Badge.ts';
import { ColorScale as Shades } from 'brandtree/components';
import * as Brandtree from 'brandtree/components';

<Block>
<Fragment slot="copy">

## Block heading

</Fragment>
<Fragment slot="content"><Statement>Block content survives Markdown export.</Statement></Fragment>
<Fragment slot="note">Block note survives Markdown export.</Fragment>
</Block>

<LogoClearspace viewBox={[0, 0, 200, 100]} units={{ X: 10 }} />

1. Choose the finished format and divide the surface into four columns and four rows.
   - Portrait
   - Landscape

<ValueGrid items={[{title: "Clarity", body: "Keep it simple."}]} />

<ColorPalette />

<ColorPalette category="primary" />

<Shades only={[props.brand.colors.palette[0].id]} />

<Brandtree.ToneSliders items={[{left: "Formal", right: "Casual", at: 35}]} />

<Callout title="Export note">Keep **nested prose**.</Callout>

<Panel><Identity brand={props.brand} ui={props.ui} dir={props.dir} /><Identity brand={props.brand} ui={props.ui} heading="Our identity" dir="ltr" /><Unrelated /><span data-native="clean" /></Panel>

<Glyphs />

<TypeScale class="with-print" only={["note-test", "display-test"]} sample="Explicit fallback specimen" />
<TypeScale class="without-print" only={["display-test"]} print={false} />

<Partial {...props} />

<Badge ui={props.ui} dir={props.dir} client:load />
`;
  await Promise.all(
    ["en", "ar"].map((locale) =>
      writeFile(join(root, `content/${locale}/guide.mdx`), content),
    ),
  );
  await writeFile(
    join(root, "content/en/fallback.mdx"),
    content.replace("title: Injection", "title: Fallback"),
  );
  await writeFile(
    join(root, "content/en/collision.mdx"),
    `---\ntitle: Collision\n---\nimport ColorPalette from '../../components/Unrelated.astro';\n\n<ColorPalette />`,
  );
  await mkdir(join(root, "content/en/nested"));
  await writeFile(
    join(root, "content/en/nested/plain.md"),
    "---\ntitle: Plain Markdown\nsidebar:\n  hidden: true\n---\n## Details\n\nPlain **content**.\n",
  );
  const project = await scanProject(root, { mode: "build" });
  await generateRuntime(project);
  // One process owns each Astro lifecycle. Captured dev HTML exercises the same
  // generated config and original author import paths as the production build.
  const probe = join(project.context.outDir, "verify.mjs");
  await writeFile(
    probe,
    `
delete process.env.VITEST;
process.env.NODE_ENV = 'development';
import { dev, build, sync } from 'astro';
import { check } from '@astrojs/check';
import { writeFile } from 'node:fs/promises';
const root = new URL('./', import.meta.url);
const server = await dev({ root, logLevel: 'silent', server: { host: '127.0.0.1' } });
try {
  const response = await fetch('http://127.0.0.1:' + server.address.port + '/ar/fallback/');
  if (!response.ok) throw new Error('Dev request failed: ' + response.status + await response.text());
  await writeFile(new URL('./dev.html', root), await response.text());
  const markdown = await fetch('http://127.0.0.1:' + server.address.port + '/ar/fallback.md');
  if (!markdown.ok || !markdown.headers.get('content-type')?.startsWith('text/markdown')) throw new Error('Markdown dev request failed: ' + markdown.status + await markdown.text());
  await writeFile(new URL('./dev.md', root), await markdown.text());
} finally { await server.stop(); }
await sync({root: root.pathname, logLevel: 'silent'});
if (await check({root: root.pathname, tsconfig: new URL('./tsconfig.json', root).pathname, minimumFailingSeverity: 'error'})) throw new Error('Consumer check failed');
process.env.NODE_ENV = 'production';
await build({root, logLevel: 'silent'});
`,
  );
  try {
    await promisify(execFile)(process.execPath, [probe], {
      timeout: 120000,
      maxBuffer: 8 * 1024 * 1024,
    });
  } catch (error) {
    console.log((error as { stdout?: string }).stdout);
    throw error;
  }
  const html = async (route: string) =>
    readFile(join(project.context.distDir!, route, "index.html"), "utf8");
  const markdown = async (route: string) =>
    readFile(join(project.context.distDir!, route + ".md"), "utf8");
  const englishMarkdown = await markdown("en/guide");
  const arabicMarkdown = await markdown("ar/guide");
  const fallbackMarkdown = await markdown("ar/fallback");
  const devMarkdown = await readFile(
    join(project.context.outDir, "dev.md"),
    "utf8",
  );
  for (const output of [
    englishMarkdown,
    arabicMarkdown,
    fallbackMarkdown,
    devMarkdown,
  ]) {
    expect(output).toContain("## Block heading");
    expect(output).toContain("Explicit fallback specimen");
    expect(output).toContain("38pt");
    expect(output.indexOf("Note Test")).toBeLessThan(
      output.indexOf("Display Test"),
    );
    expect(output).toContain("Block content survives Markdown export.");
    expect(output).toContain("Block note survives Markdown export.");
    expect(output).toContain("| ");
    expect(output).toContain("Formal (0) → Casual (100): **35**");
    expect(output).toContain("> **Export note**");
    expect(output).toContain("**nested prose**");
    expect(output).not.toMatch(/astro-island|<script|<style|<ColorPalette/);
  }
  expect(englishMarkdown).toContain("# Injection");
  expect(englishMarkdown).toContain("Configured English specimen");
  expect(arabicMarkdown).toContain("مُحَمَّد · API ١٢٣");
  for (const [route, specimen] of [
    ["en/guide", "Configured English specimen"],
    ["ar/guide", "مُحَمَّد · API ١٢٣"],
  ]) {
    const rendered = await html(route!);
    const [withPrint, withoutPrint] = rendered.split("without-print");
    expect(withPrint).toContain("with-print");
    expect(withPrint).toContain("38pt");
    expect(withPrint).toContain("Test role");
    expect(withPrint).toContain("Explicit fallback specimen");
    expect(withPrint).toContain(specimen);
    expect(withPrint).toMatch(/font-size:\s*clamp\(2rem, 5vw, 4rem\)/);
    expect(withoutPrint).toContain(specimen);
    expect(withoutPrint).not.toContain("38pt");
  }
  expect(arabicMarkdown).toContain(
    resolveUIStrings("ar", { defaultLocale: "en" }).typography.letters,
  );
  expect(await markdown("ar")).toContain("هوية عربية");
  expect(fallbackMarkdown).toContain("# Fallback");
  const plainMarkdown = await markdown("en/nested/plain");
  expect(plainMarkdown).toContain("# Plain Markdown");
  expect(plainMarkdown).toContain("Plain **content**.");
  expect(await markdown("en/collision")).toContain("Unrelated component");
  expect(await markdown("en")).toContain(
    "# " + config.brand.meta.documentTitle,
  );
  expect(await markdown("index")).toContain(
    "# " + config.brand.meta.documentTitle,
  );
  const english = await html("en/guide");
  const arabic = await html("ar/guide");
  await checkProseLists(project.context.distDir!, english, arabic);
  const fallback = await html("ar/fallback");
  const dev = await readFile(join(project.context.outDir, "dev.html"), "utf8");
  for (const [page, locale, dir] of [
    [english, "en", "ltr"],
    [arabic, "ar", "rtl"],
    [fallback, "ar", "ltr"],
    [dev, "ar", "ltr"],
  ]) {
    expect(page).toContain(`data-dir="${dir}"`);
    expect(page).toContain(
      `data-ui="${resolveUIStrings(locale!, { defaultLocale: "en" }).typography.letters}"`,
    );
    expect(page).toContain(`data-island="${dir}"`);
    expect(page).toContain("Default summary");
    expect(page).toContain("Our identity");
    expect(page!.match(/data-unrelated(?:="[^"]*")?/u)?.[0]).toMatch(
      /^data-unrelated(?:="")?$/u,
    );
    expect(page).not.toMatch(/\s(?:brand|ui)="\[object Object\]"/u);
    const palettes = page!.split("data-color-palette");
    expect(palettes).toHaveLength(4);
    const swatchCount = (part: string) =>
      (part.match(/data-copy-color=/g) ?? []).length;
    // Both default-all and category-filtered palettes render without author plumbing.
    expect(swatchCount(palettes[1]!)).toBe(config.brand.colors.swatches.length);
    expect(swatchCount(palettes[2]!)).toBe(
      config.brand.colors.swatches.filter(
        (color) => color.category === "primary",
      ).length,
    );
  }
  expect(arabic).toContain('data-tagline="هوية عربية"');
  expect(fallback).toContain('data-tagline="هوية عربية"');
  expect(english).toContain(`data-tagline="${config.brand.meta.tagline}"`);
  expect(
    (await html("en/collision")).match(/data-unrelated(?:="[^"]*")?/u)?.[0],
  ).toMatch(/^data-unrelated(?:="")?$/u);
  const assets = join(project.context.distDir!, "_astro");
  for (const file of await readdir(assets)) {
    if (file.endsWith(".js")) {
      expect(await readFile(join(assets, file), "utf8")).not.toContain(
        "Unknown Brandtree MDX prop",
      );
    }
  }
}, 120000);

// Use the production CSS so this catches resets that leave the HTML intact.
async function checkProseLists(dist: string, english: string, arabic: string) {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const page = await browser.newPage({
      javaScriptEnabled: false,
      viewport: { width: 320, height: 640 },
    });
    await page.route("**/*", (route) => {
      const path = new URL(route.request().url()).pathname;
      if (path === "/en" || path === "/ar") {
        return route.fulfill({
          contentType: "text/html",
          body: path === "/en" ? english : arabic,
        });
      }
      if (path.endsWith(".css"))
        return route.fulfill({ path: join(dist, path) });
      return route.abort();
    });

    for (const [locale, dir] of [
      ["en", "ltr"],
      ["ar", "rtl"],
    ]) {
      await page.goto(`http://localhost/${locale}`);
      for (const colorScheme of ["light", "dark"] as const) {
        await page.emulateMedia({ colorScheme });
        const visible = await page
          .locator('[data-slot="logo-clearspace-artwork"] img')
          .evaluateAll((images) =>
            images
              .filter((image) => getComputedStyle(image).display !== "none")
              .map((image) => image.getAttribute("data-on")),
          );
        expect(visible).toEqual([colorScheme]);
      }

      const markers = await page
        .locator(
          ".prose > ol > li:first-child, .prose > ol ul > li:first-child",
        )
        .evaluateAll((items) =>
          items.map((item) => {
            const style = getComputedStyle(item);
            return [
              style.direction,
              style.listStyleType,
              style.listStylePosition,
            ];
          }),
        );
      expect(markers).toEqual([
        [dir, "decimal", "outside"],
        [dir, "disc", "outside"],
        [dir, "none", "outside"],
      ]);
    }
  } finally {
    await browser.close();
  }
}
