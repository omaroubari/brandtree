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
    ["content/en", "content/ar", "components", "public"].map((path) =>
      mkdir(join(root, path), { recursive: true }),
    ),
  );
  await writeFile(
    join(root, "public/stem.svg"),
    '<svg viewBox="1 2 10 5"><path d="M1 2h10v5H1z"/></svg>',
  );
  const config = structuredClone(fixtureConfig);
  config.fonts = [];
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

<Logo id="configured-logo" on="dark" class="brand-image" style={{ maxWidth: "9rem" }} />
<Logo id="custom-logo" src="/brand/custom.svg" alt="Custom artwork" width={64} loading="lazy" />

<LogoClearspace
  id="clearspace-example"
  class="custom-diagram"
  aria-label="Logo spacing"
  data-exhibit="clearance"
  style={{ "--reference-color": "var(--foreground)", "--reference-opacity": 0.25 }}
  viewBox={[0, 0, 200, 100]}
  units={{ X: { size: 10, label: "Minimum clearance" }, Y: { src: "/stem.svg", label: "Stem" } }}
  space={{ top: "1X", right: "2Y", bottom: "1X", left: "3Y" }}
  guides={{ corners: true, boundaries: false, measurements: "both" }}
/>
<LogoColorways class="custom-exhibit" aria-label="Pairings" style={{gap: "12px"}} cols={4} />
<LogoScaling class="custom-exhibit" id="scale" style={{padding: "12px"}} />
<ConstructionGrid class="custom-exhibit" data-exhibit="construction" style={{gap: "12px"}} />
<LogoMisuse class="custom-exhibit" aria-label="Misuse" style="gap: 12px;" items={[{effect: "stretch", title: "Stretch", note: "Keep proportions."}]} />
<Grid><Figure caption="Caption"><Panel>Sample</Panel></Figure></Grid>

<ColorPalette />

<ColorPalette category="primary" />

<Shades only={[props.brand.colors.palette[0].id]} />

<Brandtree.ToneSliders items={[{left: "Formal", right: "Casual", at: 35}]} />

<Callout title="Export note">Keep **nested prose**.</Callout>

