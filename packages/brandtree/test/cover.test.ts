import { expect, it } from "vitest";
import fixture from "../../../apps/sandbox/brandtree.config";
import { resolveCover, resolveIndexCover } from "../src/brand/cover";
import { brandtreeConfigSchema, pageMetaSchema } from "../src/core/schema";

const { brand } = brandtreeConfigSchema.parse(fixture);
const page = {
  meta: pageMetaSchema.parse({}),
  source: { name: "docs", ref: "logo.mdx" },
};

it("chooses readable text only when the author omits the foreground", () => {
  const cover = { background: "black" };
  expect(resolveCover(brand, page, cover).colors?.color).toBe("white");

  const result = resolveCover(brand, page, { ...cover, foreground: "black" });
  expect(result.colors?.color).toBe("black");
  expect(result.diagnostics).toMatchObject([
    { severity: "warning", schemaPath: "cover.foreground" },
  ]);
});

it("leaves the background to CSS for a foreground-only cover", () => {
  expect(resolveCover(brand, page, { foreground: "white" }).colors).toEqual({
    color: "white",
  });
});

it("warns and leaves unknown palette shades to CSS", () => {
  const result = resolveCover(brand, page, { background: "missing-500" });
  expect(result.colors).toBeUndefined();
  expect(result.diagnostics).toMatchObject([
    { severity: "warning", schemaPath: "cover.background" },
  ]);
});

it("keeps index text paired with the accent unless a color is overridden", () => {
  expect(resolveIndexCover(brand, "dark")).toMatchObject({
    background: "var(--accent)",
    color: "var(--accent-foreground)",
  });
  const fixed = {
    ...brand,
    indexCover: { background: "white", foreground: "neutral-950" },
  };
  for (const mode of ["light", "dark"] as const) {
    expect(resolveIndexCover(fixed, mode)).toEqual({
      background: "white",
      color: "var(--color-neutral-950)",
      on: "light",
    });
  }
  const partial = {
    ...brand,
    indexCover: {
      light: { foreground: "black" },
      dark: { background: "white" },
    },
  };
  expect(resolveIndexCover(partial, "light")).toMatchObject({
    background: "var(--accent)",
    color: "black",
  });
  expect(resolveIndexCover(partial, "dark")).toEqual({
    background: "white",
    color: "black",
    on: "light",
  });
});
