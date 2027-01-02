import { chromium, type Locator, type Page } from "playwright-core";
import { afterEach, expect, expectTypeOf, it } from "vitest";
import {
  copyFile,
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
import { constructionCaption } from "../src/components/construction-grid";
import type { LogoMisuseProps } from "../src/components/props";
import { scanProject } from "../src/core/project-tree";
import { generateRuntime } from "../src/astro/generate";
import { resolveUIStrings } from "../src/core/i18n-ui";

it("requires exactly one artwork source per logo misuse", () => {
  type Item = LogoMisuseProps["items"][number];
  type Rule = { title: string; note: string };
  expectTypeOf<Rule & { effect: "stretch" }>().toExtend<Item>();
  expectTypeOf<Rule & { src: string }>().toExtend<Item>();
  expectTypeOf<Rule>().not.toExtend<Item>();
  expectTypeOf<
    Rule & { src: string; effect: "stretch" }
  >().not.toExtend<Item>();
});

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
    ["content/en", "content/ar", "components", "public/brand"].map((path) =>
      mkdir(join(root, path), { recursive: true }),
    ),
  );
  await writeFile(
    join(root, "public/incorrect-lockup.svg"),
    '<svg xmlns="http://www.w3.org/2000/svg" width="80" height="40"><rect width="40" height="40"/></svg>',
  );
  const config = structuredClone(fixtureConfig);
  // The SVG is 3:1 regardless of the legacy aspect stored in the fixture.
  const { onLight, onDark } = config.brand.logo.logotype;
  for (const src of [onLight, onDark]) {
    await writeFile(
      join(root, "public", src),
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 100"><rect width="300" height="100"/></svg>',
    );
  }
  const { brandmark } = config.brand.logo;
  for (const src of [brandmark.onLight, brandmark.onDark]) {
    // A small intrinsic size exposes artwork that fails to fill the cover slot.
    await writeFile(
      join(root, "public", src),
      '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 12 12"><rect width="12" height="12"/></svg>',
    );
  }
  // Pin a 4.83:1 pair independently of the sandbox's brand colours.
  const gray = structuredClone(config.brand.colors.palette[0]!);
  gray.id = "contrast-test";
  gray.shades[500] = { space: "hex", value: "#71717a" };
  config.brand.colors.palette.push(gray);
  config.brand.colors.swatches.push(
    { id: "white-test", name: "Test White", color: "white" },
    { id: "black-test", name: "Test Black", color: "black" },
    { id: "gray-test", name: "Test Gray", color: "contrast-test-500" },
  );
  // Exercise root defaults on chapters while leaving the English homepage unstyled.
  await writeFile(
    join(root, "theme.css"),
    `:root:has([data-cover="chapter"]) {
      --cover-background: var(--color-neutral-100);
      --cover-foreground: black;
    }
    :lang(ar)[data-slot="page-shell"][data-cover="index"] {
      --cover-background: white;
      --cover-foreground: black;
      --cover-surface: light;
    }
    :root[data-theme="dark"] :lang(ar)[data-slot="page-shell"][data-cover="index"] {
      --cover-background: black;
      --cover-foreground: white;
      --cover-surface: dark;
    }
    [data-slot="page-shell"][data-route="/en/dark"] {
      --cover-background: white;
      --cover-foreground: black;
    }
    [data-slot="index-cover-mark"] { width: 56px; }
    [data-slot="index-cover-title"] { max-width: 12ch; }
    [data-slot="cover-downloads"] [data-slot="downloads-link"] { align-items: center; }`,
  );
  config.fonts = [];
  config.brand.theme.light.accent = "black";
  config.brand.theme.light.accentForeground = "white";
  config.brand.theme.dark.accent = "white";
  config.brand.theme.dark.accentForeground = "black";
  config.brand.logo.logotype.minSize = { screen: "96 px", print: "20 mm" };
  config.brand.logo.brandmark.minSize = { screen: "24 px", print: "8 mm" };
  config.brand.typography.display = "system-ui";
  config.brand.typography.text = "system-ui";
  config.brand.localeOverrides = { ar: { meta: { tagline: "هوية عربية" } } };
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
  await copyFile(
    new URL(
      "../../../apps/sandbox/assets/photography/field.jpg",
      import.meta.url,
    ),
    join(root, "field.jpg"),
  );
  const content = `---\ntitle: Injection\n---
import field from '../../field.jpg';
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

<TypeSpecimen id="custom-weight" font="text" weight={475} />

<FontWeights id="display-weights" sample="Display phrase" />

<FontWeights id="text-weights" font="text" sample="Text phrase" />

<Photo src={field} alt="Field at dawn" caption="Use soft light" ratio="1 / 1" focalPoint={[25, 75]} />

<Photo src={field} alt="" fit="contain" ratio="1 / 1" treatment="mono" />

<PhotoGrid treatment="duotone" class="fixture-photos" style={{ maxWidth: "100%" }} images={[{ src: field, span: 2 }, field, { src: field, caption: "Legacy caption" }, { src: field, alt: "", caption: "Decorative crop with a long art direction note that wraps across multiple lines" }]} />

<Grid cols={2} minItemWidth="15rem" gap="var(--space-l)" id="fixture-grid" aria-label="Grid fixture" class="fixture-grid">
<Figure caption="First specimen in Grid" />
<section data-grid-wide="">
<SpecList items={[{term: "Grid export", value: "sRGB"}]} />
</section>
<Statement>Last specimen in Grid</Statement>
</Grid>

<Grid id="mixed" cols={4} minItemWidth="100px" gap="12px" style={{ gap: "20px" }}>
<Figure data-grid-span="3" caption="Lead" />
<div>Detail</div>
<div data-grid-span="2">Pair</div>
<div data-grid-span="999">Oversized</div>
<div data-grid-span="1" data-grid-wide="">Full</div>
</Grid>

<Grid id="nested" cols={2} colsSm={1} gap="24px">
<Grid data-grid-span="3" cols={5} minItemWidth="64px" style="gap: 8px">
<div data-grid-span="9">Nested</div>
</Grid>
</Grid>

<Grid id="relative" cols={4} minItemWidth="10em" gap="1em" style="font-size: 16px; width: 200px">
<div data-grid-span="8" style="font-size: 6px">Relative</div>
</Grid>

<Grid id="legacy" cols={4} colsSm={2}>
<div>First</div>
<div>Second</div>
</Grid>

<Grid id="sparse" cols={4} minItemWidth="100px" gap="20px">
<div>Only</div>
</Grid>

<ConstructionGrid id="guided" mark="logotype" cols={9} guides={{ centerlines: true, markers: true }} caption="Keep the original proportions." />

<ConstructionGrid id="minimal" cols={8} rows={8} inset={0} guides={{ dimensions: false }} caption={false} />

<LogoClearspace viewBox={[0, 0, 200, 100]} units={{ X: 10 }} />

1. Choose the finished format and divide the surface into four columns and four rows.
   - Portrait
   - Landscape

<ValueGrid items={[{title: "Clarity", body: "Keep it simple."}]} />

<ColorPalette />

<ColorPalette category="primary" />

<ContrastMatrix id="standard-contrast" only={["gray-test", "white-test"]} />

<ContrastMatrix id="strict-contrast" only={["gray-test", "black-test", "white-test"]} threshold={8} />

<ContrastMatrix id="empty-contrast" only={["missing"]} />

<Shades families={[
  props.brand.colors.palette[0].id,
  { name: "Ocean", shades: { 25: "oklch(65% 0.12 230)" } },
]} />

<LogoSizeReference class="paired-scaling" />

<LogoProportionTester class="proportion-fixture" minSizes={{brandmark: {screen: "32 px"}}} />

<LogoSizeReference items={[{mark: "brandmark", label: "Compact", width: "48px"}, {mark: "logotype", specs: [{label: "Placement", value: "Header"}]}]} />

<Brandtree.ToneSliders items={[{left: "Formal", right: "Casual", at: 35}]} />

<LogoMisuse
  id="default-misuse"
  items={[
    {effect: "stretch", title: "Keep original proportions", note: "Do not stretch the logo."},
  ]}
/>

<LogoMisuse
  id="numbered-misuse"
  numbered
  items={[
    {effect: "shadow", title: "Keep edges clean", note: "Do not add a drop shadow."},
    {src: "/incorrect-lockup.svg", title: "Keep the lockup intact", note: "Do not rearrange the symbol."},
  ]}
/>

<Callout title="Export note">Keep **nested prose**.</Callout>

<div style={{ "--radius": "16px" }}>
  <Panel id="flush-panel" ratio="4 / 3" style={{ padding: 0 }}><div style={{ width: "100%", height: "100%", background: "red" }} /></Panel>
  <Panel id="square-panel" style={{ borderRadius: 0 }} />
</div>

<Panel><Identity brand={props.brand} ui={props.ui} dir={props.dir} /><Identity brand={props.brand} ui={props.ui} heading="Our identity" dir="ltr" /><Unrelated /><span data-native="clean" /></Panel>

<Glyphs />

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
    `---\ntitle: Collision\ncover:\n  foreground: neutral-950\n---\nimport ColorPalette from '../../components/Unrelated.astro';\n\n<ColorPalette />`,
  );
  await mkdir(join(root, "content/en/nested"));
  await writeFile(
    join(root, "content/en/nested/plain.md"),
    "---\ntitle: Plain Markdown\nsidebar:\n  hidden: true\n---\n## Details\n\nPlain **content**.\n",
  );
  await writeFile(
    join(root, "content/en/light.mdx"),
    "---\ntitle: Light\ncover:\n  background: white\n  foreground: neutral-950\n---\n## First\n\n## Second\n",
  );
  await writeFile(
    join(root, "content/en/dark.mdx"),
    "---\ntitle: Dark\ncover:\n  background: neutral-950\n---\n",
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
    expect(output).toContain("![Field at dawn]");
    expect(output.match(/Use soft light/g)).toHaveLength(1);
    checkConstructionMarkdown(output);
    expect(output).toContain("## Block heading");
    expect(output).toContain("Block content survives Markdown export.");
    expect(output).toContain("Block note survives Markdown export.");
    expect(output).toContain("| ");
    expect(output).toMatch(/Compact[^\n]+48px/);
    expect(output).toContain("24 px");
    expect(output).toContain("8 mm");
    expect(output).toContain("Placement Header");
    expect(output, "Markdown columns follow swatch order").toMatch(
      /\|\s*Test White\s*\|\s*Test Black\s*\|\s*Test Gray\s*\|/,
    );
    // The export keeps the grade even when the author's minimum changes.
    expect(output).toContain("4.83:1 · AA · ≥ 4.5:1");
    expect(output).toContain("4.83:1 · AA · < 8:1");
    expect(output).toContain("21.00:1 · AAA · ≥ 8:1");
    expect(output).toContain("Formal (0) → Casual (100): **35**");
    checkMisuseMarkdown(output);
    expect(output).toContain("> **Export note**");
    expect(output).toContain("**nested prose**");
    expect(output).toMatch(
      /First specimen in Grid[\s\S]*Grid export[\s\S]*Last specimen in Grid/,
    );
    expect(output).not.toMatch(/astro-island|<script|<style|<ColorPalette/);
  }
  // A custom stop outside the brand palette must survive Markdown export.
  expect(englishMarkdown).toMatch(/\|\s*25\s*\|\s*oklch\(65% 0\.12 230\)\s*\|/);
  expect(englishMarkdown).toContain("# Injection");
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
  checkCoverSlots(await html("en"));
  await checkRenderedLayouts(project.context.distDir!, english, arabic);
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
    expect(page).toContain('data-grid-layout="intrinsic"');
    expect(page).toContain('id="fixture-grid"');
    expect(page).toContain('aria-label="Grid fixture"');
    expect(page).toMatch(
      /First specimen in Grid[\s\S]*data-grid-wide[\s\S]*Grid export[\s\S]*Last specimen in Grid/,
    );
    expect(page!.match(/data-unrelated(?:="[^"]*")?/u)?.[0]).toMatch(
      /^data-unrelated(?:="")?$/u,
    );
    expect(page).not.toMatch(/\s(?:brand|ui)="\[object Object\]"/u);
    const palettes = page!
      .split(/<div\b[^>]*data-slot="color-palette"[^>]*>/u)
      .slice(1);
    expect(palettes).toHaveLength(2);
    const swatchCount = (part: string) =>
      (part.match(/<article\b[^>]*data-slot="color-swatch"/g) ?? []).length;
    // Both default-all and category-filtered palettes render without author plumbing.
    expect(swatchCount(palettes[0]!)).toBe(config.brand.colors.swatches.length);
    expect(swatchCount(palettes[1]!)).toBe(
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
async function checkRenderedLayouts(
  dist: string,
  english: string,
  arabic: string,
) {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const page = await browser.newPage({
      javaScriptEnabled: false,
      viewport: { width: 320, height: 640 },
    });
    const interactive = await browser.newPage({
      viewport: { width: 375, height: 800 },
    });
    for (const target of [page, interactive])
      await target.route("**/*", (route) => {
        const path = new URL(route.request().url()).pathname;
        if (path === "/en" || path === "/ar") {
          return route.fulfill({
            contentType: "text/html",
            body: (path === "/en" ? english : arabic).replace(
              "</head>",
              '<style>[data-slot="construction-grid"] [data-slot="figure-caption"] { font-size: 17px; }</style></head>',
            ),
          });
        }
        if (
          path.endsWith(".webp") ||
          path.endsWith(".css") ||
          path.endsWith(".js") ||
          path === "/incorrect-lockup.svg" ||
          path === fixtureConfig.brand.logo.logotype.onLight ||
          path === fixtureConfig.brand.logo.logotype.onDark ||
          path === fixtureConfig.brand.logo.brandmark.onLight ||
          path === fixtureConfig.brand.logo.brandmark.onDark
        )
          return route.fulfill({ path: join(dist, path) });
        return route.abort();
      });

    await checkIndexCover(page, dist);
    await checkCoverToggle(page, dist);

    for (const [locale, dir] of [
      ["en", "ltr"],
      ["ar", "rtl"],
    ] as const) {
      await page.setViewportSize({ width: 320, height: 640 });
      await page.goto(`http://localhost/${locale}`);
      await interactive.goto(`http://localhost/${locale}`);
      await checkLogoProportionTester(interactive, dir);
      if (dir === "ltr") {
        await checkIndependentFontWeights(interactive);
        // The configured minimums must remain readable without JavaScript.
        const reference = page.locator(
          '.paired-scaling [data-mark="brandmark"]',
        );
        expect(await reference.innerText()).toContain("24 px");
        expect(await reference.innerText()).toContain("8 mm");
        expect(await page.locator(".proportion-fixture").isVisible()).toBe(
          false,
        );
      }
      await checkPanelCorners(page);
      await checkThemedLogotypes(page);
      await checkConstructionGrid(page);
      await checkLogoMisuse(page);
      await checkContrastMatrix(page, locale);
      const custom = page.locator("#custom-weight");
      expect(
        await custom.locator('[data-slot="type-specimen-weight-name"]').count(),
      ).toBe(0);
      expect(
        await custom
          .locator('[data-slot="type-specimen-weight-value"]')
          .innerText(),
      ).toBe("475");
      const photo = page.locator('figure[data-slot="photo"]').first();
      const image = photo.locator(':scope > img[data-slot="photo-image"]');
      expect(
        await image.evaluate((img) => img.clientWidth === img.clientHeight),
      ).toBe(true);
      expect(await image.getAttribute("alt")).toBe("Field at dawn");
      expect(await image.getAttribute("srcset")).toContain("400w");
      expect(
        await image.evaluate((img) => getComputedStyle(img).objectPosition),
      ).toBe("25% 75%");
      expect(await photo.locator("figcaption").textContent()).toBe(
        "Use soft light",
      );
      // PhotoGrid forwards the requested span. Grid owns responsive wrapping.
      const photos = page.locator('[data-slot="photo-grid"]');
      expect(await photos.getAttribute("class")).toContain("fixture-photos");
      expect(await photos.evaluate((el) => el.style.maxWidth)).toBe("100%");
      const leadPhoto = photos.locator('[data-slot="photo-grid-item"]').first();
      expect(await leadPhoto.getAttribute("data-grid-span")).toBe("2");

      const gridImages = page.locator(
        '[data-slot="photo-grid"] > figure[data-slot="photo-grid-item"] > img[data-slot="photo-grid-image"]',
      );
      expect(
        await gridImages.evaluateAll((images) =>
          images.map((img) => img.getAttribute("alt")),
        ),
      ).toEqual(["", "", "Legacy caption", ""]);

      await checkPhotoFrames(page);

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
      await checkGrid(page, dir === "rtl");
    }
  } finally {
    await browser.close();
  }
}

