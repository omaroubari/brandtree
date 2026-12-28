import { readFileSync, realpathSync } from "node:fs";
import { resolve, sep } from "node:path";
import { fromHtml } from "hast-util-from-html";

// The generated Astro runtime can live outside the author's project directory.
declare const __BRANDTREE_PUBLIC_DIR__: string;

export function readClearspaceViewBox(src: string) {
  const path = src.split(/[?#]/)[0]!;
  if (!/^\/(?!\/).*\.svg$/i.test(path))
    throw new Error(
      `LogoClearspace: provide a local public SVG for ${src}, or supply explicit dimensions.`,
    );
  try {
    const root = realpathSync(
      typeof __BRANDTREE_PUBLIC_DIR__ === "string"
        ? __BRANDTREE_PUBLIC_DIR__
        : resolve("public"),
    );
    const filename = realpathSync(
      resolve(root, "." + decodeURIComponent(path)),
    );
    if (!filename.startsWith(root + sep))
      throw new Error("Outside public directory");
    const doc = fromHtml(readFileSync(filename, "utf8"), { fragment: true });
    const svg = doc.children.find(
      (node) => node.type === "element" && node.tagName === "svg",
    );
    const box = svg?.type === "element" ? svg.properties.viewBox : undefined;
    return String(box ?? "")
      .trim()
      .split(/[\s,]+/)
      .map(Number);
  } catch {
    throw new Error(
      `LogoClearspace: cannot read ${src} from the public directory.`,
    );
  }
}
