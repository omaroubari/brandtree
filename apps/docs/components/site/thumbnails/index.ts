// Blume reads the keys in Node before Astro can load component files.
export const thumbnails = {
  palette: () => import("./ColorPalette.astro"),
  spacing: () => import("./LogoSpacing.astro"),
  typography: () => import("./Typography.astro"),
};

export function isIllustration(name: string): name is keyof typeof thumbnails {
  return Object.hasOwn(thumbnails, name);
}
