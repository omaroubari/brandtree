import { expect, it } from "vitest";
import fixture from "../../../apps/sandbox/brandtree.config";
import { brandSchema } from "../src/brand/schema";
import { resolveColorScale } from "../src/brand/selections";

const brand = brandSchema.parse(fixture.brand);

it("aligns sparse inline families by numeric stop without adding palette stops", () => {
  const families = [
    { name: "Ocean", shades: { 1000: "navy", 20: "aliceblue" } },
    { name: "Forest", shades: { 20: "mintcream", 125: "seagreen" } },
  ] as const;
  const { steps, rows } = resolveColorScale({ brand, families });
  expect(steps).toEqual([20, 125, 1000]);
  expect(rows.map((row) => steps.map((step) => row.shades.get(step)))).toEqual([
    ["aliceblue", undefined, "navy"],
    ["mintcream", "seagreen", undefined],
  ]);
});

it("rejects the old filter instead of silently showing the whole palette", () => {
  const legacy = { brand, only: ["neutral"] };
  expect(() => resolveColorScale(legacy)).toThrow(/families/);
});
