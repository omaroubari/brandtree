import { describe, expect, it } from "vitest";

import {
  clearspaceInstruction,
  clearspaceSketch,
} from "../src/components/content/helpers/logo-clearspace";
import { EN_UI, resolveUIStrings } from "../src/core/i18n-ui";

describe("LogoClearspace", () => {
  it.each([1, 0.4, 4.6, 12])(
    "keeps equal physical insets around artwork of aspect %s",
    (aspect) => {
      const ratio = 0.34;
      const { inlineInset, blockInset } = clearspaceSketch(aspect, ratio, 18);
      const diagramWidths = [100, 320, 600];
      for (const width of diagramWidths) {
        const height = (width * (1 + 2 * ratio)) / (aspect + 2 * ratio);
        expect(inlineInset * width).toBeCloseTo(blockInset * height);
        expect(
          (width * (1 - 2 * inlineInset)) / (height * (1 - 2 * blockInset)),
        ).toBeCloseTo(aspect);
      }
    },
  );

  it("handles zero and negative legacy ratios without inverted insets", () => {
    expect(clearspaceSketch(1, 0, 5)).toEqual({
      margin: 0,
      widthRem: 5,
      aspectRatio: "1 / 1",
      inlineInset: 0,
      blockInset: 0,
    });
    expect(clearspaceSketch(1, -0.25, 5).margin).toBe(0);
  });

  it("preserves an authored glyph rule and localizes the mark name", () => {
    const arabic = resolveUIStrings("ar", { defaultLocale: "en" });
    const unit = "ارتفاع الحرف الصغير «e»";
    const caption = clearspaceInstruction(arabic, "logotype", unit);
    expect(caption).toContain(unit);
    expect(caption).toContain("الشعار النصّي");
    expect(caption).not.toContain("logotype");
    expect(
      clearspaceInstruction(EN_UI, "brandmark", "the height of ‘b’"),
    ).toContain("the height of ‘b’");
  });
});