async function checkIndependentFontWeights(page: Page) {
  const display = page.locator("#display-weights");
  const input = display.getByRole("textbox");
  const samples = '[data-slot="font-weights-sample"]';
  const expected = (text: string) =>
    fixtureConfig.brand.typography.weights.map(() => text);

  await input.fill("Custom phrase");
  expect(await display.locator(samples).allTextContents()).toEqual(
    expected("Custom phrase"),
  );
  expect(
    await page.locator("#text-weights").locator(samples).allTextContents(),
  ).toEqual(expected("Text phrase"));

  await input.clear();
  expect(await display.locator(samples).allTextContents()).toEqual(
    expected("Display phrase"),
  );
}

async function checkPhotoFrames(page: Page) {
  const figures = page.locator(
    'figure[data-slot="photo"], figure[data-slot="photo-grid-item"]',
  );
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme });
    for (const width of [320, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      const frames = await figures.evaluateAll((items) =>
        items.map((figure) => {
          const image = figure.querySelector("img")!;
          const caption = figure.querySelector("figcaption");
          const style = getComputedStyle(image);
          return {
            outline: getComputedStyle(figure).outlineStyle,
            background: getComputedStyle(figure).backgroundColor,
            imageOutline: style.outlineStyle,
            radius: style.borderBottomLeftRadius,
            fit: style.objectFit,
            filter: style.filter,
            blend: style.mixBlendMode,
            caption: caption && {
              background: getComputedStyle(caption).backgroundColor,
              divider: getComputedStyle(caption).borderTopWidth,
              gap:
                caption.getBoundingClientRect().top -
                image.getBoundingClientRect().bottom,
              multiline:
                caption.clientHeight >
                parseFloat(getComputedStyle(caption).lineHeight) * 1.5,
            },
          };
        }),
      );
      for (const frame of frames) {
        expect(frame.outline).toBe("none");
        expect(frame.background).toBe("rgba(0, 0, 0, 0)");
        expect(frame.imageOutline).toBe("solid");
        expect(frame.radius).not.toBe("0px");
        if (frame.caption) {
          expect(frame.caption.background).toBe("rgba(0, 0, 0, 0)");
          expect(frame.caption.divider).toBe("0px");
          expect(frame.caption.gap).toBeGreaterThan(0);
        }
      }
      expect(frames[1].fit).toBe("contain");
      expect(frames[1].filter).toContain("grayscale");
      expect(frames[2].blend).toBe("luminosity");
      if (width === 320) expect(frames.at(-1)?.caption?.multiline).toBe(true);
    }
  }
  await page.setViewportSize({ width: 320, height: 640 });
}

