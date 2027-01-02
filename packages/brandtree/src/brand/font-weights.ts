import type { BrandConfig } from "./schema.ts";

export function getFontWeightExhibit(
  typography: BrandConfig["typography"],
  font: "display" | "text",
) {
  const family = typography.families.find((entry) => entry.id === font);
  const stylesByWeight = new Map<number, { id: string; name: string }[]>();

  for (const step of typography.scale) {
    // TypeScale renders the text slot and 400 when these fields are absent.
    if (typography[step.font ?? "text"] !== typography[font]) continue;
    const weight = step.weight ?? 400;
    const styles = stylesByWeight.get(weight) ?? [];
    styles.push({ id: step.id, name: step.name });
    stylesByWeight.set(weight, styles);
  }

  return {
    family,
    rows: typography.weights.map((entry) => ({
      ...entry,
      // The published scale only describes upright styles.
      styles: entry.italic ? [] : (stylesByWeight.get(entry.weight) ?? []),
    })),
  };
}
