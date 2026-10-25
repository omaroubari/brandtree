import { readFile } from "node:fs/promises";
import { basename, dirname, resolve } from "node:path";

const metadata = (mdx, key) => {
  const value = mdx
    .match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1]
    .match(new RegExp(`^${key}: (.+)$`, "m"))?.[1];
  if (!value) throw new Error(`Authoring page needs a one-line ${key}`);
  return value.trim().replace(/^(["'])(.*)\1$/, "$2");
};
const attribute = (tag, name) =>
  tag.match(new RegExp(`\\b${name}="([^"]+)"`))?.[1];

/** Read this exhibit's plain prose and Panel/Logo pairs; never evaluate arbitrary MDX. */
export async function readAuthoringPage(path) {
  const mdx = await readFile(path, "utf8");
  let eyebrow;
  try {
    eyebrow = metadata(
      await readFile(resolve(dirname(path), "index.mdx"), "utf8"),
      "title",
    );
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
  const sections = mdx
    .split(/^### /m)
    .slice(1)
    .map((section) => {
      const [title, ...body] = section.split("\n");
      const text = body.join("\n").trim();
      const panel = text.match(
        /<Panel\b([^>]*)>\s*<Logo\b([^>]*)\/?>\s*<\/Panel>/,
      );
      if (!panel || attribute(panel[2], "mark") !== "logotype") {
        throw new Error(
          `Authoring exhibit expects a logotype Panel in ${title}`,
        );
      }
      return {
        title: title.trim(),
        paragraphs: text
          .slice(0, panel.index)
          .trim()
          .split(/\n\s*\n/)
          .filter(Boolean)
          .map((paragraph) => paragraph.replace(/\s+/g, " ")),
        panel: {
          bg: attribute(panel[1], "bg"),
          ratio: attribute(panel[1], "ratio") ?? "16 / 9",
          onDark: attribute(panel[2], "on") === "dark",
          width: attribute(panel[2], "width") ?? "66%",
        },
      };
    });
  if (!sections.length)
    throw new Error("Authoring page needs Logotype sections");
  return {
    filename: basename(path),
    source: mdx.trimEnd(),
    title: metadata(mdx, "title"),
    description: metadata(mdx, "description"),
    heading: mdx.match(/^## (.+)$/m)?.[1] ?? metadata(mdx, "title"),
    eyebrow,
    sections,
  };
}