function checkConstructionMarkdown(output: string) {
  // The resolved SVG, inset and author caption must survive locale fallback.
  expect(output).toContain("11 × 5");
  expect(output).toContain("Keep the original proportions.");
  // Hiding visual measurements must not discard them from the export.
  expect(output).toContain("8 × 8");
  expect(output).not.toContain(constructionCaption);
}

async function checkPanelCorners(page: Page) {
  const panel = page.locator("#flush-panel");
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme });
    await panel.scrollIntoViewIfNeeded();
    expect(
      await panel.evaluate((el) => {
        const { x, y } = el.getBoundingClientRect();
        const style = getComputedStyle(el);
        return {
          radius: style.borderTopLeftRadius,
          outline: style.outlineStyle,
          cornerClipped: !el.contains(document.elementFromPoint(x + 1, y + 1)),
        };
      }),
    ).toEqual({ radius: "16px", outline: "solid", cornerClipped: true });
    expect(
      await page
        .locator("#square-panel")
        .evaluate((el) => getComputedStyle(el).borderTopLeftRadius),
    ).toBe("0px");
  }
  expect(
    await panel.evaluate((el) => {
      el.style.setProperty("--radius", "0px");
      return getComputedStyle(el).borderTopLeftRadius;
    }),
  ).toBe("0px");
}

