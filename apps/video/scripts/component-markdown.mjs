import { readFile, mkdtemp, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, resolve } from "node:path";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { createJiti } from "jiti";

/** Run the product's actual semantic swatch renderer offline, before Remotion. */
export async function createComponentMarkdownRenderer() {
  const requireFramework = createRequire(import.meta.resolve("brandtree"));
  const requireAstro = createRequire(
    requireFramework.resolve("astro/package.json"),
  );
  const [{ transform }, { experimental_AstroContainer: AstroContainer }] =
    await Promise.all([
      import(pathToFileURL(requireAstro.resolve("@astrojs/compiler-rs")).href),
      import(pathToFileURL(requireFramework.resolve("astro/container")).href),
    ]);
  const framework = resolve(
    dirname(requireFramework.resolve("brandtree")),
    "..",
  );
  const directory = await mkdtemp(
    resolve(tmpdir(), "brandtree-video-markdown-"),
  );
  const jiti = createJiti(import.meta.url);
  try {
    for (const name of ["Table", "ColorSwatch"]) {
      const filename = resolve(
        framework,
        "src/markdown/components",
        `${name}.astro`,
      );
      const { code } = await transform(await readFile(filename, "utf8"), {
        filename,
        internalURL: "astro/compiler-runtime",
      });
      // These static components have no hydrated islands or hoisted scripts.
      // The standalone container does not use the compiler's legacy metadata export.
      const standalone = code
        .replace(/, createMetadata as \$\$createMetadata/, "")
        .replace(
          /export const \$\$metadata = \$\$createMetadata\([\s\S]*?\n\}\);/,
          "",
        );
      const rewritten = standalone.replace(
        /(from\s+["'])([^"']+)(["'])/g,
        (match, prefix, specifier, suffix) => {
          if (specifier === "./Table.astro")
            return `${prefix}./Table.ts${suffix}`;
          if (specifier.startsWith("."))
            return `${prefix}${resolve(dirname(filename), specifier)}${suffix}`;
          if (specifier.startsWith("astro/"))
            return `${prefix}${requireFramework.resolve(specifier)}${suffix}`;
          return match;
        },
      );
      await writeFile(resolve(directory, `${name}.ts`), rewritten);
    }
    const { default: Swatch } = await jiti.import(
      resolve(directory, "ColorSwatch.ts"),
    );
    const { htmlToMarkdown } = await jiti.import(
      resolve(framework, "src/markdown/html.ts"),
    );
    const container = await AstroContainer.create();
    return {
      async render(brand, ui, color) {
        const html = await container.renderToString(Swatch, {
          props: { brand, ui, color },
        });
        return htmlToMarkdown(html, brand.meta.url);
      },
      dispose: () => rm(directory, { recursive: true, force: true }),
    };
  } catch (error) {
    await rm(directory, { recursive: true, force: true });
    throw error;
  }
}
