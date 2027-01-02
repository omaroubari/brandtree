import type { BrandConfig, BrandSwatch } from "./schema.ts";
import { colorCss, shadeSteps } from "./tokens.ts";

/** Shared by the website and Markdown so filtering and validation stay aligned. */
export function selectSwatches(
  brand: BrandConfig,
  only?: string[],
  category?: BrandSwatch["category"],
) {
  return only
    ? only.map((id) => {
        const match = brand.colors.swatches.find((color) => color.id === id);
        if (!match) throw new Error(`[ColorPalette] Unknown colour id "${id}"`);
        return match;
      })
    : category
      ? brand.colors.swatches.filter((color) => color.category === category)
      : brand.colors.swatches;
}

export interface ColorScaleFamily {
  name: string;
  shades: Record<number, string>;
}

export interface ColorScaleSource {
  brand: BrandConfig;
  /** Palette IDs and inline families in display order. Defaults to the palette. */
  families?: readonly (string | ColorScaleFamily)[];
}

export function resolveColorScale(source: ColorScaleSource) {
  if ("only" in source) {
    throw new Error("[ColorScale] Rename the only prop to families.");
  }
  const palette = new Map(
    source.brand.colors.palette.map((family) => [family.id, family]),
  );
  const stops = new Set<number>();
  const rows = (source.families ?? [...palette.keys()]).map((entry) => {
    if (typeof entry === "string") {
      const family = palette.get(entry);
      if (!family) throw new Error(`[ColorScale] Unknown family id "${entry}"`);
      const shades = new Map<number, string>();
      for (const step of shadeSteps) {
        stops.add(step);
        shades.set(step, colorCss(family.shades[step]));
      }
      return { id: family.id, name: family.name, shades };
    }

    const shades = new Map<number, string>();
    for (const [key, value] of Object.entries(entry.shades)) {
      const step = Number(key);
      if (!Number.isFinite(step) || !key.trim() || shades.has(step)) {
        throw new Error(
          `[ColorScale] Invalid shade "${key}" in "${entry.name}"`,
        );
      }
      if (typeof value !== "string" || !value.trim() || /[;{}]/.test(value)) {
        throw new Error(
          `[ColorScale] Expected a CSS colour for "${entry.name}" shade ${key}`,
        );
      }
      stops.add(step);
      shades.set(step, value);
    }
    return { id: undefined, name: entry.name, shades };
  });
  return { rows, steps: [...stops].sort((a, b) => a - b) };
}

export function selectTypeStyles(brand: BrandConfig, only?: string[]) {
  return only
    ? only.map((name) => {
        const match = brand.typography.scale.find(
          (style) => style.name === name || style.id === name,
        );
        if (!match) throw new Error(`[TypeScale] Unknown type style "${name}"`);
        return match;
      })
    : brand.typography.scale;
}
