import { readFile, readdir } from "node:fs/promises";
import { dirname, join } from "node:path";

// The preview reads plain-text metadata and introductory paragraphs, not MDX markup.
function metadata(mdx, key) {
  const frontmatter = mdx.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  const value = frontmatter?.[1].match(new RegExp(`^${key}: (.+)$`, "m"))?.[1];
  if (!value) throw new Error(`Guidelines source needs a one-line ${key}`);
  return value.trim().replace(/^(["'])(.*)\1$/, "$2");
}

export async function readGuidelines(pagePath) {
  const mdx = await readFile(pagePath, "utf8");
  const directory = dirname(pagePath);
  const entries = await readdir(directory, { withFileTypes: true });
  const navigation = await Promise.all(
    entries
      .filter(
        (entry) =>
          /^\d+-/.test(entry.name) &&
          (entry.isDirectory() || entry.name.endsWith(".mdx")),
      )
      .sort((a, b) => a.name.localeCompare(b.name))
      .map(async (entry) => {
        const content = await readFile(
          join(
            directory,
            entry.name,
            ...(entry.isDirectory() ? ["index.mdx"] : []),
          ),
          "utf8",
        );
        return {
          number: entry.name.match(/^(\d+)-/)[1],
          title: metadata(content, "title"),
        };
      }),
  );
  const sections = mdx
    .split(/^## /m)
    .slice(1)
    .map((section) => {
      const [title, ...body] = section.split("\n");
      const firstParagraph = body
        .join("\n")
        .trim()
        .split(/\n\s*\n/)[0];
      return {
        title: title.trim(),
        text: firstParagraph.startsWith("<")
          ? ""
          : firstParagraph.replace(/\s+/g, " ").trim(),
      };
    });
  return {
    title: metadata(mdx, "title"),
    description: metadata(mdx, "description"),
    navigation,
    sections,
  };
}
