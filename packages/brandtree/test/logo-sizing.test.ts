import { expect, it } from "vitest";
import { resolveLogoSizeItems } from "../src/components/content/logo-sizing";
import { EN_UI } from "../src/core/i18n-ui";

const artwork = { onLight: "/light.svg", onDark: "/dark.svg", aspect: 1 };

it("uses artwork minimums by default and honors an explicitly empty reference", () => {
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
  expect(
    resolveLogoSizeItems(logo, EN_UI).map((item) =>
      item.specs.map((spec) => spec.value),
    ),
  ).toEqual([
    ["96 px minimum", "20 mm minimum"],
    ["24 px minimum", "8 mm minimum"],
  ]);
  expect(resolveLogoSizeItems(logo, EN_UI, [])).toEqual([]);
});

it("omits unconfigured minimums and respects explicitly hidden width labels", () => {
  const logo = {
    colorways: [],
    logotype: artwork,
    brandmark: { ...artwork, minSize: { screen: "32 px" } },
  };
  expect(resolveLogoSizeItems(logo, EN_UI)).toMatchObject([
    { mark: "brandmark", specs: [{ label: "Screen", value: "32 px minimum" }] },
  ]);
  expect(
    resolveLogoSizeItems(logo, EN_UI, [
      { mark: "brandmark", width: "48px", specs: [] },
    ])[0]?.specs,
  ).toEqual([]);
});
