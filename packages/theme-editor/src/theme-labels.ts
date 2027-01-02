import type { BrandScheme } from "brandtree/brand";
import type { Path } from "./config";

export const themeLabels = {
  background: "Page background",
  foreground: "Page foreground",
  card: "Card background",
  cardForeground: "Card foreground",
  popover: "Popover background",
  popoverForeground: "Popover foreground",
  primary: "Primary background",
  primaryForeground: "Primary foreground",
  secondary: "Secondary background",
  secondaryForeground: "Secondary foreground",
  muted: "Muted background",
  mutedForeground: "Muted foreground",
  accent: "Accent background",
  accentForeground: "Accent foreground",
  destructive: "Danger background",
  destructiveForeground: "Danger foreground",
  border: "Border",
  input: "Input border",
  ring: "Focus ring",
  chart1: "Chart color 1",
  chart2: "Chart color 2",
  chart3: "Chart color 3",
  chart4: "Chart color 4",
  chart5: "Chart color 5",
  sidebar: "Sidebar background",
  sidebarForeground: "Sidebar foreground",
  sidebarPrimary: "Sidebar primary",
  sidebarPrimaryForeground: "Sidebar primary foreground",
  sidebarAccent: "Sidebar accent",
  sidebarAccentForeground: "Sidebar accent foreground",
  sidebarBorder: "Sidebar border",
  sidebarRing: "Sidebar focus ring",
} satisfies Record<keyof BrandScheme, string>;

export function themeSearchLabel([root, section, mode, role]: Path) {
  if (root !== "brand" || section !== "theme") return;
  if (mode === "default") return "Default theme";
  const label = themeLabels[role as keyof BrandScheme];
  return `${mode === "dark" ? "Dark" : "Light"} · ${label}`;
}
