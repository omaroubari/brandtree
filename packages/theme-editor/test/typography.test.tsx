import { fileURLToPath } from "node:url";
import type { ComponentProps } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { Fonts, Typography } from "../src/Typography";
import { fields, pathLabel, type Config } from "../src/config";
import type { Controls } from "../src/Editor";
import { loadEditor } from "../src/source";

// Include fields behind disclosures while exercising the real UI controls.
vi.mock("../src/PanelSection", async (importOriginal) => {
  const { default: Section } =
    await importOriginal<typeof import("../src/PanelSection")>();
  return {
    default: (props: ComponentProps<typeof Section>) => (
      <Section {...props} defaultOpen />
    ),
  };
});

async function example(project: string) {
  const { initial } = await loadEditor(
    fileURLToPath(new URL(`../../../apps/${project}/`, import.meta.url)),
  );
  return initial;
}

function render(config: Config) {
  const controls: Controls = {
    artwork: {},
    initial: config,
    config,
    changes: [],
    edit: () => undefined,
  };
  return renderToStaticMarkup(
    <>
      <Typography controls={controls} />
      <Fonts controls={controls} />
    </>,
  );
}

describe("typography panels", () => {
  it.each(["web", "docs", "sandbox"])(
    "maps the authored settings in %s and protects stable identifiers",
    async (project) => {
      const config = await example(project);
      const markup = render(config);
      const settings = [
        ...fields(config.brand.typography, ["brand", "typography"]),
        ...fields(config.fonts, ["fonts"]),
      ];
      for (const { path } of settings) {
        const name = pathLabel(path);
        const fixed =
          (path[0] === "brand" && path.at(-1) === "id") ||
          (path[2] === "weights" && path.at(-1) === "weight") ||
          path[2] === "cssVariable" ||
          path[2] === "provider";
        expect(markup.includes(`aria-label="${name}"`), name).toBe(!fixed);
        if (fixed) expect(markup.includes(`title="${name}"`), name).toBe(true);
      }
    },
  );

  it("finds exact font references in base and localized stacks, including var() fallbacks", async () => {
    const config = await example("web");
    config.brand.typography.display = "var( --font-brand , serif )";
    config.brand.typography.mono = "var(--font-brand-extra)";
    const markup = render(config);
    expect(markup).toContain("Display, Text");
    expect(markup).not.toContain("Display, Text, Mono");
    expect(markup).toContain("Display (ar), Text (ar)");
  });

  it("keeps sample styles inside their CSS declarations", async () => {
    const config = await example("web");
    const style = config.brand.typography.scale[0];
    style.sample = "Unbroken sample";
    style.size = "40px;position:fixed";
    const markup = render(config);
    expect(markup).toContain(">Unbroken sample</span>");
    expect(markup).not.toContain("font-size:40px;position:fixed");
  });
});