async function checkThemedLogotypes(page: Page) {
  const { onLight, onDark } = fixtureConfig.brand.logo.logotype;
  const diagrams = [
    page.locator("#guided"),
    page.locator('[data-slot="logo-clearspace"]'),
  ];
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme });
    for (const diagram of diagrams) {
      // Hidden theme variants and decorative outlines must stay out of the accessibility tree.
      const logo = diagram.getByRole("img");
      expect(await logo.getAttribute("src")).toBe(
        colorScheme === "light" ? onLight : onDark,
      );
      await logo.evaluate((image: HTMLImageElement) => image.decode());
    }
  }
}

async function bounds(locator: Locator) {
  return locator.evaluate((el) => {
    const { top, right, bottom, left, width } = el.getBoundingClientRect();
    return { top, right, bottom, left, width };
  });
}

async function checkConstructionGrid(page: Page) {
  const guided = page.locator("#guided");
  const minimal = page.locator("#minimal");
  const centerlines = '[data-slot="construction-grid-centerlines"]';
  expect(await guided.locator(centerlines).isVisible()).toBe(true);
  expect(await minimal.locator(centerlines).isVisible()).toBe(false);
  expect(
    await minimal
      .locator('[data-slot="construction-grid-marker"]:visible')
      .count(),
  ).toBe(0);
  expect(await minimal.innerText()).not.toContain(constructionCaption);
  expect(await minimal.ariaSnapshot()).toContain("8 × 8");

  const dimensions = guided.locator(
    '[data-slot="construction-grid-dimensions"]',
  );
  expect(await dimensions.innerText()).toBe("11 × 5");
  // Keep width first even in an Arabic guide.
  expect(
    await dimensions.evaluate((el) => getComputedStyle(el).direction),
  ).toBe("ltr");
  // A Figure caption override must reach the author's text.
  const copy = guided.getByText("Keep the original proportions.", {
    exact: true,
  });
  expect(await copy.evaluate((el) => getComputedStyle(el).fontSize)).toBe(
    "17px",
  );

  const field = await bounds(
    guided.locator('[data-slot="construction-grid-stage"]'),
  );
  const measurement = await bounds(dimensions);
  expect(
    measurement.left,
    "measurement excludes the marker gutter",
  ).toBeCloseTo(field.left, 0);
  expect(measurement.right, "measurement reaches the far edge").toBeCloseTo(
    field.right,
    0,
  );

  // A percentage inset would leave unequal margins on this rectangular grid.
  const artwork = await bounds(guided.getByRole("img"));
  for (const side of ["left", "right", "top", "bottom"] as const) {
    expect(
      Math.abs(artwork[side] - field[side]),
      `one cell of inset on the ${side}`,
    ).toBeCloseTo(field.width / 11, 0);
  }

  // Read the axes by position so reversing the artwork in RTL is detectable.
  const markers = await guided
    .locator('[data-slot="construction-grid-marker"]:visible')
    .evaluateAll((nodes) =>
      nodes.map((node) => {
        const { left, top, width, height } = node.getBoundingClientRect();
        return {
          label: (node as HTMLElement).innerText,
          x: left + width / 2,
          y: top + height / 2,
        };
      }),
    );
  const columns = markers
    .filter((m) => m.y < field.top)
    .sort((a, b) => a.x - b.x);
  const rows = markers
    .filter((m) => m.x < field.left)
    .sort((a, b) => a.y - b.y);
  expect(
    columns.map((m) => m.label).join(" "),
    "interior columns from left to right",
  ).toBe("1 2 3 4 5 6 7 8 9 10");
  expect(
    rows.map((m) => m.label).join(" "),
    "interior rows from top to bottom",
  ).toBe("1 2 3 4");
  expect(columns[0]?.x, "first column line").toBeCloseTo(artwork.left, 0);
  expect(rows[0]?.y, "first row line").toBeCloseTo(artwork.top, 0);
}

