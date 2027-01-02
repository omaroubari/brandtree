import type { BrandConfig } from "./schema.ts";

export function getFontWeightExhibit(
  typography: BrandConfig["typography"],
  font: "display" | "text",
) {
  const family = typography.families.find((entry) => entry.id === font);
  const styleNames = new Map<number, string[]>();

  for (const step of typography.scale) {
    // TypeScale renders the text slot and 400 when these fields are absent.
    if (typography[step.font ?? "text"] !== typography[font]) continue;
    const weight = step.weight ?? 400;
    const names = styleNames.get(weight) ?? [];
    names.push(step.name);
    styleNames.set(weight, names);
  }

  return {
    family,
    rows: typography.weights.map((entry) => ({
      ...entry,
      // The published scale only describes upright styles.
      styles: entry.italic ? [] : (styleNames.get(entry.weight) ?? []),
    })),
  };
}
