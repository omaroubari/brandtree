import { expect, it } from "vitest";
import config from "../../../apps/sandbox/brandtree.config";
import { brandSchema } from "../src/brand/schema";
import {
  resolveClearspace,
  type ClearspaceProps,
} from "../src/components/content/clearspace";
import { EN_UI, resolveUIStrings } from "../src/core/i18n-ui";

const brand = brandSchema.parse(config.brand);
const props: ClearspaceProps = {
  brand,
  ui: EN_UI,
  viewBox: [0, 0, 200, 50],
  units: { X: 10 },
};

it("uses the same percentage of logo width on all four sides", () => {
  const diagram = resolveClearspace(props);
  expect(diagram).toMatchObject({
    width: 100,
    height: 25,
    top: 10,
    right: 10,
    bottom: 10,
    left: 10,
  });
  expect(diagram.references[0]?.dimension).toBe("10% of the logo’s width");
});

it("scales a measured distance once and keeps physical sides in RTL", () => {
  const diagram = resolveClearspace({
    ...props,
    ui: resolveUIStrings("ar", { defaultLocale: "en" }),
    // A 3–4–5 diagonal is 2.5% of the 200-unit artwork width.
    units: { X: { size: 10 }, Y: { from: [1, 2], to: [4, 6] } },
    space: { top: "0X", right: "2Y", bottom: "1.5X", left: "Y" },
  });
  expect(diagram).toMatchObject({ top: 0, right: 5, bottom: 15, left: 2.5 });
  expect(diagram.summary).toContain("يمين 2Y");
});

it("measures artwork against the logo viewBox and respects size overrides", () => {
  const boxes: Record<string, number[]> = {
    [brand.logo.logotype.onLight]: [0, 0, 200, 50],
    [brand.logo.brandmark.onLight]: [0, 0, 20, 30],
    "/letter.svg": [30, 20, 12, 15],
  };
  const diagram = resolveClearspace(
    {
      brand,
      ui: EN_UI,
      units: {
        X: { src: "/letter.svg" },
        Y: { src: "brandmark", axis: "width" },
        Z: { src: "/letter.svg", size: 6 },
      },
      space: { top: "X", right: "Y", bottom: "Z", left: "Y" },
    },
    (src) => boxes[src]!,
  );
  expect(diagram).toMatchObject({ top: 7.5, right: 10, bottom: 6 });
});

it("identifies the side that references an unknown unit", () => {
  const space = { top: "X", right: "2Y", bottom: "X", left: "X" };
  expect(() => resolveClearspace({ ...props, space })).toThrow(/right.*2Y/);
});

it("rejects coincident measurement points", () => {
  expect(() =>
    resolveClearspace({
      ...props,
      units: { X: { from: [0, 0], to: [0, 0] } },
    }),
  ).toThrow("invalid length for X");
});
