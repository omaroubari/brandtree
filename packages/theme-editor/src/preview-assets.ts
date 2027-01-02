import { readFileSync, realpathSync, statSync } from "node:fs";
import { extname, isAbsolute, relative, sep } from "node:path";
import { resolveLocalAssetPath } from "brandtree/core/local-assets";
import type { Config } from "./config";

const images = new Map([
  [".svg", "image/svg+xml"],
  [".png", "image/png"],
  [".jpg", "image/jpeg"],
  [".jpeg", "image/jpeg"],
  [".webp", "image/webp"],
  [".gif", "image/gif"],
  [".avif", "image/avif"],
  [".ico", "image/x-icon"],
]);
const fonts = new Map([
  [".woff2", "font/woff2"],
  [".woff", "font/woff"],
  [".ttf", "font/ttf"],
  [".otf", "font/otf"],
]);

// Resolve only the original project's references. Editing a path in the browser
// never makes a filesystem or network request.
function dataUrl(root: string, value: string, types: Map<string, string>) {
  if (!value.startsWith("/") && !value.startsWith("./")) return;
  try {
    const path = resolveLocalAssetPath(root, { value });
    if (!path) return;
    const file = realpathSync(path);
    const inside = relative(root, file);
    if (isAbsolute(inside) || inside.startsWith(".." + sep)) return;
    const type = types.get(extname(file).toLowerCase());
    if (!type || !statSync(file).isFile()) return;
    return `data:${type};base64,${readFileSync(file, "base64")}`;
  } catch {
    // An unreadable file must not prevent the author from correcting its path.
    return;
  }
}

export function previewAssets(project: string, config: Config) {
  const root = realpathSync(project);
  const { logotype, brandmark, favicon } = config.brand.logo;
  const artwork: Record<string, string> = {};
  for (const path of new Set([
    logotype.onLight,
    logotype.onDark,
    brandmark.onLight,
    brandmark.onDark,
    favicon,
    config.seo?.og?.logo,
  ])) {
    if (!path) continue;
    const url = dataUrl(root, path, images);
    if (url) artwork[path] = url;
  }

  // Names are local to the preview. Only validated CSS variables and descriptors
  // enter the stylesheet, never raw project filenames or font names.
  const rules: string[] = [];
  config.fonts?.forEach((font, index) => {
    if (font.provider !== "local") return;
    const family = `"Brandtree Preview ${index}"`;
    let loaded = false;
    for (const variant of font.options.variants) {
      let url: string | undefined;
      for (const path of variant.src) {
        url = dataUrl(root, path, fonts);
        if (url) break;
      }
      if (!url) continue;
      const weight = String(variant.weight ?? "normal");
      rules.push(`@font-face {
        font-family: ${family};
        src: url("${url}");
        font-weight: ${/^(normal|bold|\d{1,4}(?: \d{1,4})?)$/.test(weight) ? weight : "normal"};
        font-style: ${variant.style ?? "normal"};
        font-display: swap;
      }`);
      loaded = true;
    }
    if (loaded) rules.push(`:root { ${font.cssVariable}: ${family}; }`);
  });
  return { artwork, fontStyles: rules.join("\n") };
}
