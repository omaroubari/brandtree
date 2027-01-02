import { readFileSync, realpathSync } from "node:fs";
import { resolve, sep } from "node:path";
import { z } from "zod";
import { fromHtml } from "hast-util-from-html";

// The generated Astro runtime can live outside the author's project directory.
declare const __BRANDTREE_PUBLIC_DIR__: string;

export const viewBox = z.tuple([
  z.number(),
  z.number(),
  z.number().positive(),
  z.number().positive(),
]);

// One diagram unit is 1% of the artwork width. The origin does not affect lengths.
export function normalizeViewBox([, , sourceWidth, sourceHeight]: z.output<
  typeof viewBox
>) {
  const width = 100;
  return {
    width,
    height: (sourceHeight * width) / sourceWidth,
    scale: width / sourceWidth,
  };
}

export function readSvgViewBox(src: string) {
  const path = src.split(/[?#]/)[0]!;
  if (!/^\/(?!\/).*\.svg$/i.test(path)) return undefined;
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
    return undefined;
  }
}