<Figure id="identity-exhibit" caption="Identity examples">
<Panel id="identity-panel" aria-label="Identity" data-exhibit="brand" ratio="3 / 2" style={{opacity: 0.9}}><Identity brand={props.brand} ui={props.ui} dir={props.dir} /><Identity brand={props.brand} ui={props.ui} heading="Our identity" dir="ltr" /><Unrelated /><span data-native="clean" /></Panel>
</Figure>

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
    expect(output).toContain("![Custom artwork](");
    expect(output).toContain("/brand/custom.svg");
    expect(output).toContain("Block content survives Markdown export.");
    expect(output).toContain("Block note survives Markdown export.");
    expect(output).toContain("| ");
    expect(output).toContain("Formal (0) → Casual (100): **35**");
    expect(output).toContain("> **Export note**");
    expect(output).toContain("**nested prose**");
    expect(output).not.toMatch(/astro-island|<script|<style|<ColorPalette/);
  }
  expect(englishMarkdown).toContain(
    "X = Minimum clearance — 10% of the logo’s width",
  );
  expect(englishMarkdown).toContain("Y = Stem — 2.5% of the logo’s width");
  expect(englishMarkdown).toContain("Top 1X, right 2Y, bottom 1X, left 3Y");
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
    expect(page).toMatch(
      /<figure[^>]*id="identity-exhibit"[^>]*>[\s\S]*?<figcaption[^>]*>\s*Identity examples\s*<\/figcaption>/u,
    );
    const panel = page!.match(/<div\b[^>]*\bid="identity-panel"[^>]*>/u)?.[0];
    expect(panel).toContain('aria-label="Identity"');
    expect(panel).toContain('data-exhibit="brand"');
    expect(panel).toMatch(/aspect-ratio:\s*3 \/ 2/);
    expect(panel).toMatch(/opacity:\s*0\.9/);
    const configuredLogo = page!.match(
      /<img\b[^>]*id="configured-logo"[^>]*>/u,
    )?.[0];
    expect(configuredLogo).toContain(config.brand.logo.logotype.onDark);
    expect(configuredLogo).toContain('class="brand-image"');
    expect(configuredLogo).toMatch(/max-width:\s*9rem/);
    for (const [tag, slot, attribute] of [
      ["div", "logo-colorways", 'aria-label="Pairings"'],
      ["div", "logo-scaling", 'id="scale"'],
      ["figure", "construction-grid", 'data-exhibit="construction"'],
      ["div", "logo-misuse", 'aria-label="Misuse"'],
    ] as const) {
      const rootTag = page!.match(
        new RegExp(`<${tag} [^>]*data-slot="${slot}"[^>]*>`),
      )?.[0];
      expect(rootTag).toContain("custom-exhibit");
      expect(rootTag).toContain(attribute);
      expect(rootTag).toMatch(/(?:gap|padding):\s*12px/);
      expect(rootTag).not.toMatch(
        /\s(?:brand|ui|mark|cols|rows|sizes|items|caption)=/i,
      );
      if (slot === "logo-colorways" || slot === "logo-misuse") {
        expect(rootTag).toMatch(
          slot === "logo-colorways" ? /--cols:\s*4/ : /--cols:\s*3/,
        );
        expect(rootTag).toMatch(/--cols-sm:\s*2/);
      }
    }
    const customLogo = page!.match(/<img\b[^>]*id="custom-logo"[^>]*>/u)?.[0];
    expect(customLogo).toContain('src="/brand/custom.svg"');
    expect(customLogo).toContain('alt="Custom artwork"');
    expect(customLogo).toContain('width="64"');
    expect(customLogo).toContain('loading="lazy"');
    const diagram = page!.match(
      /<div\b[^>]*\bid="clearspace-example"[^>]*>/u,
    )?.[0];
    expect(diagram).toContain('data-slot="logo-clearspace"');
    expect(diagram).toContain('aria-label="Logo spacing"');
    expect(diagram).toContain('data-exhibit="clearance"');
    expect(diagram).toMatch(/class="[^"]*custom-diagram/);
    expect(diagram).toMatch(/--reference-color:\s*var\(--foreground\)/);
    expect(diagram).toMatch(/--reference-opacity:\s*0\.25/);
    expect(diagram).not.toMatch(
      /\s(?:brand|ui|mark|viewbox|units|space|guides)=/iu,
    );
    expect(page).toContain("X = Minimum clearance");
    expect(page).not.toMatch(/<[^>]*\sdata-slot="[^"]*"[^>]*\sdata-slot=/u);
    // Inline CSS can contain the same selectors as the rendered elements.
    const slots = Array.from(
      page!.matchAll(/<[\w-]+\b[^>]*\sdata-slot="([^"]+)"/g),
      (match) => match[1],
    );
    for (const slot of [
      "block",
      "block-copy",
      "block-content",
      "block-note",
      "grid",
      "figure",
      "figure-caption",
      "panel",
      "logo",
      "logo-clearspace",
      "logo-clearspace-stage",
      "logo-clearspace-artwork",
      "logo-clearspace-legend",
      "logo-clearspace-unit",
      "logo-clearspace-summary",
      "logo-clearspace-label",
      "logo-clearspace-dimension",
      "logo-clearspace-measurement",
      "logo-clearspace-symbol",
      "logo-colorways",
      "logo-colorway",
      "logo-colorway-artwork",
      "logo-scaling-item",
      "logo-scaling-list",
      "logo-scaling-label",
      "logo-scaling-minimum",
      "construction-grid-stage",
      "construction-grid-artwork",
      "construction-grid-caption",
      "construction-grid-lines",
      "logo-misuse-item",
      "logo-misuse-cross",
      "logo-misuse-artwork",
      "logo-misuse-title",
      "logo-misuse-caption",
      "logo-misuse-field",
    ]) {
      expect(slots).toContain(slot);
    }
    expect(slots).not.toContain("logo-clearspace-reference");
    expect(slots).not.toContain("logo-clearspace-boundaries");
    for (const part of ["band", "corner"]) {
      expect(
        slots.filter((slot) => slot === `logo-clearspace-${part}`),
      ).toHaveLength(4);
    }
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
