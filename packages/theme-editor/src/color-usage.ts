import { schemeRoles, type BrandConfig } from "brandtree/brand";
import { themeLabels } from "./theme-labels";

// Only count fields that resolve a palette token. A mention in prose isn't a link.
export function colorUsage(brand: BrandConfig, token: string) {
  const roles = (mode: "light" | "dark") =>
    schemeRoles
      .filter((role) => brand.theme[mode][role] === token)
      .map((role) => themeLabels[role]);
  return {
    Light: roles("light"),
    Dark: roles("dark"),
    Swatches: brand.colors.swatches.flatMap((swatch) => [
      ...(swatch.color === token ? [swatch.name || swatch.id] : []),
      ...(swatch.on === token
        ? [`${swatch.name || swatch.id} (foreground)`]
        : []),
    ]),
    Logo: brand.logo.colorways.flatMap((pair) => [
      ...(pair.fg === token ? [`${pair.label || pair.id} (foreground)`] : []),
      ...(pair.bg === token ? [`${pair.label || pair.id} (background)`] : []),
    ]),
  };
}
