import { fileURLToPath } from "node:url";
import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { schemeRoles } from "brandtree/brand";
import type { Mode } from "../src/Editor";
import { Theme } from "../src/Theme";
import type { Config } from "../src/config";
import { loadEditor } from "../src/source";

// Render all groups together, including those collapsed on initial load.
vi.mock("../src/PanelSection", () => ({
  default: ({ children }: { children: ReactNode }) => children,
}));

const project = fileURLToPath(new URL("../../../apps/web/", import.meta.url));

function render(config: Config, mode: Mode) {
  return renderToStaticMarkup(
    createElement(Theme, {
      mode,
      controls: {
        config,
        initial: config,
        changes: [],
        edit: vi.fn(),
        artwork: {},
      },
    }),
  );
}

describe("theme settings", () => {
  it.each(["light", "dark"] as const)(
    "exposes each %s role exactly once and keeps primary first",
    async (mode) => {
      const { initial } = await loadEditor(project);
      const html = render(initial, mode);
      const paths = Array.from(
        html.matchAll(/title="(brand\.theme\.(?:light|dark)\.[^"]+)"/g),
        ([, path]) => path,
      );
      expect(html).toContain('aria-label="Primary foreground"');
      expect(html).toContain('aria-label="Sidebar focus ring"');
      expect(html).toContain('aria-label="Chart color 1"');
      const prefix = `brand.theme.${mode}.`;
      expect(paths.slice(0, 2)).toEqual([
        prefix + "primary",
        prefix + "primaryForeground",
      ]);
      expect(paths.sort()).toEqual(
        schemeRoles.map((role) => prefix + role).sort(),
      );
    },
  );

  it("grades each foreground and background pair unless its colors depend on the surface", async () => {
    const { initial } = await loadEditor(project);
    const { brand } = initial;
    const family = brand.colors.palette[0];
    for (const role of schemeRoles) {
      brand.theme.light[role] = /foreground$/i.test(role) ? "black" : "white";
    }
    const pairCount = schemeRoles.filter((role) =>
      /foreground$/i.test(role),
    ).length;
    expect(render(initial, "light").match(/21\.00:1 · AAA/g)).toHaveLength(
      pairCount,
    );

    family.shades[500] = { space: "oklch", l: 0, c: 0, h: 0, alpha: 0.5 };
    brand.theme.light.primaryForeground = `${family.id}-500`;
    const html = render(initial, "light");
    expect(html).toContain("Contrast depends on the surface");
    expect(html.match(/21\.00:1 · AAA/g)).toHaveLength(pairCount - 1);
  });
});