async function checkContrastMatrix(page: Page, locale: string) {
  const { color } = resolveUIStrings(locale, { defaultLocale: "en" });
  const standard = page.locator("#standard-contrast");
  const strict = page.locator("#strict-contrast");
  const table = standard.getByRole("table", { name: color.matrixCaption });
  const empty = page.locator("#empty-contrast");
  expect(await empty.getByText(color.matrixEmpty).isVisible()).toBe(true);
  expect(await empty.getByRole("table").count()).toBe(0);

  // Filtering keeps configuration order on both axes, even with reversed IDs.
  const names = ["Test White", "Test Gray"];
  expect(await table.getByRole("columnheader").allInnerTexts()).toEqual(
    names.map((name) => color.matrixSurface.replace("{color}", name)),
  );
  expect(await table.getByRole("rowheader").allInnerTexts()).toEqual(
    names.map((name) => color.matrixText.replace("{color}", name)),
  );

  // Gray on white passes the default minimum but fails the stricter one.
  for (const [matrix, result, label] of [
    [standard, "meets", color.matrixMeets],
    [strict, "below", color.matrixBelow],
  ] as const) {
    const row = matrix
      .getByRole("row")
      .filter({ has: page.getByRole("rowheader", { name: /Test Gray/ }) });
    const pair = row.getByRole("cell", { name: `4.83:1 ${label}` });
    expect(await pair.locator(`[data-result="${result}"]`).isVisible()).toBe(
      true,
    );
    const legend = matrix.locator('[data-slot="contrast-matrix-legend"]');
    expect(await legend.locator(`[data-result="${result}"]`).isVisible()).toBe(
      true,
    );
  }

  const same = table.getByRole("cell", { name: color.sameColorNoContrast });
  expect(
    await same.count(),
    "Both diagonal cells explain the lack of contrast",
  ).toBe(2);

  // Check the colours readers see, including same-colour backgrounds.
  const samples = table.locator('[data-slot="contrast-matrix-sample"]');
  const paints = await samples.evaluateAll((nodes) =>
    nodes.map((node) => {
      const { color, backgroundColor } = getComputedStyle(node);
      return [color, backgroundColor];
    }),
  );
  const white = "rgb(255, 255, 255)";
  const gray = "rgb(113, 113, 122)";
  expect(
    paints,
    "Rows set the text colour and columns set the background",
  ).toEqual([
    [expect.any(String), white],
    [white, gray],
    [gray, white],
    [expect.any(String), gray],
  ]);
}

