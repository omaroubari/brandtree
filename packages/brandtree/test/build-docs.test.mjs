import { expect, test } from "vitest";
import { transformDoc } from "../scripts/build-docs.mjs";
import { fileURLToPath } from "node:url";

const file = fileURLToPath(
  new URL("../../../apps/docs/docs/components/example.mdx", import.meta.url),
);

test("replaces repeated previews and leaves fenced source examples alone", () => {
  const example = "```mdx\n<ComponentPreview code={missing} />\n```";
  const result = transformDoc(
    `import sample from "../../snippets/color-palette.mdx?raw";

<ComponentPreview code={sample} />

${example}

<ComponentPreview
  code={sample}
/>`,
    file,
  );
  const block = "```mdx\n<ColorPalette />\n```";
  expect(result).toBe([block, example, block].join("\n\n"));
});

test("fails on unresolved previews and missing files", () => {
  expect(() =>
    transformDoc("<ComponentPreview code={unknown} />", file),
  ).toThrow(/unknown/i);
  expect(() =>
    transformDoc('import sample from "../../snippets/missing.mdx?raw";', file),
  ).toThrow(/missing.mdx/);
});

test("rejects dynamic table data instead of executing it", () => {
  expect(() => transformDoc("<TypeTable type={getFields()} />", file)).toThrow(
    /literal TypeTable/,
  );
});
