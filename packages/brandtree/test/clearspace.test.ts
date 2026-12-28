import { expect, it } from "vitest";
import config from "../../../apps/web/brandtree.config";
import { brandSchema } from "../src/brand/schema";
import {
  resolveClearspace,
  type ClearspaceProps,
} from "../src/components/content/clearspace";
import { EN_UI, resolveUIStrings } from "../src/core/i18n-ui";

const props: ClearspaceProps = {
  brand: brandSchema.parse(config.brand),
  ui: EN_UI,
  viewBox: [-10, 20, 100, 50],
  units: { X: 10 },
};

it.each([
  [200, 100, 50],
  [1000, 500, 50],
  [200, 400, 200],
])(
  "normalizes a %d × %d logo to 100 units wide",
  (width, height, expectedHeight) => {
    const diagram = resolveClearspace({
      ...props,
      viewBox: [0, 0, width, height],
      units: { X: 25 },
    });
    expect(diagram.width).toBe(100);
    expect(diagram.height).toBe(expectedHeight);
    expect(diagram.gaps.map((g) => g.size)).toEqual([25, 25, 25, 25]);
  },
);

it("normalizes source coordinates once and preserves fractional units and overrides", () => {
  const diagram = resolveClearspace({
    ...props,
    viewBox: [-10, 20, 200, 100],
    units: {
      X: 12.5,
      Y: { from: [-10, 20], to: [5, 40] },
      Z: { src: "/letter.svg", size: 12.5 },
    },
    space: { top: "2X", right: "Y", bottom: "Z", left: "0.5Y" },
  });
  expect(diagram.gaps.map((g) => g.size)).toEqual([25, 12.5, 12.5, 6.25]);
});

it.each(["25", "25%", "25%h", "25%w", "-5%", "0%"])(
  "rejects string unit %s",
  (X) => {
    const invalid = { ...props, units: { X } };
    // @ts-expect-error Untyped MDX must also fail validation at runtime.
    expect(() => resolveClearspace(invalid)).toThrow("LogoClearspace");
  },
);

it("resolves shorthand without a configured rule", () => {
  const diagram = resolveClearspace(props);
  expect(diagram.gaps.map((g) => g.size)).toEqual([10, 10, 10, 10]);
  expect(diagram.references[0]).toMatchObject({
    description: "X",
    dimension: "10% of the logo’s width",
  });
  expect(diagram.guides).toEqual({
    boundaries: true,
    dimensions: true,
    measurements: "text",
    labels: true,
    corners: false,
  });
});

it("accepts optional labels on normalized numeric units", () => {
  const base: ClearspaceProps = { ...props, viewBox: [0, 0, 200, 50] };
  const shorthand = resolveClearspace(base);
  expect(resolveClearspace({ ...base, units: { X: { size: 10 } } })).toEqual(
    shorthand,
  );
  const labeled = resolveClearspace({
    ...base,
    units: { X: { size: 10, label: "Minimum clearance" } },
  });
  expect(labeled.gaps).toEqual(shorthand.gaps);
  expect(labeled.references[0]).toMatchObject({
    description: "X = Minimum clearance",
    dimension: "10% of the logo’s width",
  });
});

it("keeps physical sides in RTL and measures diagonal lines", () => {
  const diagram = resolveClearspace({
    ...props,
    ui: resolveUIStrings("ar", { defaultLocale: "en" }),
    units: { X: 10, Y: { from: [-10, 20], to: [-7, 24], label: "عرض" } },
    space: { top: "0X", right: "2Y", bottom: "1.5X", left: ".5Y" },
    guides: { labels: false, corners: true },
  });
  expect(diagram.gaps.map((g) => g.size)).toEqual([0, 10, 15, 2.5]);
  expect(diagram.references[1]?.description).toContain("Y = عرض");
  expect(diagram.references[1]?.dimension).toBe("5٪ من عرض الشعار");
  expect(diagram.summary).toContain("يمين 2Y");
  expect(diagram.guides).toMatchObject({
    labels: false,
    corners: true,
    dimensions: true,
  });
});

it("supports legacy rules and gives component geometry precedence", () => {
  const brand = {
    ...props.brand,
    logo: { ...props.brand.logo, clearspace: { unit: "quarter", ratio: 0.25 } },
  };
  const legacy = resolveClearspace({ brand, ui: EN_UI });
  expect(legacy.top / legacy.height).toBeCloseTo(0.25);
  expect(resolveClearspace({ ...props, brand }).top).toBe(10);
});

it.each(["-1X", "1Z", "1.2.3X", "2px", ""])(
  "rejects invalid spacing %s",
  (space) => {
    expect(() => resolveClearspace({ ...props, space })).toThrow(
      "LogoClearspace",
    );
  },
);

it("rejects incomplete geometry and zero lengths", () => {
  expect(() => resolveClearspace({ ...props, units: undefined })).toThrow(
    "LogoClearspace",
  );
  expect(() =>
    resolveClearspace({ ...props, units: { X: { from: [0, 0], to: [0, 0] } } }),
  ).toThrow("LogoClearspace");
});

it("measures reference height by default and accepts explicit width", () => {
  const diagram = resolveClearspace(
    {
      ...props,
      viewBox: undefined,
      units: {
        X: { src: "/letter.svg" },
        Y: { src: "brandmark", axis: "width" },
      },
      space: { top: "X", right: "2Y", bottom: "X", left: "2Y" },
      guides: { measurements: "symbol" },
    },
    (src) =>
      src === "/letter.svg"
        ? [30, 20, 12, 15]
        : src === props.brand.logo.brandmark.onLight
          ? [0, 0, 20, 30]
          : [0, 0, 190, 45],
  );
  expect(diagram.width).toBe(100);
  expect(diagram.height).toBeCloseTo((45 * 100) / 190);
  expect(diagram.top).toBeCloseTo((15 * 100) / 190);
  expect(diagram.references[0]?.dimension).toBe("7.89% of the logo’s width");
  expect(diagram.right).toBeCloseTo((40 * 100) / 190);
  expect(diagram.gaps[1]).toMatchObject({
    showText: false,
    unitSize: expect.closeTo((20 * 100) / 190),
    artwork: { src: props.brand.logo.brandmark.onLight, axis: "width" },
  });
});

it("allows an explicit size without reading a file and falls back to text for numeric units", () => {
  const diagram = resolveClearspace({
    ...props,
    units: { X: { src: "/letter.svg", size: 6 }, Y: 9 },
    space: { top: "X", right: "Y", bottom: "X", left: "Y" },
    guides: { measurements: "symbol" },
  });
  expect(diagram.top).toBe(6);
  expect(diagram.gaps[1]?.showText).toBe(true);
  expect(() =>
    resolveClearspace({ ...props, units: { X: { src: "/bad.svg" } } }, () => [
      0, 0, 0, 5,
    ]),
  ).toThrow("viewBox");
});
