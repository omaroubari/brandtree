import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { createProcessor } from "@mdx-js/mdx";
import { gfmToMarkdown } from "mdast-util-gfm";
import { toMarkdown } from "mdast-util-to-markdown";
import remarkFrontmatter from "remark-frontmatter";
import { visit } from "unist-util-visit";

const parser = createProcessor({ remarkPlugins: [remarkFrontmatter] });

function expression(node, name) {
  const attribute = node.attributes.find((item) => item.name === name);
  return attribute?.value?.data?.estree?.body[0]?.expression;
}

// Read static table data without executing JavaScript from the docs.
function literal(node) {
  if (node?.type === "Literal") return node.value;
  if (node?.type !== "ObjectExpression")
    throw new Error("Expected a literal TypeTable object");
  return Object.fromEntries(
    node.properties.map((property) => {
      if (property.type !== "Property" || property.computed)
        throw new Error("Expected a static TypeTable key");
      return [property.key.name ?? property.key.value, literal(property.value)];
    }),
  );
}

function renderTable(node) {
  const text = (value) => ({ type: "text", value });
  const code = (value) =>
    value == null ? text("—") : { type: "inlineCode", value: String(value) };
  const rows = [
    ["Property", "Type", "Required", "Default", "Description"].map(text),
  ];
  for (const [name, field] of Object.entries(
    literal(expression(node, "type")),
  )) {
    rows.push([
      code(name),
      code(field.type),
      text(field.required ? "Yes" : "No"),
      code(field.default),
      text(field.description ?? ""),
    ]);
  }
  return toMarkdown(
    {
      type: "table",
      children: rows.map((cells) => ({
        type: "tableRow",
        children: cells.map((cell) => ({
          type: "tableCell",
          children: [cell],
        })),
      })),
    },
    { extensions: [gfmToMarkdown({ tablePipeAlign: false })] },
  ).trimEnd();
}

export function transformDoc(source, file) {
  const tree = parser.parse({ value: source, path: file });
  const snippets = new Map();
  const edits = [];
  visit(tree, "mdxjsEsm", (node) => {
    for (const statement of node.data.estree.body) {
      if (
        statement.type !== "ImportDeclaration" ||
        !statement.source.value.endsWith(".mdx?raw")
      )
        continue;
      const [binding] = statement.specifiers;
      if (
        binding?.type !== "ImportDefaultSpecifier" ||
        statement.specifiers.length !== 1
      )
        throw new Error("Expected a default snippet import");
      const path = resolve(dirname(file), statement.source.value.slice(0, -4));
      snippets.set(binding.local.name, readFileSync(path, "utf8").trimEnd());
      const { start, end } = statement;
      const whitespace = source.slice(end).match(/^\s*/)[0];
      edits.push({ start, end: end + whitespace.length, value: "" });
    }
  });

  visit(tree, "mdxJsxFlowElement", (node) => {
    let value;
    if (node.name === "ComponentPreview") {
      const name = expression(node, "code")?.name;
      if (!snippets.has(name))
        throw new Error(`Unknown preview snippet: ${name}`);
      value = toMarkdown({
        type: "code",
        lang: "mdx",
        value: snippets.get(name),
      }).trimEnd();
    } else if (node.name === "TypeTable") {
      value = renderTable(node);
    } else return;
    edits.push({
      start: node.position.start.offset,
      end: node.position.end.offset,
      value,
    });
  });

  // Work backwards so earlier offsets stay valid and untouched MDX stays verbatim.
  for (const { start, end, value } of edits.sort((a, b) => b.start - a.start)) {
    source = source.slice(0, start) + value + source.slice(end);
  }
  return source;
}

export function buildDocs(input, output) {
  for (const path of readdirSync(input, { recursive: true })) {
    if (!path.endsWith(".mdx")) continue;
    const file = join(input, path);
    const target = join(output, path);
    mkdirSync(dirname(target), { recursive: true });
    try {
      writeFileSync(target, transformDoc(readFileSync(file, "utf8"), file));
    } catch (cause) {
      throw new Error(`Failed to package ${file}`, { cause });
    }
  }
}