function checkMisuseMarkdown(output: string) {
  expect(output).toMatch(
    /^[-*+] \*\*Keep original proportions\*\*: Do not stretch the logo\.$/m,
  );
  expect(output).toContain(
    "1. **Keep edges clean**: Do not add a drop shadow.",
  );
  expect(output).toContain(
    "2. **Keep the lockup intact**: Do not rearrange the symbol.",
  );
  expect(output).not.toContain("incorrect-lockup.svg");
}

async function checkLogoProportionTester(page: Page, dir: string) {
  const tester = page.locator(".proportion-fixture");
  const surface = tester.locator(
    '[data-field="available"] [data-slot="logo-proportion-tester-number"]',
  );
  const artwork = tester.locator(
    '[data-field="artwork"] [data-slot="logo-proportion-tester-width"] input',
  );
  const slider = tester.getByRole("slider");
  await slider.waitFor();
  await surface.fill("240");

  // Drag from open track towards the MDX override. The configured 24 px
  // minimum and the 20% preset (48 px) must not mask a lost override.
  const range = tester.locator('[data-slot="logo-proportion-tester-range"]');
  await range.scrollIntoViewIfNeeded();
  const track = (await range.boundingBox())!;
  const x = (fraction: number) =>
    track.x + track.width * (dir === "rtl" ? 1 - fraction : fraction);
  const y = track.y + track.height / 2;
  await page.mouse.move(x(0.5), y);
  await page.mouse.down();
  await page.mouse.move(x(0.14), y, { steps: 5 });
  await page.mouse.up();
  expect(await artwork.inputValue()).toBe("32");

  if (dir === "ltr") {
    const sample = tester.locator(
      '[data-slot="logo-proportion-tester-sample"]:visible',
    );
    expect(await sample.getAttribute("data-mark")).toBe("brandmark");
    // A keyboard step must escape the snap point.
    await slider.press("ArrowUp");
    expect(await artwork.inputValue()).toBe("33");
    await tester
      .locator('[data-slot="logo-proportion-tester-percentage"] input')
      .fill("40");
    expect(await sample.getAttribute("data-mark")).toBe("logotype");
    const area = await tester
      .locator('[data-slot="logo-proportion-tester-measure"]')
      .boundingBox();
    expect((await sample.boundingBox())!.width / area!.width).toBeCloseTo(
      0.4,
      3,
    );
  }

  // The arrow that advances to Print reverses in RTL.
  const printTab = tester.locator('[data-unit="mm"]');
  await tester
    .locator('[data-unit="px"]')
    .press(dir === "rtl" ? "ArrowLeft" : "ArrowRight");
  expect(await printTab.getAttribute("aria-selected")).toBe("true");
  if (dir === "rtl") return;

  await slider.press("ArrowDown");
  expect(await artwork.inputValue()).toBe("41.9");
  await printTab.press("Home");
  expect(await surface.inputValue()).toBe("240");
  expect(await artwork.inputValue()).toBe("96");
  await page.emulateMedia({ media: "print" });
  expect(await tester.isVisible()).toBe(false);
  await page.emulateMedia({ media: "screen" });
}

async function checkLogoMisuse(page: Page) {
  const number = '[data-slot="logo-misuse-index"]:visible';
  const unnumbered = page.locator("#default-misuse");
  expect(
    await unnumbered.getByText("Do not stretch the logo.").isVisible(),
  ).toBe(true);
  expect(await unnumbered.locator(number).allTextContents()).toEqual([]);
  const numbered = page.locator("#numbered-misuse");
  expect(await numbered.locator(number).allTextContents()).toEqual([
    "01",
    "02",
  ]);

  const custom = numbered
    .locator('[data-slot="logo-misuse-item"]')
    .filter({ hasText: "Keep the lockup intact" });
  const image = custom.locator('img[src="/incorrect-lockup.svg"]');
  expect(await image.isVisible()).toBe(true);
  await image.evaluate((img: HTMLImageElement) => img.decode());
}

