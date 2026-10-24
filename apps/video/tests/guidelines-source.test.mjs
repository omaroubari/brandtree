import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { readGuidelines } from "../scripts/guidelines.mjs";

test("guidelines preview reads ordered MDX navigation and plain-text section introductions", async (t) => {
  const directory = await mkdtemp(join(tmpdir(), "video-guidelines-"));
  t.after(() => rm(directory, { recursive: true, force: true }));
  await mkdir(join(directory, "03-logo"));
  await Promise.all([
    writeFile(
      join(directory, "01-brand.mdx"),
      '---\ntitle: "The Brand"\n---\n',
    ),
    writeFile(join(directory, "03-logo/index.mdx"), "---\ntitle: Logo\n---\n"),
    writeFile(join(directory, "meta.ts"), "// Not a numbered page"),
    writeFile(
      join(directory, "04-colour.mdx"),
      "---\ntitle: Colour\ndescription: Our shared palette.\n---\n\n## Primary colours\n\nA paragraph that wraps\nacross two lines.\n\n<ColorPalette />\n\n## Palette\n\n<ColorScale />\n",
    ),
  ]);
  const page = await readGuidelines(join(directory, "04-colour.mdx"));
  assert.equal(page.title, "Colour");
  assert.equal(page.description, "Our shared palette.");
  assert.deepEqual(page.navigation, [
    { number: "01", title: "The Brand" },
    { number: "03", title: "Logo" },
    { number: "04", title: "Colour" },
  ]);
  assert.deepEqual(page.sections, [
    {
      title: "Primary colours",
      text: "A paragraph that wraps across two lines.",
    },
    { title: "Palette", text: "" },
  ]);
});

test("guidelines preview rejects missing metadata instead of inventing client copy", async (t) => {
  const directory = await mkdtemp(join(tmpdir(), "video-guidelines-"));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const page = join(directory, "01-colour.mdx");
  await writeFile(page, "---\ntitle: Colour\n---\n");
  await assert.rejects(readGuidelines(page), /one-line description/);
});
