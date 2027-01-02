import { mkdir, copyFile, writeFile, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { resolve, dirname, extname } from "node:path";
import { createJiti } from "jiti";
import { createHighlighter } from "shiki";
import { readGuidelines } from "./guidelines.mjs";
import { readAuthoringPage } from "./authoring-page.mjs";
import { createComponentMarkdownRenderer } from "./component-markdown.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const jiti = createJiti(import.meta.url);
const videoConfigPath = resolve(
  root,
  process.env.VIDEO_CONFIG ?? "video.config.ts",
);
const { default: video } = await jiti.import(videoConfigPath);
const { exampleScenes } = await jiti.import(resolve(root, "src/config.ts"));
const {
  brandtreeConfigSchema,
  resolveBrand,
  resolveColor,
  colorCss,
  colorToHex,
  colorToRgb,
  contrastRatio,
  contrastGrade,
  resolveUIStrings,
} = await jiti.import("brandtree");
for (const id of [
  video.presentation,
  ...exampleScenes.map((s) => video.examples[s]),
]) {
  if (!Object.hasOwn(video.brands, id))
    throw new Error(`Unknown video brand: ${id}`);
}
const syntaxThemes = video.syntaxThemes ?? {
  light: "github-light",
  dark: "github-dark",
};
const highlighter = await createHighlighter({
  themes: [...new Set(Object.values(syntaxThemes))],
  langs: ["json", "typescript", "markdown", "mdx"],
});
const highlight = (code, language) => ({
  language,
  lines: highlighter
    .codeToTokensWithThemes(code, { lang: language, themes: syntaxThemes })
    .map((line) =>
      line.map((token) => ({
        content: token.content,
        offset: token.offset,
        light: token.variants.light.color ?? "inherit",
        dark: token.variants.dark.color ?? "inherit",
      })),
    ),
});
const brands = {};
const componentMarkdownRenderer = await createComponentMarkdownRenderer();
try {
  for (const [id, source] of Object.entries(video.brands)) {
    if (!/^[a-z][a-z0-9-]*$/.test(id))
      throw new Error(`Invalid brand ID: ${id}`);
    const configPath = resolve(dirname(videoConfigPath), source.config);
    const base = dirname(configPath);
    const { default: config } = await jiti.import(configPath);
    const parsed = brandtreeConfigSchema.parse(config);
    if (
      parsed.i18n?.locales.length &&
      !parsed.i18n.locales.some((l) => l.code === source.locale)
    ) {
      throw new Error(`${id}: unknown locale ${source.locale}`);
    }
    const brand = resolveBrand(parsed.brand, source.locale, parsed.i18n);
    const assets = resolve(root, "public/generated", id);
    await mkdir(assets, { recursive: true });
    const fonts = [];
    for (const [index, font] of parsed.fonts.entries()) {
      if (font.provider !== "local")
        throw new Error(`${id}: video requires local fonts (${font.name})`);
      for (const [variantIndex, variant] of font.options.variants.entries()) {
        const path = variant.src[0];
        const name = `font-${index}-${variantIndex}${extname(path)}`;
        await copyFile(resolve(base, path), resolve(assets, name));
        fonts.push({
          family: `${id}-${font.cssVariable}`,
          weight: String(variant.weight),
          style: variant.style ?? "normal",
          path: `generated/${id}/${name}`,
        });
      }
    }
    const fontFamily = (variable) => {
      if (!parsed.fonts.some((f) => f.cssVariable === variable)) {
        throw new Error(
          `${id}: font ${variable} is not declared in the source config`,
        );
      }
      return `${id}-${variable}`;
    };
    const logo = {};
    for (const [key, path] of Object.entries({
      light: brand.logo.logotype.onLight,
      dark: brand.logo.logotype.onDark,
      mark: brand.logo.brandmark.onLight,
    })) {
      if (!path.startsWith("/") || path.startsWith("//"))
        throw new Error(`${id}: logo must be a local public path`);
      const name = `${key}${extname(path)}`;
      await copyFile(resolve(base, `public${path}`), resolve(assets, name));
      logo[key] = `generated/${id}/${name}`;
    }
    const theme = (scheme) =>
      Object.fromEntries(
        Object.entries(brand.theme[scheme]).map(([key, value]) => [
          key,
          colorCss(resolveColor(brand, value).value),
        ]),
      );
    const ui = resolveUIStrings(source.locale, {
      defaultLocale: parsed.i18n?.defaultLocale ?? "en",
    });
    const black = resolveColor(brand, "black").value;
    const white = resolveColor(brand, "white").value;
    const swatches = brand.colors.swatches.map((s) => {
      const { value } = resolveColor(brand, s.color);
      const color = colorCss(value);
      const specs = [{ label: value.space.toUpperCase(), value: color }];
      if (value.space !== "hex")
        specs.push({ label: ui.color.hex, value: colorToHex(value) });
      specs.push({ label: ui.color.rgb, value: colorToRgb(value).join(", ") });
      if (s.cmyk)
        specs.push({ label: ui.color.cmyk, value: s.cmyk.join(", ") });
      if (s.pantone) specs.push({ label: ui.color.pantone, value: s.pantone });
      const foreground = s.on
        ? resolveColor(brand, s.on).value
        : contrastRatio(value, black) >= contrastRatio(value, white)
          ? black
          : white;
      return {
        name: s.name,
        category: s.category,
        color,
        on: colorCss(foreground),
        specs,
      };
    });
    if (!swatches.length)
      throw new Error(`${id}: add at least one brand swatch`);
    const displayFont = parsed.fonts.find(
      (f) => f.cssVariable === source.displayFont,
    );
    if (!displayFont)
      throw new Error(`${id}: unknown display font ${source.displayFont}`);
    let voice = "";
    if (source.voiceSource) {
      const mdx = await readFile(
        resolve(dirname(videoConfigPath), source.voiceSource),
        "utf8",
      );
      // This exhibit intentionally uses a plain-text Statement, not arbitrary MDX.
      const statement = mdx.match(/<Statement>\s*([^<]+?)\s*<\/Statement>/);
      if (!statement)
        throw new Error(`${id}: voiceSource needs a plain-text Statement`);
      voice = statement[1].replace(/\s+/g, " ").trim();
    }
    const images = [];
    if (source.moodboardSource) {
      const manifestPath = resolve(
        dirname(videoConfigPath),
        source.moodboardSource,
      );
      const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
      for (const [index, image] of manifest.images.entries()) {
        const name = `moodboard-${index}${extname(image.file)}`;
        await copyFile(
          resolve(dirname(manifestPath), image.file),
          resolve(assets, name),
        );
        images.push({ path: `generated/${id}/${name}`, alt: image.title });
      }
    }
    const semanticSwatch =
      brand.colors.swatches.find((swatch) => swatch.category === "primary") ??
      brand.colors.swatches[0];
    const componentMarkdown = await componentMarkdownRenderer.render(
      brand,
      ui,
      semanticSwatch,
    );
    brands[id] = {
      componentMarkdown: {
        name: semanticSwatch.name,
        token: semanticSwatch.color,
        usage: semanticSwatch.usage ?? "",
        value: colorCss(resolveColor(brand, semanticSwatch.color).value),
        text: componentMarkdown,
      },
      name: brand.meta.name,
      url: brand.meta.url,
      version: brand.meta.version,
      fonts,
      typography: {
        sans: fontFamily(source.displayFont),
        mono: source.monoFont
          ? fontFamily(source.monoFont)
          : brand.typography.mono,
        displayName: displayFont.name,
        weights: brand.typography.weights,
        scale: brand.typography.scale.slice(0, 2),
      },
      logo: {
        ...logo,
        aspect: brand.logo.logotype.aspect,
        clearspace: source.clearspace,
        colorways: brand.logo.colorways.map((way) => ({
          id: way.id,
          label: way.label,
          fg: colorCss(resolveColor(brand, way.fg).value),
          bg: colorCss(resolveColor(brand, way.bg).value),
        })),
      },
      light: theme("light"),
      dark: theme("dark"),
      swatches,
      colorScale: brand.colors.palette.slice(0, 2).map(({ name, shades }) => ({
        name,
        shades: Object.fromEntries(
          Object.entries(shades).map(([step, value]) => [
            step,
            colorCss(value),
          ]),
        ),
      })),
      contrast: brand.colors.swatches.slice(0, 3).map((fg) =>
        brand.colors.swatches.slice(0, 3).map((bg) => {
          const ratio = contrastRatio(
            resolveColor(brand, fg.color).value,
            resolveColor(brand, bg.color).value,
          );
          return {
            ratio,
            grade: contrastGrade(ratio),
            passes: ratio >= 4.5,
            same: fg.color === bg.color,
          };
        }),
      ),
      assets: { voice, images },
      guidelines: source.guidelinesSource
        ? await readGuidelines(
            resolve(dirname(videoConfigPath), source.guidelinesSource),
          )
        : undefined,
      // A real source excerpt, not a claimed API response or invented endpoint.
      agentExcerpt: [
        "{",
        `  "name": ${JSON.stringify(brand.meta.name)},`,
        '  "colors": [',
        ...swatches
          .slice(0, 3)
          .map(
            ({ name, color }, index, values) =>
              `    ${JSON.stringify({ name, color })}${index < values.length - 1 ? "," : ""}`,
          ),
        "  ],",
        '  "typography": {',
        `    "display": ${JSON.stringify(brand.typography.display)},`,
        `    "text": ${JSON.stringify(brand.typography.text)}`,
        "  }",
        "}",
      ].join("\n"),
      source: source.config,
    };
    brands[id].snippets = {
      agent: highlight(brands[id].agentExcerpt, "json"),
      componentMarkdown: highlight(componentMarkdown.trimEnd(), "markdown"),
      config: highlight(
        [
          "export default defineConfig({",
          "  brand: {",
          `    meta: { name: ${JSON.stringify(brand.meta.name)} },`,
          "    // palette, typography, logos…",
          "  },",
          "});",
        ].join("\n"),
        "typescript",
      ),
    };
    if (source.authoringPage) {
      const page = await readAuthoringPage(
        resolve(dirname(videoConfigPath), source.authoringPage.source),
        source.authoringPage.usageSource
          ? resolve(dirname(videoConfigPath), source.authoringPage.usageSource)
          : undefined,
      );
      brands[id].authoringPage = {
        ...page,
        snippet: highlight(page.source, "mdx"),
        url:
          source.authoringPage.displayUrl ??
          new URL(source.authoringPage.route, brand.meta.url).href,
        documentTitle: brand.meta.documentTitle,
        year: brand.meta.year,
        sections: page.sections.map((section) => {
          if (section.kind === "logo")
            return {
              ...section,
              panel: {
                background: section.panel.bg
                  ? colorCss(resolveColor(brand, section.panel.bg).value)
                  : brands[id].light.background,
                logo: section.panel.onDark ? logo.dark : logo.light,
                ratio: section.panel.ratio,
                width: section.panel.width,
              },
            };
          if (section.kind === "colorways")
            return {
              ...section,
              colorways: brands[id].logo.colorways.map((way) => ({
                ...way,
                logo: logo.light,
              })),
            };
          return section;
        }),
      };
    }
  }
} finally {
  await componentMarkdownRenderer.dispose();
  highlighter.dispose();
}
await mkdir(resolve(root, "src/generated"), { recursive: true });
const project = JSON.stringify(
  {
    brands,
    presentation: video.presentation,
    examples: video.examples,
    destination: video.destination,
  },
  null,
  2,
);
await Promise.all([
  writeFile(resolve(root, "src/generated/video.json"), project + "\n"),
  // Contextual typing preserves section discriminants and checks generated data.
  writeFile(
    resolve(root, "src/generated/video.ts"),
    `import type { VideoProject } from "../brand/types";\nconst project: VideoProject = ${project};\nexport default project;\n`,
  ),
]);
console.log(`Staged video identities: ${Object.keys(brands).join(", ")}`);
