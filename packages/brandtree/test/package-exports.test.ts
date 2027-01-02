import { execFileSync } from "node:child_process";
import {
  copyFileSync,
  mkdtempSync,
  mkdirSync,
  existsSync,
  readdirSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { expect, inject, onTestFinished, test } from "vitest";

const root = fileURLToPath(new URL("../", import.meta.url));
const manifest = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));

function unpackBrandtree({ withDependencies = false } = {}) {
  const directory = mkdtempSync(join(tmpdir(), "brandtree-consumer-"));
  onTestFinished(() => rmSync(directory, { recursive: true, force: true }));
  const installed = join(directory, "node_modules/brandtree");
  mkdirSync(installed, { recursive: true });
  execFileSync("tar", [
    "-xzf",
    inject("brandtreeTarball"),
    "-C",
    installed,
    "--strip-components=1",
  ]);
  if (withDependencies) {
    // Reuse installed dependencies while loading Brandtree only from the archive.
    symlinkSync(
      join(root, "node_modules"),
      join(installed, "node_modules"),
      "dir",
    );
  }
  return { directory, installed };
}

test("the packed npm listing links to Brandtree and matches both READMEs", () => {
  const { installed } = unpackBrandtree();
  const metadata = JSON.parse(
    readFileSync(join(installed, "package.json"), "utf8"),
  );
  const readme = readFileSync(join(installed, "README.md"), "utf8");
  expect(metadata.homepage).toBe("https://brandtree.dev");
  const repoReadme = readFileSync(join(root, "../../README.md"), "utf8");
  expect(repoReadme.replace(/\s+/g, " ")).toContain(metadata.description);
  expect(readme.replace(/\s+/g, " ")).toContain(metadata.description);
});

test("the packed CLI ships its launcher and runs the compiled entry", () => {
  const { directory, installed } = unpackBrandtree({ withDependencies: true });
  const entry = manifest.bin.brandtree.replace(/^\.\//, "");
  expect(entry.startsWith("dist/")).toBe(false);
  expect(existsSync(join(installed, "dist/cli/index.js"))).toBe(true);
  expect(
    execFileSync(process.execPath, [join(installed, entry), "--version"], {
      cwd: directory,
      encoding: "utf8",
    }).trim(),
  ).toBe(manifest.version);
});

test("the CLI runs from source before compiled output exists", () => {
  const directory = mkdtempSync(join(tmpdir(), "brandtree-source-cli-"));
  try {
    mkdirSync(join(directory, "bin"));
    const launcher = join(directory, manifest.bin.brandtree);
    copyFileSync(join(root, manifest.bin.brandtree), launcher);
    symlinkSync(join(root, "src"), join(directory, "src"), "dir");
    expect(
      execFileSync(process.execPath, [launcher, "--version"], {
        cwd: directory,
        encoding: "utf8",
      }).trim(),
    ).toBe(manifest.version);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test("the source API loads through the config loader", () => {
  const output = execFileSync(
    process.execPath,
    [
      "--input-type=module",
      "-e",
      `
    import { createJiti } from 'jiti';
    const { defineConfig, defineMeta } = await createJiti(import.meta.url).import('brandtree');
    if (typeof defineConfig !== 'function' || typeof defineMeta !== 'function') process.exit(1);
    console.log('resolved');
  `,
    ],
    { cwd: root, encoding: "utf8" },
  );
  expect(output.trim()).toBe("resolved");
});

test("public API declarations resolve outside the workspace", () => {
  const { directory } = unpackBrandtree({ withDependencies: true });
  writeFileSync(join(directory, "package.json"), '{"type":"module"}');
  writeFileSync(
    join(directory, "index.ts"),
    `
      import { defineConfig, BrandtreeError, type Diagnostic, type DiagnosticSeverity, type BrandtreeConfigInput } from 'brandtree';
      const severity: DiagnosticSeverity = 'warning';
      const diagnostic: Diagnostic = { code: 'EXAMPLE', severity, message: 'Example' };
      new BrandtreeError(diagnostic);
      const configure: typeof defineConfig = defineConfig;
      declare const input: BrandtreeConfigInput;
      configure(input);
      // @ts-expect-error Configuration requires authored brand data.
      configure({});
    `,
  );
  execFileSync(
    process.execPath,
    [
      fileURLToPath(
        new URL("../../../node_modules/typescript/bin/tsc", import.meta.url),
      ),
      "--noEmit",
      "--strict",
      "--module",
      "ESNext",
      "--moduleResolution",
      "Bundler",
      "--target",
      "ES2022",
      "index.ts",
    ],
    // This runs a full declaration check, which can exceed 5s on CI runners.
    { cwd: directory, encoding: "utf8", stdio: "inherit", timeout: 25_000 },
  );
}, 30_000);

test("a standalone consumer can read packaged guides and preview snippets", () => {
  const { directory, installed } = unpackBrandtree();
  const consumer = createRequire(join(directory, "index.cjs"));
  const readDoc = (path: string) =>
    readFileSync(consumer.resolve(`brandtree/docs/${path}`), "utf8");
  expect(readDoc("authoring.mdx")).toContain("Pages and MDX");
  expect(readDoc("components/index.mdx")).toContain("title: Components");
  expect(readDoc("configuration.mdx")).toContain(
    "| `brand` | `BrandConfig` | Yes |",
  );
  const palette = readDoc("components/color-palette.mdx");
  expect(palette).toContain(
    '```mdx\n<ColorPalette category="secondary" />\n```',
  );
  expect(palette).toContain(
    '| `category` | `"primary" \\| "secondary"` | No |',
  );
  expect(palette).toContain("| `print` | `boolean` | No | `true` | Show CMYK");
  expect(existsSync(join(installed, "dist/snippets"))).toBe(false);
  for (const path of readdirSync(join(root, "../../apps/docs/docs"), {
    encoding: "utf8",
    recursive: true,
  })) {
    if (path.endsWith(".mdx"))
      expect(readDoc(path)).not.toMatch(
        /<ComponentPreview\b|<TypeTable\b|\.mdx\?raw/,
      );
  }
});