function triggerColors(trigger: Locator) {
  return trigger.evaluate((el) => {
    const style = getComputedStyle(el);
    return [style.color, style.borderTopColor, style.backgroundColor];
  });
}

function checkCoverSlots(html: string) {
  for (const slot of [
    "cover-page",
    "index-cover",
    "index-cover-mark",
    "index-cover-title",
    "index-cover-footer",
    "index-cover-brand",
    "index-cover-name",
    "index-cover-document",
    "index-cover-year",
    "cover-contents",
    "cover-contents-title",
    "cover-resources",
    "cover-downloads",
    "cover-downloads-title",
    "cover-contact",
    "cover-contact-title",
    "cover-contact-body",
    "cover-contact-lead",
    "cover-contact-list",
  ]) {
    expect(html, slot).toContain(`data-slot="${slot}"`);
  }
}

async function checkIndexCover(page: Page, dist: string) {
  const originalViewport = page.viewportSize()!;
  for (const locale of ["en", "ar"]) {
    await page.setViewportSize(
      locale === "en" ? originalViewport : { width: 1280, height: 800 },
    );
    const url = "http://localhost/index-cover/" + locale;
    await page.route(url, (route) =>
      route.fulfill({
        path: join(dist, locale, "index.html"),
      }),
    );
    await page.goto(url);
    const cover = page.locator('[data-slot="index-cover"]');
    expect(
      await page
        .locator(
          '[data-slot="content-tree"][data-depth="0"] [data-slot="content-tree-title"]',
        )
        .count(),
    ).toBeGreaterThan(0);
    const download = page
      .locator('[data-slot="downloads"] [data-slot="downloads-link"]')
      .first();
    expect(
      await download.evaluate((el) => getComputedStyle(el).alignItems),
    ).toBe("center");
    const title = cover.locator('[data-slot="index-cover-title"]');
    expect(
      await title.evaluate((el) => {
        const actual = getComputedStyle(el).maxWidth;
        // Resolve ch in the title's font because computed styles use pixels.
        const probe = document.createElement("span");
        probe.style.maxWidth = "12ch";
        el.append(probe);
        const expected = getComputedStyle(probe).maxWidth;
        probe.remove();
        return actual === expected;
      }),
    ).toBe(true);
    const { onLight, onDark } = fixtureConfig.brand.logo.brandmark;
    const trigger = page.locator('[data-slot="sidebar-trigger"]');
    await trigger.evaluate((el) => {
      el.style.transition = "none";
    });
    for (const colorScheme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme });
      // Force the opposite artwork on the styled homepage in both themes.
      const explicit = colorScheme === "dark" ? "light" : "dark";
      for (const theme of locale === "en" ? ["system", explicit] : [explicit]) {
        await page
          .locator("html")
          .evaluate((el, value) => (el.dataset.theme = value), theme);
        const lightSurface =
          locale === "ar"
            ? theme === "light"
            : (theme === "system" ? colorScheme : theme) === "dark";
        const background = lightSurface ? "rgb(255, 255, 255)" : "rgb(0, 0, 0)";
        expect(
          await cover.evaluate((el) => getComputedStyle(el).backgroundColor),
        ).toBe(background);
        const ink = lightSurface ? "rgb(0, 0, 0)" : "rgb(255, 255, 255)";
        expect(
          await cover
            .locator(
              '[data-slot="index-cover-title"], [data-slot="index-cover-footer"]',
            )
            .evaluateAll((nodes) =>
              nodes.map((el) => getComputedStyle(el).color),
            ),
        ).toEqual([ink, ink]);
        const mark = cover.locator("img:visible");
        expect(await mark.getAttribute("src")).toBe(
          lightSurface ? onLight : onDark,
        );
        expect(await mark.evaluate((image) => image.clientWidth)).toBe(56);
        await page.mouse.move(0, 0);
        expect(await triggerColors(trigger)).toEqual([
          ink,
          ink,
          "rgba(0, 0, 0, 0)",
        ]);
        await trigger.hover();
        expect(await triggerColors(trigger)).toEqual([background, ink, ink]);
      }
    }
  }
  await page.setViewportSize(originalViewport);
}

