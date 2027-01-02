import { fileURLToPath } from "node:url";
import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import { Locales, LocaleOverrides } from "../src/Locales";
import type { Config } from "../src/config";
import { loadEditor } from "../src/source";

// Inspect every control, including groups that would initially be collapsed.
vi.mock("../src/PanelSection", () => ({
  default: ({ children }: { children: ReactNode }) => children,
}));

const project = fileURLToPath(new URL("../../../apps/web/", import.meta.url));

function render(panel: typeof Locales, config: Config) {
  return renderToStaticMarkup(
    createElement(panel, {
      controls: {
        config,
        initial: config,
        artwork: {},
        changes: [],
        edit: vi.fn(),
      },
    }),
  );
}

it("matches translation sources by ID and weight but edits by authored index", async () => {
  const { initial } = await loadEditor(project);
  const { brand } = structuredClone(initial);
  const palette = brand.colors.palette[1];
  const weight = brand.typography.weights[1];
  palette.name = "Second palette";
  weight.name = "Second weight";
  delete brand.contact.address;
  brand.localeOverrides = {
    ar: {
      colors: { palette: [{ id: palette.id, name: "لون" }] },
      typography: { weights: [{ weight: weight.weight, name: "وزن" }] },
      contact: { address: ["عنوان"] },
    },
  };
  const html = render(LocaleOverrides, { ...initial, brand });
  expect(html).toContain("Second palette");
  expect(html).toContain("Second weight");
  expect(
    Array.from(
      html.matchAll(/aria-label="(brand\.localeOverrides\.[^"]+)"/g),
      ([, path]) => path,
    ),
  ).toEqual([
    "brand.localeOverrides.ar.colors.palette[0].name",
    "brand.localeOverrides.ar.typography.weights[0].name",
    "brand.localeOverrides.ar.contact.address[0]",
  ]);
});

it("uses resolved routing defaults in examples but edits only authored keys", async () => {
  const { initial } = await loadEditor(project);
  const html = render(Locales, {
    ...initial,
    basePath: "docs/",
    i18n: {
      locales: initial.i18n!.locales,
      parser: "dot",
      fallbackLocale: null,
    },
  });
  expect(html).toContain("guide.ar.mdx");
  expect(html).toContain("/docs/ar/guide");
  expect(html).toContain("/docs/guide");
  expect(html).toContain('aria-label="i18n.fallbackLocale"');
  expect(html).not.toContain('aria-label="i18n.hideDefaultLocalePrefix"');
  expect(html).not.toContain('aria-label="i18n.locales[0].code"');
});
