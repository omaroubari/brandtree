import type { HTMLAttributes } from "astro/types";
import type { z } from "zod";
import type { BrandConfig } from "../brand/schema";
import type { UIStrings } from "../core/i18n-ui";
import {
  normalizeViewBox,
  readSvgViewBox,
  viewBox,
} from "./content/svg-view-box";

export interface ConstructionGridProps extends HTMLAttributes<"figure"> {
  brand: BrandConfig;
  ui?: UIStrings;
  mark?: "logotype" | "brandmark";
  cols?: number;
  rows?: number;
  inset?: number;
  viewBox?: z.input<typeof viewBox>;
  guides?: {
    centerlines?: boolean;
    markers?: boolean;
    dimensions?: boolean;
  };
  caption?: string | false;
}

function divisions(value: number) {
  return Number.isSafeInteger(value) && value > 0 ? value : 10;
}

export function constructionField({
  brand,
  mark = "brandmark",
  cols,
  rows,
  inset = 1,
  viewBox: suppliedBox,
}: ConstructionGridProps) {
  let across = divisions(cols ?? 10);
  let down = divisions(rows ?? 10);

  // Explicit counts define the field independently of the artwork.
  if (cols === undefined || rows === undefined) {
    const box =
      suppliedBox === undefined
        ? viewBox.safeParse(readSvgViewBox(brand.logo[mark].onLight)).data
        : viewBox.parse(suppliedBox);
    if (box) {
      const { width, height } = normalizeViewBox(box);
      // With no counts, use ten cells on the longer edge. Keep cells square.
      if (cols !== undefined || (rows === undefined && width >= height)) {
        down = divisions(Math.max(1, Math.round((across * height) / width)));
      } else {
        across = divisions(Math.max(1, Math.round((down * width) / height)));
      }
    }
  }
  // Add complete cells only after inferring the artwork grid.
  const margin = Number.isSafeInteger(inset) && inset >= 0 ? inset : 1;
  across += 2 * margin;
  down += 2 * margin;
  return { across, down, inset: margin, label: `${across} × ${down}` };
}

export const constructionCaption =
  "Reference field only. Use the supplied logo artwork without redrawing or stretching it.";
