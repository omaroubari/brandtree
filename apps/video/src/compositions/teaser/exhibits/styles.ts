import type { CSSProperties } from "react";
export const panel: CSSProperties = {
  border: "1px solid var(--line)",
  borderRadius: 20,
  background: "var(--card)",
  overflow: "hidden",
  boxSizing: "border-box",
};
export const mono: CSSProperties = {
  fontFamily: "var(--type-mono)",
  fontSize: 18,
  color: "var(--muted)",
};

// The swatch starts as a square grid cell and ends as a comparison card.
export function comparisonBorder(progress = 1) {
  return {
    borderStyle: "solid",
    borderColor: "color-mix(in srgb, var(--ink) 22%, var(--surface))",
    borderWidth: 1 + progress,
    borderRadius: 32 * progress,
  } as const;
}
