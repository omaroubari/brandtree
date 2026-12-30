import {
  mkdtempSync,
  mkdirSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { expect, it } from "vitest";
import { previewAssets } from "../src/preview-assets";
import { loadEditor } from "../src/source";

const web = fileURLToPath(new URL("../../../apps/web/", import.meta.url));

it("embeds configured logo artwork, favicons and local font variables", async () => {
  const { initial } = await loadEditor(web);
  const { artwork, fontStyles } = previewAssets(web, initial);
  const { logotype, brandmark, favicon } = initial.brand.logo;
  for (const path of [
    logotype.onLight,
    logotype.onDark,
    brandmark.onLight,
    brandmark.onDark,
    favicon!,
  ]) {
    expect(artwork[path]).toMatch(/^data:image\/svg\+xml;base64,/);
  }
  for (const font of initial.fonts!) {
    expect(fontStyles).toContain(font.cssVariable);
  }
  expect(fontStyles).toContain("font-weight: 100 900");
});

it("ignores missing and external references and skips unavailable font sources", async () => {
  const temp = mkdtempSync(join(tmpdir(), "brandtree-preview-"));
  const project = join(temp, "project");
  try {
    mkdirSync(join(project, "public"), { recursive: true });
    writeFileSync(join(temp, "external.svg"), "<svg/>");
    symlinkSync(join(temp, "external.svg"), join(project, "public/logo.svg"));
    writeFileSync(join(project, "font.woff2"), "font");
    const { initial } = await loadEditor(web);
    initial.brand.logo.logotype.onLight = "/logo.svg";
    initial.brand.logo.logotype.onDark = "/%2e%2e/%2e%2e/external.svg";
    initial.brand.logo.brandmark.onLight = "https://example.com/mark.svg";
    initial.brand.logo.brandmark.onDark = "//example.com/mark.svg";
    initial.brand.logo.favicon = "/missing.svg";
    initial.fonts = [
      {
        provider: "local",
        name: "Example",
        cssVariable: "--example",
        options: { variants: [{ src: ["./missing.woff2", "./font.woff2"] }] },
      },
    ];
    const { artwork, fontStyles } = previewAssets(project, initial);
    expect(artwork).toEqual({});
    expect(fontStyles).toContain("data:font/woff2;base64,Zm9udA==");
    expect(fontStyles).toContain("--example:");
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
});
