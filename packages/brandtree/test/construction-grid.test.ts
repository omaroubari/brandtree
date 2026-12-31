import { describe, expect, it } from "vitest";
import config from "../../../apps/sandbox/brandtree.config";
import { brandSchema } from "../src/brand/schema";
import {
  constructionField,
  type ConstructionGridProps,
} from "../src/components/construction-grid";

const brand = brandSchema.parse(config.brand);

describe("ConstructionGrid dimensions", () => {
  // A non-square source makes swapped axes and ignored overrides apparent.
  const artwork = {
    brand,
    viewBox: [15, -5, 300, 100],
  } satisfies ConstructionGridProps;

  it("infers the missing axis before adding the default one-cell inset", () => {
    expect(constructionField({ ...artwork, rows: 4 }).label).toBe("14 × 6");
  });

  it("keeps an explicit square grid for wide artwork with no inset", () => {
    expect(
      constructionField({ ...artwork, cols: 8, rows: 8, inset: 0 }).label,
    ).toBe("8 × 8");
  });

  it("adds a custom inset to both ends of each axis", () => {
    expect(constructionField({ ...artwork, cols: 12, inset: 2 }).label).toBe(
      "16 × 8",
    );
  });

  it.each([-1, 0.5])("falls back to one cell for invalid inset %s", (inset) => {
    expect(
      constructionField({ ...artwork, cols: 25, rows: 5, inset }).label,
    ).toBe("27 × 7");
  });

  it("keeps at least one column for very tall artwork", () => {
    expect(
      constructionField({ brand, viewBox: [0, 0, 1, 50], inset: 0 }).label,
    ).toBe("1 × 10");
  });

  it.each([1, 3])("rounds half a division up at %d× export size", (factor) => {
    const viewBox: ConstructionGridProps["viewBox"] = [
      0,
      0,
      200 * factor,
      50 * factor,
    ];
    expect(constructionField({ brand, viewBox, inset: 0 }).label).toBe(
      "10 × 3",
    );
  });

  it("keeps the supplied count when the SVG cannot be read locally", () => {
    const remote = structuredClone(brand);
    remote.logo.logotype.onLight = "https://example.org/logo.svg";
    expect(
      constructionField({ brand: remote, inset: 0, mark: "logotype", rows: 6 })
        .label,
    ).toBe("10 × 6");
  });

  it.each([
    [0, 4, "10 × 4"],
    [4, -2, "4 × 10"],
    [2.5, 4, "10 × 4"],
    [4, Number.NaN, "4 × 10"],
    [Number.POSITIVE_INFINITY, 4, "10 × 4"],
  ] as const)(
    "replaces only the invalid count in %s × %s",
    (cols, rows, expected) => {
      expect(constructionField({ brand, cols, rows, inset: 0 }).label).toBe(
        expected,
      );
    },
  );
});
