/** One comparison per feature; content stays constant across each row. */
export const catalog = [
  { name: "Block", id: "block", variants: ["With note", "Without note"] },
  {
    name: "Grid",
    id: "grid",
    variants: ["Two columns", "Three columns", "Compact gap"],
  },
  {
    name: "Panel",
    id: "panel",
    variants: ["Default", "Background", "Flush", "Caption"],
  },
  {
    name: "Figure",
    id: "figure",
    variants: ["Contain", "Cover", "Placeholder"],
  },
  { name: "Callout", id: "callout", variants: ["Note", "Do", "Dont"] },
  { name: "SpecList", id: "spec-list", variants: ["Stacked", "Inline"] },
  { name: "Statement", id: "statement", variants: ["Default"] },
  {
    name: "Logo",
    id: "logo",
    variants: ["Auto", "Light", "Dark", "Brandmark", "Tint"],
  },
  {
    name: "LogoClearspace",
    id: "logo-clearspace",
    variants: ["Logotype", "Brandmark"],
  },
  {
    name: "LogoColorways",
    id: "logo-colorways",
    variants: ["Logotype", "Brandmark"],
  },
  {
    name: "LogoScaling",
    id: "logo-scaling",
    variants: ["Logotype", "Brandmark"],
  },
  {
    name: "ConstructionGrid",
    id: "construction-grid",
    variants: ["Logotype", "Brandmark"],
  },
  { name: "LogoMisuse", id: "logo-misuse", variants: ["All effects"] },
  {
    name: "ColorPalette",
    id: "color-palette",
    variants: ["Print", "Screen", "Primary", "Secondary", "Selected"],
  },
  { name: "ColorSwatch", id: "color-swatch", variants: ["Screen", "Print"] },
  { name: "ColorScale", id: "color-scale", variants: ["All", "Selected"] },
  { name: "ContrastMatrix", id: "contrast-matrix", variants: ["AA", "AAA"] },
  {
    name: "TypeSpecimen",
    id: "type-specimen",
    variants: ["Display", "Text", "Weight"],
  },
  {
    name: "TypeScale",
    id: "type-scale",
    variants: ["Print", "Screen", "Selected"],
  },
  { name: "FontWeights", id: "font-weights", variants: ["Display", "Text"] },
  {
    name: "Glyphs",
    id: "glyphs",
    variants: ["Display", "Text", "Weight", "RTL"],
  },
  {
    name: "ToneSliders",
    id: "tone-sliders",
    variants: ["Middle", "Endpoints"],
  },
  { name: "ValueGrid", id: "value-grid", variants: ["Numbered", "Unnumbered"] },
  {
    name: "PersonaCard",
    id: "persona-card",
    variants: ["Portrait", "Placeholder"],
  },
  { name: "IconGrid", id: "icon-grid", variants: ["All", "Selected"] },
  {
    name: "PhotoGrid",
    id: "photo-grid",
    variants: ["None", "Mono", "Duotone"],
  },
  {
    name: "Downloads",
    id: "downloads",
    variants: ["All", "Selected", "Empty"],
  },
  {
    name: "LayoutGrid",
    id: "layout-grid",
    variants: ["Twelve columns", "Four columns"],
  },
] as const;
export type BuiltinName = (typeof catalog)[number]["name"];
