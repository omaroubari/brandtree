import type { BrandConfig } from "../../brand/schema";
import type { UIStrings } from "../../core/i18n-ui";

export function logoMedia(ui: UIStrings) {
  return [
    {
      key: "screen",
      unit: "px",
      icon: "monitor",
      label: ui.logo.screen,
    },
    {
      key: "print",
      unit: "mm",
      icon: "printer",
      label: ui.typography.print,
    },
  ] as const;
}

interface LogoSpec {
  label: string;
  value: string;
  icon?: string;
}

export interface LogoSizeItem {
  mark: "logotype" | "brandmark";
  label?: string;
  width?: string;
  specs?: readonly LogoSpec[];
}

type ResolvedLogoSizeItem = Omit<LogoSizeItem, "specs"> & {
  specs: readonly (LogoSpec & { medium?: "screen" | "print" })[];
};

export function resolveLogoSizeItems(
  logo: BrandConfig["logo"],
  ui: UIStrings,
  authoredItems?: readonly LogoSizeItem[],
): ResolvedLogoSizeItem[] {
  if (authoredItems) {
    return authoredItems.map(({ specs, ...item }) => ({
      ...item,
      specs:
        specs ??
        (item.width ? [{ label: ui.logo.logoWidth, value: item.width }] : []),
    }));
  }

  const media = logoMedia(ui);
  const items: ResolvedLogoSizeItem[] = [];
  for (const mark of ["logotype", "brandmark"] as const) {
    const specs = [];
    for (const { key, icon, label } of media) {
      const size = logo[mark].minSize?.[key];
      if (!size) continue;
      specs.push({
        medium: key,
        icon,
        label,
        value: ui.logo.minimumValue.replace("{size}", size),
      });
    }
    if (specs.length) items.push({ mark, label: ui.logo[mark], specs });
  }
  return items;
}

// Only offer a mode when both marks have comparable, explicit dimensions.
function measurement(value: string | undefined, unit: "px" | "mm") {
  const match = (
    unit === "px" ? /^(\d+)\s*px$/i : /^(\d+(?:\.\d)?)\s*mm$/i
  ).exec(value?.trim() ?? "");
  return match ? Number(match[1]) : NaN;
}

export type LogoMinimums = {
  [Mark in "logotype" | "brandmark"]?: BrandConfig["logo"][Mark]["minSize"];
};

export function resolveLogoModes(
  logo: BrandConfig["logo"],
  ui: UIStrings,
  minSizes?: LogoMinimums,
) {
  const logotype = { ...logo.logotype.minSize, ...minSizes?.logotype };
  const brandmark = { ...logo.brandmark.minSize, ...minSizes?.brandmark };
  return logoMedia(ui)
    .map(({ key, unit, label, icon }) => ({
      unit,
      label,
      icon,
      full: measurement(logotype[key], unit),
      compact: measurement(brandmark[key], unit),
    }))
    .filter(
      ({ full, compact }) =>
        compact > 0 &&
        compact < full &&
        Number.isSafeInteger(Math.round(full * 10)),
    );
}

interface Minimums {
  compact: number;
  full: number;
}

export function resolveLogoChoice({
  width,
  available,
  compact,
  full,
}: Minimums & { width: number; available: number }) {
  if (width > available) return "overflow";
  if (width >= full) return "logotype";
  if (width >= compact) return "brandmark";
  return "none";
}

export function roundWidth(value: number, step: number) {
  const precision = 1 / step;
  return Math.max(1, Math.round(value * precision)) / precision;
}

export interface Dimensions {
  available: number;
  ratio: number;
}

export function resizeDimensions(
  current: Dimensions,
  available: number,
  locked: boolean,
  step: number,
): Dimensions {
  // Keep the requested ratio through rounding, or preserve the displayed width when unlocked.
  const ratio = locked
    ? current.ratio
    : roundWidth(current.available * current.ratio, step) / available;
  return { available, ratio };
}

export function resolveStops({
  available,
  compact,
  full,
  presets,
  step,
}: Minimums & { available: number; presets: readonly number[]; step: number }) {
  const stops = [
    { width: compact, share: null },
    { width: full, share: null },
    ...presets.map((share) => ({
      width: roundWidth((available * share) / 100, step),
      share,
    })),
  ]
    .filter(({ width }) => width <= available)
    .sort((a, b) => a.width - b.width);
  const ticks = [...new Set(stops.map(({ width }) => width))];
  return { stops, ticks };
}

export const snapRadius = 6; // CSS pixels on either side of a dot.

export function snapToTick(
  value: number,
  {
    ticks,
    trackWidth,
    step,
    available,
  }: {
    ticks: readonly number[];
    trackWidth: number;
    step: number;
    available: number;
  },
) {
  if (!trackWidth || value === step || value === available) return value;
  // Measure proximity in rendered pixels so the target stays usable at any scale.
  let distance = (snapRadius / trackWidth) * (available - step);
  let nearest = value;
  for (const tick of ticks) {
    const delta = Math.abs(tick - value);
    if (delta <= distance) {
      distance = delta;
      nearest = tick;
    }
  }
  return nearest;
}
