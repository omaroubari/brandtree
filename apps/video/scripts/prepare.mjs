import { mkdir, copyFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { resolve, basename } from "node:path";
import { createJiti } from "jiti";

const root = fileURLToPath(new URL("..", import.meta.url));
const docs = resolve(root, "../docs");
const jiti = createJiti(import.meta.url);
const { default: config } = await jiti.import(
  resolve(docs, "brandtree.config.ts"),
);
const { brandtreeConfigSchema, resolveBrand, resolveColor, colorCss } =
  await jiti.import("brandtree");
const parsed = brandtreeConfigSchema.parse(config);
const brand = resolveBrand(parsed.brand, "en", parsed.i18n);
const assets = resolve(root, "public/generated");
await mkdir(assets, { recursive: true });
await mkdir(resolve(root, "src/generated"), { recursive: true });
const fonts = [];
for (const font of parsed.fonts) {
  for (const variant of font.options.variants) {
    const source = variant.src[0];
    const name = basename(source);
    await copyFile(resolve(docs, source), resolve(assets, name));
    fonts.push({
      family: font.name,
      weight: String(variant.weight),
      path: `generated/${name}`,
    });
  }
}
const logo = {};
for (const [key, path] of Object.entries({
  light: brand.logo.logotype.onLight,
  dark: brand.logo.logotype.onDark,
  mark: brand.logo.brandmark.onLight,
})) {
  await copyFile(
    resolve(docs, `public${path}`),
    resolve(assets, basename(path)),
  );
  logo[key] = `generated/${basename(path)}`;
}
const theme = (scheme) =>
  Object.fromEntries(
    Object.entries(brand.theme[scheme]).map(([key, value]) => [
      key,
      colorCss(resolveColor(brand, value).value),
    ]),
  );
const familyName = (id) => {
  const family = brand.typography.families.find(
    (candidate) => candidate.id === id,
  );
  if (!family) throw new Error(`Video requires typography family: ${id}`);
  return family.name;
};
const data = {
  name: brand.meta.name,
  fonts,
  typography: {
    sans: familyName("display"),
    mono: familyName("mono"),
  },
  logo,
  light: theme("light"),
  dark: theme("dark"),
  swatches: brand.colors.swatches.map((s) => ({
    name: s.name,
    color: colorCss(resolveColor(brand, s.color).value),
    on: colorCss(resolveColor(brand, s.on).value),
  })),
  source: "apps/docs/brandtree.config.ts (documentation example identity)",
};
await writeFile(
  resolve(root, "src/generated/brand.json"),
  JSON.stringify(data, null, 2) + "\n",
);
console.log(
  "Staged Brandtree documentation identity, local fonts, and SVG artwork.",
);
