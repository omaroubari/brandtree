import { describe, expect, it } from "vitest";
import { constructionField } from "../src/components/construction-grid";

describe("construction fields", () => {
  it("uses ten divisions by default and preserves across × down order", () => {
    expect(constructionField().label).toBe("10 × 10");
    expect(constructionField(12, 4)).toEqual({
      across: 12,
      down: 4,
      label: "12 × 4",
    });
  });

  it.each([0, -2, 2.5, Number.NaN, Number.POSITIVE_INFINITY])(
    "falls back only on the axis whose count is invalid (%s)",
    (value) => {
      expect(constructionField(value, 4).label).toBe("10 × 4");
      expect(constructionField(4, value).label).toBe("4 × 10");
    },
  );
});
