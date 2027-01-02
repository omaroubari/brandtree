import { expect, it } from "vitest";
import {
  resolveLogoModes,
  resolveLogoChoice,
  resizeDimensions,
  snapToTick,
} from "../src/components/content/logo-sizing";
import { EN_UI } from "../src/core/i18n-ui";

const artwork = { onLight: "/light.svg", onDark: "/dark.svg", aspect: 1 };

const logo = {
  colorways: [],
  logotype: {
    ...artwork,
    minSize: { screen: "96 px", print: "20 mm" },
  },
  brandmark: {
    ...artwork,
    minSize: { screen: "24 px", print: "8 mm" },
  },
};

it("overrides only the specified artwork and medium", () => {
  expect(
    resolveLogoModes(logo, EN_UI, {
      brandmark: { screen: "32px" },
      logotype: { print: "20.5 mm" },
    }),
  ).toMatchObject([
    { unit: "px", compact: 32, full: 96 },
    { unit: "mm", compact: 8, full: 20.5 },
  ]);
});

it.each(["24 mm", "96 px"])(
  "omits screen when the brandmark minimum is %s and preserves print",
  (screen) => {
    expect(
      resolveLogoModes(logo, EN_UI, { brandmark: { screen } }),
    ).toMatchObject([{ unit: "mm" }]);
  },
);

it.each([
  [31, "none"],
  [32, "brandmark"],
  [95, "brandmark"],
  [96, "logotype"],
  [240, "logotype"],
  [241, "overflow"],
] as const)(
  "selects the artwork for %i px on a 240 px surface",
  (width, expected) => {
    expect(
      resolveLogoChoice({ width, available: 240, compact: 32, full: 96 }),
    ).toBe(expected);
  },
);

it("preserves the requested ratio through locked resizes and the rounded width when unlocked", () => {
  const start = { available: 1000, ratio: 0.2 };
  const narrow = resizeDimensions(start, 33, true, 1);
  expect(resizeDimensions(narrow, 1000, true, 1)).toEqual(start);
  const unlocked = resizeDimensions(narrow, 100, false, 1);
  expect(unlocked.available * unlocked.ratio).toBeCloseTo(7);
});

it("snaps to the nearest tick by rendered distance and leaves endpoints reachable", () => {
  const options = {
    ticks: [2, 40, 45, 99],
    available: 100,
    step: 1,
    trackWidth: 100,
  };
  expect(snapToTick(43, options)).toBe(45);
  expect(snapToTick(43, { ...options, trackWidth: 500 })).toBe(43);
  expect(snapToTick(1, options)).toBe(1);
  expect(snapToTick(100, options)).toBe(100);
});
