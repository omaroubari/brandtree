import type { Diagnostic, PageRecord } from "../core/types.ts";
import type { BrandConfig, BrandColorValue } from "./schema.ts";
import { contrastRatio, resolveColor } from "./tokens.ts";

/** Authored colors belong to the palette. Only inherited colors follow the UI theme. */
export function resolveCover(
  brand: BrandConfig,
  page: Pick<PageRecord, "meta" | "source" | "sourcePath">,
  cover = page.meta.cover,
) {
  const diagnostics: Diagnostic[] = [];

  function warn(field: "background" | "foreground", message: string) {
    diagnostics.push({
      code: "BRANDTREE_COVER_COLOR",
      severity: "warning",
      file: page.sourcePath ?? page.source.ref,
      schemaPath: `cover.${field}`,
      message: `cover.${field}: ${message}`,
    });
  }

  function palette(field: "background" | "foreground") {
    const ref = cover?.[field];
    if (ref === undefined) return;
    try {
      return resolveColor(brand, ref);
    } catch {
      warn(field, `Unknown palette token "${ref}". Ignoring this override.`);
    }
  }

  const paletteBackground = palette("background");
  const paletteForeground = palette("foreground");

  function checkContrast(
    background: BrandColorValue,
    foreground: BrandColorValue,
    mode?: "light" | "dark",
  ) {
    const ratio = contrastRatio(background, foreground);
    if (ratio < 4.5) {
      warn(
        "foreground",
        `Contrast against cover.background${mode ? " in " + mode + " mode" : ""} is ${ratio.toFixed(2)}:1. Expected at least 4.5:1.`,
      );
    }
  }

  // Leave inherited fields unset so the shell can pick up consumer CSS.
  let color = paletteForeground?.css;
  if (!paletteBackground) {
    for (const mode of ["light", "dark"] as const) {
      const theme = brand.theme[mode];
      checkContrast(
        resolveColor(brand, theme.accent).value,
        paletteForeground?.value ??
          resolveColor(brand, theme.accentForeground).value,
        mode,
      );
    }
  } else if (paletteForeground) {
    checkContrast(paletteBackground.value, paletteForeground.value);
  } else {
    // Only choose text automatically when the author supplied just a background.
    color = contrastingText(brand, paletteBackground.value);
  }

  return {
    colors:
      color === undefined
        ? undefined
        : { background: paletteBackground?.css, color },
    diagnostics,
  };
}

function contrastingText(brand: BrandConfig, background: BrandColorValue) {
  return contrastRatio(background, resolveColor(brand, "black").value) >=
    contrastRatio(background, resolveColor(brand, "white").value)
    ? "black"
    : "white";
}

export function resolveIndexCover(brand: BrandConfig, mode: "light" | "dark") {
  const cover = brand.indexCover;
  const background = cover?.[mode]?.background ?? cover?.background;
  const foreground = cover?.[mode]?.foreground ?? cover?.foreground;
  const surface = resolveColor(brand, background ?? brand.theme[mode].accent);
  const text = contrastingText(brand, surface.value);
  return {
    background: background ? surface.css : "var(--accent)",
    color: foreground
      ? resolveColor(brand, foreground).css
      : background
        ? text
        : "var(--accent-foreground)",
    on: text === "black" ? ("light" as const) : ("dark" as const),
  };
}
