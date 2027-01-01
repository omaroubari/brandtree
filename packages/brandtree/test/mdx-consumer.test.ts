import { chromium, type Page } from "playwright-core";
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
    ["content/en", "content/ar", "components", "public"].map((path) =>
      mkdir(join(root, path), { recursive: true }),
    ),
  );
  await writeFile(
    join(root, "public/incorrect-lockup.svg"),
    '<svg xmlns="http://www.w3.org/2000/svg" width="80" height="40"><rect width="40" height="40"/></svg>',
  );
  const config = structuredClone(fixtureConfig);
  config.fonts = [];
  config.brand.theme.dark.accent = "neutral-950";
  config.brand.theme.dark.accentForeground = "white";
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

<Photo src={field} alt="Field at dawn" caption="Use soft light" ratio="1 / 1" focalPoint={[25, 75]} />

<PhotoGrid class="fixture-photos" style={{ maxWidth: "100%" }} images={[{ src: field, span: 2 }, field, { src: field, caption: "Legacy caption" }, { src: field, alt: "", caption: "Decorative crop" }]} />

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

<LogoClearspace viewBox={[0, 0, 200, 100]} units={{ X: 10 }} />

1. Choose the finished format and divide the surface into four columns and four rows.
   - Portrait
   - Landscape

<ValueGrid items={[{title: "Clarity", body: "Keep it simple."}]} />

<ColorPalette />

<ColorPalette category="primary" />

<Shades only={[props.brand.colors.palette[0].id]} />

<LogoSizeReference class="paired-scaling" />

<LogoProportionTester class="proportion-fixture" minSizes={{brandmark: {screen: "24 px"}}} proportionPresets={[20, 40, 75, 75]} />

<LogoSizeReference items={[{mark: "logotype", specs: [{label: "Diameter", value: "28 mm"}]}]} id="scaling-fixture" class="default-scaling" style={{ gap: "13px" }} aria-label="Scaling fixture" />