async function checkCoverToggle(page: Page, dist: string) {
  const trigger = page.locator('[data-slot="sidebar-trigger"]');
  // The homepage covers theme switching. Check each chapter override once.
  await page.emulateMedia({ colorScheme: "dark" });
  for (const slug of ["dark", "nested/plain", "light", "collision"]) {
    const html = await readFile(join(dist, "en", slug, "index.html"), "utf8");
    expect(html).not.toContain('data-slot="index-cover-title"');
    const url = "http://localhost/cover";
    await page.route(
      url,
      (route) =>
        route.fulfill({
          contentType: "text/html",
          body: html,
        }),
      { times: 1 },
    );
    await page.mouse.move(0, 0);
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(url);
    await trigger.evaluate((el) => {
      el.style.transition = "none";
    });
    const [ink, background] = await page
      .locator('[data-slot="chapter-cover"]')
      .evaluate((el) => {
        const style = getComputedStyle(el);
        return [style.color, style.backgroundColor] as const;
      });
    if (slug === "light") {
      expect([background, ink]).toEqual([
        "rgb(255, 255, 255)",
        "rgb(9, 9, 11)",
      ]);
    } else if (slug === "dark") {
      // An authored background and automatic foreground beat route CSS.
      expect([background, ink]).toEqual([
        "rgb(9, 9, 11)",
        "rgb(255, 255, 255)",
      ]);
    } else {
      expect([background, ink]).toEqual([
        "rgb(244, 244, 245)",
        slug === "collision" ? "rgb(9, 9, 11)" : "rgb(0, 0, 0)",
      ]);
    }
    expect(await triggerColors(trigger)).toEqual([
      ink,
      ink,
      "rgba(0, 0, 0, 0)",
    ]);
    await page.keyboard.press("Tab");
    await trigger.focus();
    expect(
      await trigger.evaluate((el) => getComputedStyle(el).boxShadow),
    ).toContain(ink);
    await trigger.hover();
    expect(await triggerColors(trigger)).toEqual([background, ink, ink]);

    await page.mouse.move(0, 0);
    await page.setViewportSize({ width: 375, height: 800 });
    if (slug === "light") {
      const bar = await page.locator("[data-toc-mobile] nav").evaluate((el) => {
        const style = getComputedStyle(el);
        return [style.color, style.borderBottomColor];
      });
      expect((await triggerColors(trigger)).slice(0, 2)).toEqual(bar);
    } else {
      expect((await triggerColors(trigger)).slice(0, 2)).toEqual([ink, ink]);
    }
  }
}

// Exercise the built CSS without hydration. Hold the viewport steady while
// resizing the container so a viewport-only implementation cannot pass.
async function checkGrid(page: Page, rtl: boolean) {
  const tracks = (selector: string) =>
    page
      .locator(selector)
      .evaluate(
        (grid) => getComputedStyle(grid).gridTemplateColumns.split(" ").length,
      );
  expect(await tracks("#relative")).toBe(1);
  expect(await tracks("#legacy")).toBe(2);
  expect(await tracks("#nested")).toBe(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  );

  await page.setViewportSize({ width: 1440, height: 900 });
  expect(await tracks("#legacy")).toBe(4);
  expect(await tracks("#nested")).toBe(2);
  const nested = page.locator("#nested > div");
  expect(await nested.evaluate((el) => getComputedStyle(el).gridColumn)).toBe(
    "span 2",
  );
  expect(await nested.evaluate((el) => getComputedStyle(el).gap)).toBe("8px");
  expect(
    await nested
      .locator("div")
      .evaluate((el) => getComputedStyle(el).gridColumn),
  ).toBe("span 5");

  const sparse = page.locator("#sparse");
  expect(
    await sparse.evaluate(
      (el) => el.firstElementChild!.clientWidth === el.clientWidth,
    ),
  ).toBe(true);

  const grid = page.locator("#mixed");
  for (const [width, columns, leadSpan] of [
    [460, 4, 3],
    [459, 3, 3],
    [340, 3, 3],
    [220, 2, 2],
    [80, 1, 1],
  ] as const) {
    const layout = await grid.evaluate((el, size) => {
      el.style.width = size + "px";
      const children = Array.from(el.children);
      const rects = children.map((child) => child.getBoundingClientRect());
      return {
        columns: getComputedStyle(el).gridTemplateColumns.split(" ").length,
        spans: children.map((child) => getComputedStyle(child).gridColumn),
        widths: rects.map((rect) => rect.width),
        positions: rects.map(({ x, y }) => ({ x, y })),
        overflow: el.scrollWidth > el.clientWidth,
      };
    }, width);
    expect(layout.columns).toBe(columns);
    expect(layout.overflow).toBe(false);
    expect(layout.spans).toEqual([
      `span ${leadSpan}`,
      "auto",
      `span ${Math.min(2, columns)}`,
      `span ${columns}`,
      "1 / -1",
    ]);
    expect(layout.widths[0]).toBeCloseTo(
      ((width + 20) / columns) * leadSpan - 20,
      1,
    );
    expect(layout.widths.slice(-2)).toEqual([width, width]);
    const [lead, detail, pair, oversized, full] = layout.positions;
    expect(lead!.y === detail!.y).toBe(columns === 4);
    if (columns === 4) expect(lead!.x > detail!.x).toBe(rtl);
    expect(pair!.y).toBeGreaterThanOrEqual(detail!.y);
    expect(oversized!.y).toBeGreaterThan(pair!.y);
    expect(full!.y).toBeGreaterThan(oversized!.y);
  }

  // Consumer styles outside the components layer win over the built-in rule.
  await grid.evaluate((el) => {
    const sheet = document.createElement("style");
    sheet.textContent = "#mixed > figure { grid-column: 1 / -1 }";
    el.ownerDocument.head.append(sheet);
  });
  expect(
    await grid
      .locator("figure")
      .evaluate((el) => getComputedStyle(el).gridColumn),
  ).toBe("1 / -1");
}
