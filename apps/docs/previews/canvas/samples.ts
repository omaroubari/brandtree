import type { ComponentProps } from "astro/types";
import type * as Components from "brandtree/components";
import { demoBrand as brand, demoUI as ui } from "../brand";
import {
  demoIcons as icons,
  demoPhoto as photo,
  demoPortrait as portrait,
} from "../media";
import { catalog, type BuiltinName } from "./catalog";

type SampleProps<K extends BuiltinName> = ComponentProps<
  (typeof Components)[K]
>;
type Samples = {
  [G in (typeof catalog)[number] as G["name"]]: Record<
    G["variants"][number],
    SampleProps<G["name"]>
  >;
};
const facts = [
  { term: "Purpose", value: "A consistent identity across channels" },
  { term: "Format", value: "Digital and print" },
];
const values = [
  { title: "Clarity", body: "Make the next step easy to understand." },
  { title: "Care", body: "Consider the people using every touchpoint." },
];
const images = [
  { src: photo, caption: "A clear focal point" },
  { src: photo, caption: "Space for the message" },
];
const firstSwatch = brand.colors.swatches[0]!;
const primary = brand.colors.palette[0]!;
const specimen = { brand, ui, glyph: "Ag", weight: 400 };
const persona = { ui, name: "Maya", role: "Brand designer", facts };
const layout = {
  columns: 12,
  gutter: "24px",
  margin: "48px",
  ratio: "16 / 9",
  label: "Page composition",
  specs: facts,
};
const effects = [
  "stretch",
  "recolor",
  "low-contrast",
  "too-small",
  "obstruct",
  "rotate",
  "outline",
  "shadow",
  "pattern",
] as const;

/** Safe, docs-owned fixtures. Each comparison changes one public prop. */
export const samples = {
  Block: { "With note": {}, "Without note": {} },
  Grid: {
    "Two columns": { cols: 2, colsSm: 1 },
    "Three columns": { cols: 3, colsSm: 1 },
    "Compact gap": { cols: 2, colsSm: 1, gap: "var(--space-xs)" },
  },
  Panel: {
    Default: { brand, ratio: "16 / 9" },
    Background: { brand, ratio: "16 / 9", bg: brand.logo.colorways[2]!.bg },
    Flush: { brand, ratio: "16 / 9", flush: true },
    Caption: { brand, ratio: "16 / 9", caption: "Use the supplied artwork." },
  },
  Figure: {
    Contain: {
      ui,
      src: photo,
      alt: "A landscape photograph",
      ratio: "3 / 2",
      fit: "contain",
    },
    Cover: {
      ui,
      src: photo,
      alt: "A landscape photograph",
      ratio: "3 / 2",
      fit: "cover",
    },
    Placeholder: {
      ui,
      alt: "A landscape photograph",
      ratio: "3 / 2",
      fit: "contain",
    },
  },
  Callout: {
    Note: { ui, tone: "note" },
    Do: { ui, tone: "do" },
    Dont: { ui, tone: "dont" },
  },
  SpecList: {
    Stacked: { items: facts },
    Inline: { items: facts, inline: true },
  },
  Statement: { Default: {} },
  Logo: {
    Auto: { brand, width: "66%", on: "auto" },
    Light: { brand, width: "66%", on: "light" },
    Dark: { brand, width: "66%", on: "dark" },
    Brandmark: { brand, width: "66%", mark: "brandmark" },
    Tint: { brand, width: "66%", tint: "var(--primary)" },
  },
  LogoClearspace: {
    Logotype: { brand, ui, mark: "logotype" },
    Brandmark: { brand, ui, mark: "brandmark" },
  },
  LogoColorways: {
    Logotype: { brand, mark: "logotype" },
    Brandmark: { brand, mark: "brandmark" },
  },
  LogoScaling: {
    Logotype: { brand, mark: "logotype" },
    Brandmark: { brand, mark: "brandmark" },
  },
  ConstructionGrid: {
    Logotype: { brand, mark: "logotype" },
    Brandmark: { brand, mark: "brandmark" },
  },
  LogoMisuse: {
    "All effects": {
      brand,
      cols: 3,
      items: effects.map((effect) => ({
        effect,
        title: effect.replaceAll("-", " "),
        note: "Preserve the supplied artwork.",
      })),
    },
  },
  ColorPalette: {
    Print: { brand, ui, print: true },
    Screen: { brand, ui, print: false },
    Primary: { brand, ui, print: true, category: "primary" },
    Secondary: { brand, ui, print: true, category: "secondary" },
    Selected: { brand, ui, print: true, only: [firstSwatch.id] },
  },
  ColorSwatch: {
    Screen: { brand, ui, color: firstSwatch, print: false },
    Print: { brand, ui, color: firstSwatch, print: true },
  },
  ColorScale: {
    All: { brand, ui },
    Selected: { brand, ui, only: [primary.id] },
  },
  ContrastMatrix: {
    AA: { brand, ui, threshold: 4.5 },
    AAA: { brand, ui, threshold: 7 },
  },
  TypeSpecimen: {
    Display: { ...specimen, font: "display" },
    Text: { ...specimen, font: "text" },
    Weight: { ...specimen, font: "display", weight: 600 },
  },
  TypeScale: {
    Print: { brand, ui, print: true },
    Screen: { brand, ui, print: false },
    Selected: {
      brand,
      ui,
      print: true,
      only: [brand.typography.scale[0]!.name],
    },
  },
  FontWeights: {
    Display: { brand, font: "display", sample: "Words with purpose" },
    Text: { brand, font: "text", sample: "Words with purpose" },
  },
  Glyphs: {
    Display: { ui, dir: "ltr", font: "display", weight: 400 },
    Text: { ui, dir: "ltr", font: "text", weight: 400 },
    Weight: { ui, dir: "ltr", font: "display", weight: 600 },
    RTL: { ui, dir: "rtl", font: "display", weight: 400 },
  },
  ToneSliders: {
    Middle: {
      items: [
        { left: "Formal", right: "Conversational", at: 50 },
        { left: "Reserved", right: "Expressive", at: 50 },
      ],
    },
    Endpoints: {
      items: [
        { left: "Formal", right: "Conversational", at: 0 },
        { left: "Reserved", right: "Expressive", at: 100 },
      ],
    },
  },
  ValueGrid: {
    Numbered: { items: values, numbered: true },
    Unnumbered: { items: values, numbered: false },
  },
  PersonaCard: {
    Portrait: { ...persona, image: portrait },
    Placeholder: persona,
  },
  IconGrid: {
    All: { icons, unit: 24, cols: 4, version: "v1.0" },
    Selected: {
      icons,
      unit: 24,
      cols: 4,
      version: "v1.0",
      only: icons.slice(0, 4).map((icon) => icon.name),
    },
  },
  PhotoGrid: {
    None: { images, cols: 2, ratio: "3 / 2", treatment: "none" },
    Mono: { images, cols: 2, ratio: "3 / 2", treatment: "mono" },
    Duotone: { images, cols: 2, ratio: "3 / 2", treatment: "duotone" },
  },
  Downloads: {
    All: { brand },
    Selected: { brand, items: brand.downloads?.slice(0, 1) },
    Empty: { brand, items: [] },
  },
  LayoutGrid: {
    "Twelve columns": layout,
    "Four columns": { ...layout, columns: 4 },
  },
} satisfies Samples;