<LogoSizeReference class="brandmark-scaling" cols={2} items={[{mark: "brandmark", label: "Compact", width: "48px"}, {mark: "logotype", width: "25%", label: "Relative", specs: [{icon: "monitor", label: "Breakpoint", value: "≥ 1024 px"}, {label: "Placement", value: "Header"}]}]} />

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
    `---\ntitle: Collision\n---\nimport ColorPalette from '../../components/Unrelated.astro';\n\n<ColorPalette />`,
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
    expect(output).toContain("## Block heading");
    expect(output).toContain("Block content survives Markdown export.");
    expect(output).toContain("Block note survives Markdown export.");
    expect(output).toContain("| ");
    expect(output).toContain("28 mm");
    expect(output).toContain("Compact");
    expect(output).not.toContain("Compact (48px)");
    expect(output).toContain("24 px");
    expect(output).toContain("8 mm");
    expect(output).toContain("Breakpoint ≥ 1024 px");
    expect(output).toContain("Placement Header");
    expect(output).toContain("Formal (0) → Casual (100): **35**");
    checkMisuseMarkdown(output);
    expect(output).toContain("> **Export note**");
    expect(output).toContain("**nested prose**");
    expect(output).toMatch(
      /First specimen in Grid[\s\S]*Grid export[\s\S]*Last specimen in Grid/,
    );
    expect(output).not.toMatch(/astro-island|<script|<style|<ColorPalette/);
  }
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
    expect(page).toContain("default-scaling");
    expect(
      page!.match(/<div [^>]*data-slot="logo-proportion-tester-test"/g),
    ).toHaveLength(1);
    expect(page).toContain('id="scaling-fixture"');
    expect(page).toContain('aria-label="Scaling fixture"');
    expect(page).toContain('data-slot="logo-size-reference-spec-value"');
    expect(page).toContain("brandmark-scaling");
    expect(page).toContain(`data-island="${dir}"`);
    expect(page).toContain("Default summary");
    expect(page).toContain("Our identity");
    expect(page).toContain('data-grid-layout="intrinsic"');
    expect(page).toContain('id="fixture-grid"');
    expect(page).toContain('aria-label="Grid fixture"');
    expect(page).toMatch(/--grid-item-min:\s*15rem/u);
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
            body: path === "/en" ? english : arabic,
          });
        }
        // Render the actual specimen instead of wrapping broken-image alt text
        // into a tall column when the selected logo is only a few pixels wide.
        if (/^\/brand\/(logotype|brandmark)-(light|dark)\.svg$/.test(path)) {
          return route.fulfill({
            path: fileURLToPath(
              new URL(`../../../apps/sandbox/public${path}`, import.meta.url),
            ),
          });
        }
        if (
          path.endsWith(".css") ||
          path.endsWith(".js") ||
          path === "/incorrect-lockup.svg"
        )
          return route.fulfill({ path: join(dist, path) });
        return route.abort();
      });

    await checkCoverToggle(page, dist);

    for (const [locale, dir] of [
      ["en", "ltr"],
      ["ar", "rtl"],
    ]) {
      await page.setViewportSize({ width: 320, height: 640 });
      await page.goto(`http://localhost/${locale}`);
      await interactive.goto(`http://localhost/${locale}`);
      const tester = interactive.locator(
        '.proportion-fixture[data-slot="logo-proportion-tester"] [data-slot="logo-proportion-tester-test"]',
      );
      const surface = tester.locator(
        '[data-field="available"] [data-slot="logo-proportion-tester-number"]',
      );
      const artwork = tester.locator(
        '[data-field="artwork"] [data-slot="logo-proportion-tester-width"] input',
      );
      const slider = tester.getByRole("slider");
      const lock = tester.getByRole("checkbox");
      const measure = tester.locator(
        '[data-slot="logo-proportion-tester-measure"]',
      );
      const sample = tester.locator(
        '[data-slot="logo-proportion-tester-sample"]:visible',
      );
      const checkRatio = async (expected: number) => {
        const area = await measure.boundingBox();
        const mark = await sample.boundingBox();
        expect(mark!.width / area!.width).toBeCloseTo(expected, 3);
        expect(mark!.x + mark!.width / 2).toBeCloseTo(
          area!.x + area!.width / 2,
          0,
        );
      };
      await tester.waitFor();
      const info = tester.locator('[data-slot="logo-proportion-tester-info"]');
      const tooltip = interactive.getByRole("tooltip");
      const copy = resolveUIStrings(locale, { defaultLocale: "en" }).logo;
      const tabs = await tester
        .getByRole("tablist", { name: copy.previewMedium })
        .boundingBox();
      const preview = await tester.getByRole("figure").boundingBox();
      expect(tabs!.y + tabs!.height).toBeLessThanOrEqual(preview!.y);
      const end = ({ x, width }: { x: number; width: number }) =>
        dir === "rtl" ? x : x + width;
      expect(end(tabs!)).toBeCloseTo(end(preview!), 0);
      await info.hover();
      await tooltip.waitFor();
      expect(await tooltip.getAttribute("data-slot")).toBe(
        "logo-proportion-tester-tooltip",
      );
      expect(await tooltip.innerText()).toBe(copy.proportionNote);
      expect(await info.getAttribute("aria-describedby")).toBe(
        await tooltip.getAttribute("id"),
      );
      await interactive.keyboard.press("Escape");
      await tooltip.waitFor({ state: "hidden" });
      await interactive.mouse.move(0, 0);
      // Base UI focuses the clipped input. Tab must visibly highlight the thumb.
      await artwork.focus();
      const thumb = tester.locator('[data-slot="slider-thumb"]');
      const thumbShadow = () =>
        thumb.evaluate((el) => getComputedStyle(el).boxShadow);
      const restingShadow = await thumbShadow();
      await interactive.keyboard.press("Tab");
      expect(await slider.evaluate((el) => el === document.activeElement)).toBe(
        true,
      );
      await expect.poll(thumbShadow).not.toBe(restingShadow);
      const percentage = tester.locator(
        '[data-slot="logo-proportion-tester-percentage"] input',
      );
      expect(await surface.inputValue()).toBe("1280");
      expect(await artwork.inputValue()).toBe("256");
      await checkRatio(0.2);
      const dots = tester.locator('[data-slot="logo-proportion-tester-tick"]');
      expect(await dots.count()).toBe(5);
      await tester.locator('[data-percent="75"]').click();
      expect(await artwork.inputValue()).toBe("960");
      const dimension = '[data-slot="logo-proportion-tester-dimension"]';
      const sizeLabel = sample.locator(
        `${dimension}[data-dimension="artwork"]`,
      );
      expect(await sizeLabel.innerText()).toBe("960 px");
      expect(
        await tester
          .locator(`${dimension}[data-dimension="available"]`)
          .innerText(),
      ).toContain("1280 px");
      const labelOffset = () =>
        sizeLabel.evaluate(
          (el) =>
            el.querySelector("bdi")!.getBoundingClientRect().top -
            el.getBoundingClientRect().top,
        );
      await expect.poll(labelOffset).toBe(0);
      const controlOffset = async () =>
        (await artwork.boundingBox())!.y - (await measure.boundingBox())!.y;
      const initialOffset = await controlOffset();
      await dots.first().click({ position: { x: 1, y: 6 } });
      expect(await artwork.inputValue()).toBe("24");
      await expect.poll(labelOffset).toBeGreaterThan(0);
      expect(await controlOffset()).toBe(initialOffset);
      await dots.nth(1).press("Enter");
      expect(await artwork.inputValue()).toBe("96");
      // Close minimums overlap but both remain selectable.
      const compact = tester.locator('[data-minimum="brandmark"]');
      const full = tester.locator('[data-minimum="logotype"]');
      expect(await compact.isVisible()).toBe(true);
      expect(await full.isVisible()).toBe(true);
      expect(await tester.locator('[data-percent="20"]').isVisible()).toBe(
        true,
      );
      const firstDot = await dots.first().boundingBox();
      const firstLabel = await compact.boundingBox();
      expect(firstLabel!.x + firstLabel!.width / 2).toBeCloseTo(
        firstDot!.x + firstDot!.width / 2,
        0,
      );
      await tester.locator('[data-percent="40"]').click();
      expect(await artwork.inputValue()).toBe("512");
      await compact.click();
      expect(await artwork.inputValue()).toBe("24");
      await full.click();
      expect(await slider.getAttribute("aria-valuetext")).toContain("7.5%");
      await checkRatio(0.075);
      expect(await percentage.inputValue()).toBe("7.5");
      await percentage.fill("25");
      expect(await artwork.inputValue()).toBe("320");
      await artwork.fill("96");
      await lock.uncheck();
      await surface.fill("240");
      expect(await artwork.inputValue()).toBe("96");
      await checkRatio(0.4);
      // The 96 px minimum and 40% preset share a single snap point.
      expect(await dots.count()).toBe(4);
      expect(await full.isVisible()).toBe(true);
      await tester.locator('[data-percent="40"]').click();
      await full.click();
      expect(await artwork.inputValue()).toBe("96");
      await lock.check();
      await tester.locator('[data-width="1280"]').click();
      expect(await artwork.inputValue()).toBe("512");
      await percentage.fill("20");
      await tester.locator('[data-width="390"]').click();
      expect(await artwork.inputValue()).toBe("78");
      expect(await sample.getAttribute("data-mark")).toBe("brandmark");
      await tester.locator('[data-percent="40"]').click();
      expect(await artwork.inputValue()).toBe("156");
      expect(await sample.getAttribute("data-mark")).toBe("logotype");
      await percentage.fill("20");
      await surface.fill("240");
      expect(await artwork.inputValue()).toBe("48");
      expect(await sample.getAttribute("data-mark")).toBe("brandmark");
      await checkRatio(0.2);
      const feedback = tester.locator(
        '[data-slot="logo-proportion-tester-feedback"]',
      );
      expect(await feedback.textContent()).toContain("96 px");
      await slider.press("ArrowUp");
      expect(await artwork.inputValue()).toBe("49");
      await slider.press("Shift+ArrowUp");
      expect(await artwork.inputValue()).toBe("59");
      const range = tester.locator(
        '[data-slot="logo-proportion-tester-range"]',
      );
      await range.scrollIntoViewIfNeeded();
      const track = (await range.boundingBox())!;
      const x = (fraction: number) =>
        track.x + track.width * (dir === "rtl" ? 1 - fraction : fraction);
      const y = track.y + track.height / 2;
      // Both minimums and proportion ticks attract nearby pointer input.
      await interactive.mouse.click(x(0.41), y);
      expect(await artwork.inputValue()).toBe("96");
      await interactive.mouse.move(x(0.4), y);
      await interactive.mouse.down();
      await interactive.mouse.move(x(0.21), y, { steps: 5 });
      await interactive.mouse.up();
      expect(await artwork.inputValue()).toBe("48");
      await slider.press("ArrowUp");
      expect(await artwork.inputValue()).toBe("49");
      await interactive.keyboard.down("Shift");
      await interactive.mouse.move(x(0.25), y);
      await interactive.mouse.down();
      await interactive.mouse.move(x(0.61), y, { steps: 6 });
      expect(
        await tester
          .locator('[data-slot="logo-proportion-tester-bubble"]')
          .isVisible(),
      ).toBe(true);
      await interactive.mouse.up();
      await interactive.keyboard.up("Shift");
      expect(await artwork.inputValue()).toBe("144");
      expect(await percentage.inputValue()).toBe("60");
      await interactive.mouse.move(x(0.6), y);
      await interactive.mouse.down();
      for (const end of [0, 1]) {
        await interactive.mouse.move(x(end), y, { steps: 4 });
        const bubble = await tester
          .locator('[data-slot="logo-proportion-tester-bubble"]')
          .boundingBox();
        expect(bubble!.x).toBeGreaterThanOrEqual(0);
        expect(bubble!.x + bubble!.width).toBeLessThanOrEqual(375);
      }
      await interactive.mouse.up();
      await range.dblclick();
      expect(await artwork.inputValue()).toBe("48");
      for (const [width, choice] of [
        [23, "none"],
        [24, "brandmark"],
        [95, "brandmark"],
        [96, "logotype"],
        [241, "overflow"],
      ] as const) {
        await artwork.fill(String(width));
        expect(
          await tester
            .locator('[data-slot="logo-proportion-tester-preview"]')
            .getAttribute("data-choice"),
        ).toBe(choice);
        if (choice === "none" || choice === "overflow") {
          expect(await sample.count()).toBe(0);
        } else {
          expect(await sample.getAttribute("data-mark")).toBe(choice);
        }
      }
      const screenTab = tester.locator('[data-unit="px"]');
      const printTab = tester.locator('[data-unit="mm"]');
      await screenTab.press(dir === "rtl" ? "ArrowLeft" : "ArrowRight");
      expect(await printTab.getAttribute("aria-selected")).toBe("true");
      expect(
        await tester.getByRole("tabpanel").getAttribute("aria-labelledby"),
      ).toBe(await printTab.getAttribute("id"));
      expect(await surface.inputValue()).toBe("210");
      await info.focus();
      await tooltip.waitFor();
      expect(await tooltip.innerText()).toContain(copy.printScaleNote);
      await interactive.keyboard.press("Escape");
      expect(await artwork.inputValue()).toBe("42");
      await tester.locator('[data-width="55"]').click();
      expect(await artwork.inputValue()).toBe("11");
      expect(await sample.getAttribute("data-mark")).toBe("brandmark");
      await tester.locator('[data-width="210"]').click();
      await slider.press("ArrowDown");
      expect(await artwork.inputValue()).toBe("41.9");
      await slider.press("Shift+ArrowDown");
      expect(await artwork.inputValue()).toBe("40.9");
      await artwork.fill("7.5");
      expect(await sample.count()).toBe(0);
      await artwork.fill("8");
      expect(await sample.getAttribute("data-mark")).toBe("brandmark");
      await artwork.fill("20");
      expect(await artwork.inputValue()).toBe("20");
      expect(await sample.getAttribute("data-mark")).toBe("logotype");
      await printTab.press("Home");
      expect(await screenTab.getAttribute("aria-selected")).toBe("true");
      expect(await surface.inputValue()).toBe("240");
      expect(await artwork.inputValue()).toBe("241");
      await slider.fill("120");
      expect(await artwork.inputValue()).toBe("120");
      await checkRatio(0.5);
      await interactive.setViewportSize({ width: 1600, height: 1000 });
      for (const [unit, width, sizes] of [
        ["px", 1920, [960, 1470, 1680, 1920]],
        ["px", 240, [48, 95, 96, 240]],
        ["mm", 210, [105, 180, 210]],
      ] as const) {
        await tester.locator(`[data-unit="${unit}"]`).click();
        await surface.fill(String(width));
        const canvas = await measure.boundingBox();
        expect(canvas!.width).toBe(
          await tester.evaluate((el) => el.getBoundingClientRect().width),
        );
        for (const size of sizes) {
          await slider.fill(String(size));
          const area = await measure.boundingBox();
          expect(area!.width).toBe(canvas!.width);
          expect(area!.height).toBe(canvas!.height);
          await checkRatio(size / width);
        }
      }
      await interactive.setViewportSize({ width: 375, height: 800 });
      await interactive.emulateMedia({ media: "print" });
      expect(await tester.isVisible()).toBe(false);
      await interactive.emulateMedia({ media: "screen" });
      await checkLogoMisuse(page);
      const custom = page.locator("#custom-weight");
      expect(
        await custom.locator('[data-slot="type-specimen-weight-name"]').count(),
      ).toBe(0);
      expect(
        await custom
          .locator('[data-slot="type-specimen-weight-value"]')
          .innerText(),
      ).toBe("475");
      const grid = page.locator(
        '#scaling-fixture.default-scaling[data-slot="logo-size-reference"]',
      );
      expect(
        await grid.evaluate((element) => {
          const { display, gap, containerType } = getComputedStyle(element);
          return { display, gap, containerType };
        }),
      ).toEqual({ display: "grid", gap: "13px", containerType: "inline-size" });
      const customItems = page.locator(
        '.brandmark-scaling [data-slot="logo-size-reference-mark"]',
      );
      expect(
        await customItems.evaluateAll((nodes) =>
          nodes.map((node) => node.getAttribute("data-mark")),
        ),
      ).toEqual(["brandmark", "logotype"]);
      expect(await customItems.first().locator("dd").allTextContents()).toEqual(
        ["48px"],
      );
      expect(await customItems.last().locator("dd").allTextContents()).toEqual([
        "≥ 1024 px",
        "Header",
      ]);
      expect(
        await customItems
          .last()
          .locator('[data-slot="logo-size-reference-spec-icon"]')
          .count(),
      ).toBe(1);
      expect(await customItems.first().locator("dt").innerText()).toBe(
        copy.logoWidth,
      );
      expect(
        await page.locator(".default-scaling dd").allTextContents(),
      ).toEqual(["28 mm"]);
      const paired = page.locator(".paired-scaling");
      for (const [mark, screen, print] of [
        ["logotype", "96 px", "20 mm"],
        ["brandmark", "24 px", "8 mm"],
      ] as const) {
        const reference = paired.locator(
          `[data-slot="logo-size-reference-mark"][data-mark="${mark}"]`,
        );
        expect(
          await reference.locator('[data-medium="screen"]').innerText(),
        ).toContain(screen);
        expect(
          await reference.locator('[data-medium="print"]').innerText(),
        ).toContain(print);
      }
      expect(
        await paired
          .locator('[data-slot="logo-size-reference-artwork"]')
          .count(),
      ).toBe(2);
      expect(await paired.locator("input").count()).toBe(0);
      expect(await page.locator(".proportion-fixture").isVisible()).toBe(false);
      await page.setViewportSize({ width: 1440, height: 900 });
      expect(
        (await customItems.first().locator("img:visible").boundingBox())!.width,
      ).toBeCloseTo(48);
      const relative = customItems.last();
      expect(
        (await relative.locator("img:visible").boundingBox())!.width,
      ).toBeCloseTo((await relative.boundingBox())!.width / 4, 0);
      const [logotype, brandmark] = await paired
        .locator('[data-slot="logo-size-reference-artwork"]')
        .evaluateAll((elements) =>
          elements.map((element) => {
            const { x, y, width } = element.getBoundingClientRect();
            return { x, y, width };
          }),
        );
      expect(brandmark!.y).toBe(logotype!.y);
      expect(brandmark!.x > logotype!.x).toBe(dir === "ltr");
      expect(logotype!.width).toBeLessThanOrEqual(332);
      expect(brandmark!.width).toBeGreaterThan(24);
      expect(brandmark!.width).toBeLessThanOrEqual(88);
      await page.setViewportSize({ width: 320, height: 640 });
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

      const photo = page.locator('figure[data-slot="photo"]');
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
      const gridImages = page.locator(
        '[data-slot="photo-grid"] > figure[data-slot="photo-grid-item"] > img[data-slot="photo-grid-image"]',
      );
      expect(
        await gridImages.evaluateAll((images) =>
          images.map((img) => img.getAttribute("alt")),
        ),
      ).toEqual(["", "", "Legacy caption", ""]);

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

async function checkCoverToggle(page: Page, dist: string) {
  const trigger = page.locator('[data-slot="sidebar-trigger"]');
  for (const slug of ["nested/plain", "light", "dark"]) {
    const html = await readFile(join(dist, "en", slug, "index.html"), "utf8");
    for (const colorScheme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme });
      for (const theme of [
        "system",
        colorScheme === "dark" ? "light" : "dark",
      ]) {
        const url = "http://localhost/cover";
        await page.route(
          url,
          (route) =>
            route.fulfill({
              contentType: "text/html",
              body: html.replace(
                'data-theme="system"',
                `data-theme="${theme}"`,
              ),
            }),
          { times: 1 },
        );
        await page.mouse.move(0, 0);
        await page.setViewportSize({ width: 1280, height: 800 });
        await page.goto(url);
        expect(await page.locator("html").getAttribute("data-theme")).toBe(
          theme,
        );
        await trigger.evaluate((el) => {
          el.style.transition = "none";
        });
        const [ink, background] = await page
          .locator(".opener")
          .evaluate((el) => {
            const style = getComputedStyle(el);
            return [style.color, style.backgroundColor] as const;
          });
        const colors = () =>
          trigger.evaluate((el) => {
            const style = getComputedStyle(el);
            return [style.color, style.borderTopColor, style.backgroundColor];
          });
        expect(await colors()).toEqual([ink, ink, "rgba(0, 0, 0, 0)"]);
        await page.keyboard.press("Tab");
        await trigger.focus();
        expect(
          await trigger.evaluate((el) => getComputedStyle(el).boxShadow),
        ).toContain(ink);
        await trigger.hover();
        expect(await colors()).toEqual([background, ink, ink]);

        await page.mouse.move(0, 0);
        await page.setViewportSize({ width: 375, height: 800 });
        if (slug === "light") {
          const bar = await page
            .locator("[data-toc-mobile] nav")
            .evaluate((el) => {
              const style = getComputedStyle(el);
              return [style.color, style.borderBottomColor];
            });
          expect((await colors()).slice(0, 2)).toEqual(bar);
        } else {
          expect((await colors()).slice(0, 2)).toEqual([ink, ink]);
        }
      }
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

  const photos = page.locator('[data-slot="photo-grid"]');
  expect(await photos.getAttribute("class")).toContain("fixture-photos");
  expect(await photos.evaluate((el) => el.style.maxWidth)).toBe("100%");
  for (const [width, columns] of [
    [320, 1],
    [520, 2],
    [800, 3],
  ] as const) {
    const layout = await photos.evaluate((grid, size) => {
      grid.style.width = size + "px";
      return {
        tracks: getComputedStyle(grid).gridTemplateColumns.split(" ").length,
        span: getComputedStyle(grid.firstElementChild!).gridColumn,
        overflow: grid.scrollWidth > grid.clientWidth,
      };
    }, width);
    expect(layout).toEqual({
      tracks: columns,
      span: `span ${Math.min(2, columns)}`,
      overflow: false,
    });
  }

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
