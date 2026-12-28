import type { HTMLAttributes } from "astro/types";
import { z } from "zod";
import type { BrandConfig } from "../../brand/schema";
import type { UIStrings } from "../../core/i18n-ui";

import { readClearspaceViewBox } from "./clearspace-svg";

const normalizedWidth = 100;
const point = z.tuple([z.number(), z.number()]);
const length = z.number().positive();
const viewBox = z.tuple([z.number(), z.number(), length, length]);
const label = z.string().trim().min(1).optional();
const unit = z.union([
  length,
  z.strictObject({ size: length, label }),
  z.strictObject({
    from: point,
    to: point,
    label,
  }),
  z.strictObject({
    src: z.string().min(1),
    axis: z.enum(["width", "height"]).default("height"),
    size: length.optional(),
    label,
  }),
]);
const sides = ["top", "right", "bottom", "left"] as const;
const space = z.union([
  z.string(),
  z.strictObject({
    top: z.string(),
    right: z.string(),
    bottom: z.string(),
    left: z.string(),
  }),
]);
const geometry = z.object({
  viewBox,
  units: z.record(z.string().regex(/^[A-Za-z]+$/), unit),
  space: space.default("1X"),
});
const guides = z.strictObject({
  boundaries: z.boolean().default(true),
  dimensions: z.boolean().default(true),
  measurements: z
    .union([z.boolean(), z.enum(["text", "symbol", "both"])])
    .default("text"),
  labels: z.boolean().default(true),
  corners: z.boolean().default(false),
});

export interface ClearspaceProps
  extends HTMLAttributes<"div">, Partial<z.input<typeof geometry>> {
  brand: BrandConfig;
  ui: UIStrings;
  mark?: "logotype" | "brandmark";
  guides?: z.input<typeof guides>;
}

// Both renderers consume the same lengths and descriptions, including in RTL.
export function resolveClearspace(
  props: ClearspaceProps,
  readBox = readClearspaceViewBox,
) {
  const { brand, ui, mark = "logotype" } = props;
  const legacy = props.units === undefined && props.viewBox === undefined;
  const rule = brand.logo.clearspace;
  if (legacy && !rule)
    throw new Error("LogoClearspace requires viewBox and units.");
  const boxFor = (src: string) => {
    const result = viewBox.safeParse(readBox(src));
    if (!result.success)
      throw new Error(`LogoClearspace: ${src} needs a valid SVG viewBox.`);
    return result.data;
  };
  const parsed = geometry.safeParse(
    legacy && rule
      ? {
          viewBox: [0, 0, brand.logo[mark].aspect, 1],
          units: {
            X: (rule.ratio * normalizedWidth) / brand.logo[mark].aspect,
          },
          space: props.space,
        }
      : {
          ...props,
          viewBox: props.viewBox ?? boxFor(brand.logo[mark].onLight),
        },
  );
  if (!parsed.success)
    throw new Error("LogoClearspace: " + parsed.error.message);
  const {
    viewBox: [, , sourceWidth, sourceHeight],
    units,
    space,
  } = parsed.data;
  // Only lengths measured from the original SVG need conversion.
  // Numeric units and explicit size overrides are already normalized.
  const scale = normalizedWidth / sourceWidth;
  const references = new Map(
    Object.entries(units).map(([symbol, value]) => {
      let size: number;
      let artwork: { src: string; axis: "width" | "height" } | undefined;
      const label =
        typeof value === "number"
          ? legacy
            ? rule?.unit
            : undefined
          : value.label;
      if (typeof value === "number") size = value;
      else if ("src" in value) {
        const src =
          value.src === "brandmark" || value.src === "logotype"
            ? brand.logo[value.src].onLight
            : value.src;
        size =
          value.size ?? boxFor(src)[value.axis === "width" ? 2 : 3] * scale;
        artwork = { src, axis: value.axis };
      } else if ("from" in value) {
        size =
          scale *
          Math.hypot(value.to[0] - value.from[0], value.to[1] - value.from[1]);
      } else {
        size = value.size;
      }
      if (!Number.isFinite(size) || size <= 0)
        throw new Error(`LogoClearspace: invalid length for ${symbol}`);
      const description = label
        ? ui.logo.clearspaceInstruction
            .replace("{symbol}", symbol)
            .replace("{unit}", () => label)
        : symbol;
      // The artwork is 100 units wide, so size already represents a percentage.
      const percentage = size < 0.01 ? size.toPrecision(2) : size.toFixed(2);
      const dimension = legacy
        ? undefined
        : ui.logo.clearspaceDimension.replace(
            "{size}",
            String(Number(percentage)),
          );
      return [
        symbol,
        { symbol, size, description, dimension, artwork },
      ] as const;
    }),
  );
  const options = guides.parse({ corners: legacy, ...props.guides });
  let summary = ui.logo.clearspaceSides;
  const gaps = sides.map((side) => {
    const text = typeof space === "string" ? space : space[side];
    const match = /^(\d+(?:\.\d+)?|\.\d+)?([A-Za-z]+)$/.exec(text);
    const ref = match && references.get(match[2]!);
    const size = Number(match?.[1] ?? 1) * (ref?.size ?? NaN);
    if (!ref || !Number.isFinite(size))
      throw new Error(
        `LogoClearspace: invalid ${side} space "${text}". Check the multiplier and unit name.`,
      );
    summary = summary.replace(`{${side}}`, text);
    const showSymbol =
      options.measurements === "symbol" || options.measurements === "both";
    const artwork = showSymbol ? ref.artwork : undefined;
    const showText =
      options.measurements && (!artwork || options.measurements === "both");
    return { side, text, size, artwork, unitSize: ref.size, showText };
  });
  const [top, right, bottom, left] = gaps.map((g) => g.size) as [
    number,
    number,
    number,
    number,
  ];
  return {
    width: normalizedWidth,
    height: sourceHeight * scale,
    top,
    right,
    bottom,
    left,
    gaps,
    summary,
    references: [...references.values()],
    guides: options,
  };
}
