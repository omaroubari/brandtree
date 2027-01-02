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

/** Read the small set of logo exhibits used in the film; never evaluate MDX expressions. */
export async function readAuthoringPage(path, usagePath) {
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
  const parseSection = (section) => {
    const [title, ...body] = section.split("\n");
    const text = body.join("\n").trim();
    const component = text.search(
      /<(?:Figure|Panel|LogoClearspace|LogoColorways|SpecList)\b/,
    );
    if (component < 0)
      throw new Error(`Unsupported authoring exhibit: ${title}`);
    const result = {
      title: title.trim(),
      paragraphs: text
        .slice(0, component)
        .trim()
        .split(/\n\s*\n/)
        .filter(Boolean)
        .map((paragraph) => paragraph.replace(/\s+/g, " ")),
    };
    if (text.includes("<LogoClearspace"))
      return { ...result, kind: "clearspace" };
    if (text.includes("<LogoColorways"))
      return { ...result, kind: "colorways" };
    if (text.includes("<SpecList")) {
      // Read the authored string pairs, without executing the MDX's JSX expression.
      const items = Array.from(
        text.matchAll(/\{\s*term:\s*"([^"]+)",\s*value:\s*"([^"]+)"/g),
        (match) => ({ term: match[1], value: match[2] }),
      );
      if (!items.length)
        throw new Error(`Authoring SpecList needs string pairs in ${title}`);
      return { ...result, kind: "specs", items };
    }
    const panel = text.match(
      /<Panel\b([^>]*)>\s*<Logo\b([^>]*)\/?>\s*<\/Panel>/,
    );
    if (
      !panel ||
      (attribute(panel[2], "src") ?? attribute(panel[2], "mark")) !== "logotype"
    ) {
      throw new Error(`Authoring exhibit expects a logotype Panel in ${title}`);
    }
    return {
      ...result,
      kind: "logo",
      panel: {
        bg:
          attribute(panel[1], "bg") ??
          panel[1].match(/background:\s*"var\(--color-([\w-]+)\)"/)?.[1],
        ratio: attribute(panel[1], "ratio") ?? "16 / 9",
        onDark: attribute(panel[2], "on") === "dark",
        width:
          attribute(panel[2], "width") ??
          panel[2].match(/width:\s*"([^"]+)"/)?.[1] ??
          "66%",
      },
    };
  };
  const sections = mdx
    .split(/^### /m)
    .slice(1)
    .filter((section) => !section.includes("<ConstructionGrid"))
    .map(parseSection);
  let source = mdx.trimEnd();
  if (usagePath) {
    const usage = await readFile(usagePath, "utf8");
    const group = metadata(usage, "title");
    const selected = usage
      .split(/^###? /m)
      .slice(1)
      .filter((section) =>
        /<(?:LogoClearspace|LogoColorways|SpecList)\b/.test(section),
      );
    if (!selected.length)
      throw new Error("Usage source has no supported logo exhibits");
    const extra = selected.map(parseSection);
    extra[0].group = group;
    sections.push(...extra);
    source += `\n\n## ${group}\n\n${selected.map((section) => `### ${section.trim()}`).join("\n\n")}`;
  }
  if (!sections.length)
    throw new Error("Authoring page needs Logotype sections");
  return {
    filename: basename(path),
    source,
    title: metadata(mdx, "title"),
    description: metadata(mdx, "description"),
    heading: mdx.match(/^## (.+)$/m)?.[1] ?? metadata(mdx, "title"),
    eyebrow,
    sections,
  };
}
