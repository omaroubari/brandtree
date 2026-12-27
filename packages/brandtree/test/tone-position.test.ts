import { describe, expect, it } from "vitest";
import { normalizeTonePosition } from "../src/components/content/tone-position";

describe("normalizeTonePosition", () => {
  it.each([0, 3, 42.5, 50, 72, 100])("preserves a position of %s", (at) => {
    expect(normalizeTonePosition(at)).toBe(at);
  });

  it.each([
    [-1, 0],
    [120, 100],
  ])("clamps %s to %s", (at, clamped) => {
    expect(normalizeTonePosition(at)).toBe(clamped);
  });

  it.each([NaN, Infinity, -Infinity])(
    "does not invent a position for %s",
    (at) => {
      expect(normalizeTonePosition(at)).toBeNull();
    },
  );
});
