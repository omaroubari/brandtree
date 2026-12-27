import type { UIStrings } from "../../../core/i18n-ui";

export type ClearspaceMark = "logotype" | "brandmark";

export function clearspaceInstruction(
  ui: UIStrings,
  mark: ClearspaceMark,
  unit: string,
) {
  return ui.logo.clearspaceInstruction
    .replace("{unit}", () => unit)
    .replace("{mark}", () => ui.logo[mark] ?? mark);
}

/** Fit artwork and protected space together, with equal physical margins. */
export function clearspaceSketch(
  artworkAspect: number,
  ratio: number,
  artworkWidthRem: number,
) {
  const aspect =
    Number.isFinite(artworkAspect) && artworkAspect > 0 ? artworkAspect : 1;
  const margin = Number.isFinite(ratio) ? Math.max(0, ratio) : 0;
  const width = aspect + 2 * margin;
  const height = 1 + 2 * margin;

  return {
    margin,
    widthRem: (artworkWidthRem / aspect) * width,
    aspectRatio: `${width} / ${height}`,
    inlineInset: margin / width,
    blockInset: margin / height,
  };
}
