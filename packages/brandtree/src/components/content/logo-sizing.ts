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
