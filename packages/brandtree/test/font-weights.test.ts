import { describe, expect, it } from "vitest";
import { getFontWeightExhibit } from "../src/brand/font-weights.ts";
import type { BrandConfig } from "../src/brand/schema.ts";

const step = {
  size: "1rem",
  lineHeight: "1.5",
  tracking: "0",
};

const typography = {
  display: "var(--brand-heading)",
  text: "var(--brand-text)",
  mono: "monospace",
  families: [{ id: "display", name: "Display Family" }],
  weights: [
    { name: "مائل", weight: 450, italic: true },
    { name: "عادي", weight: 400 },
    { name: "خفيف", weight: 300 },
  ],
  scale: [
    { ...step, id: "title", name: "Title", font: "display", weight: 400 },
    { ...step, id: "cover", name: "Cover", font: "display", weight: 450 },
    { ...step, id: "body", name: "Body" },
    { ...step, id: "caption", name: "Caption", font: "text", weight: 400 },
  ],
} satisfies BrandConfig["typography"];

describe("getFontWeightExhibit", () => {
  it("preserves the authored labels, weights, and order", () => {
    const { family, rows } = getFontWeightExhibit(typography, "display");
    expect(family?.name).toBe("Display Family");
    expect(rows.map(({ styles: _, ...entry }) => entry)).toEqual(
      typography.weights,
    );
  });

  it("lists only scale styles in the selected slot and never attaches them to italics", () => {
    expect(
      getFontWeightExhibit(typography, "display").rows.map((r) =>
        r.styles.map((style) => style.name),
      ),
    ).toEqual([[], ["Title"], []]);
    expect(
      getFontWeightExhibit(typography, "text").rows.map((r) =>
        r.styles.map((style) => style.name),
      ),
    ).toEqual([[], ["Body", "Caption"], []]);
  });

  it("includes text styles when both slots use the same font stack", () => {
    const shared = { ...typography, text: typography.display };
    expect(getFontWeightExhibit(shared, "display").rows[1]?.styles).toEqual([
      { id: "title", name: "Title" },
      { id: "body", name: "Body" },
      { id: "caption", name: "Caption" },
    ]);
  });

  it("does not invent a family or a weight for empty configuration", () => {
    const result = getFontWeightExhibit({ ...typography, weights: [] }, "text");
    expect(result).toEqual({ family: undefined, rows: [] });
  });
});
