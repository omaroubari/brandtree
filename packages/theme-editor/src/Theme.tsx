import { MoonIcon } from "@phosphor-icons/react/Moon";
import { SunIcon } from "@phosphor-icons/react/Sun";
import { WarningIcon } from "@phosphor-icons/react/Warning";
import {
  colorCss,
  contrastGrade,
  contrastRatio,
  resolveColor,
  type BrandScheme,
} from "brandtree/brand";
import Choice from "./Choice";
import type { Controls, Mode } from "./Editor";
import { TokenChoice } from "./Fields";
import PanelSection from "./PanelSection";
import { hasChanges, pathLabel } from "./config";
import { themeLabels } from "./theme-labels";
import "./theme.css";

type Props = { controls: Controls; mode: Mode };
type Role = keyof BrandScheme;
type Pair = [Role, Role];

// Only score roles with a designated foreground color. Borders and charts can
// appear on several different surfaces.
const groups: { title: string; pairs?: Pair[]; roles?: Role[] }[] = [
  {
    title: "Surfaces",
    pairs: [
      ["background", "foreground"],
      ["card", "cardForeground"],
      ["popover", "popoverForeground"],
    ],
  },
  {
    title: "Secondary colors & states",
    pairs: [
      ["secondary", "secondaryForeground"],
      ["muted", "mutedForeground"],
      ["accent", "accentForeground"],
      ["destructive", "destructiveForeground"],
    ],
  },
  { title: "Borders & focus", roles: ["border", "input", "ring"] },
  {
    title: "Charts",
    roles: ["chart1", "chart2", "chart3", "chart4", "chart5"],
  },
  {
    title: "Sidebar",
    pairs: [
      ["sidebar", "sidebarForeground"],
      ["sidebarPrimary", "sidebarPrimaryForeground"],
      ["sidebarAccent", "sidebarAccentForeground"],
    ],
    roles: ["sidebarBorder", "sidebarRing"],
  },
];

function RoleField({ controls, mode, role }: Props & { role: Role }) {
  const path = ["brand", "theme", mode, role];
  const value = controls.config.brand.theme[mode][role];
  const label = themeLabels[role];
  return (
    <div className="field theme-role" title={pathLabel(path)}>
      <span>
        {label}
        {hasChanges(controls.changes, path) && (
          <i className="modified" aria-label="Modified" />
        )}
      </span>
      <TokenChoice
        controls={controls}
        path={path}
        value={value}
        label={label}
      />
    </div>
  );
}

function RolePair({ controls, mode, pair }: Props & { pair: Pair }) {
  const { brand } = controls.config;
  const scheme = brand.theme[mode];
  const [background, text] = pair.map(
    (role) => resolveColor(brand, scheme[role]).value,
  );
  const translucent = [background, text].some(
    (value) => value.space === "oklch" && (value.alpha ?? 1) < 1,
  );
  const ratio = translucent ? null : contrastRatio(background, text);
  return (
    <div className="theme-pair">
      {pair.map((role) => (
        <RoleField controls={controls} mode={mode} role={role} key={role} />
      ))}
      <small className="theme-contrast">
        <span
          aria-hidden="true"
          style={{ background: colorCss(background), color: colorCss(text) }}>
          Aa
        </span>
        {ratio === null ? (
          "Contrast depends on the surface"
        ) : (
          <>
            <span className="visually-hidden">Contrast </span>
            {ratio.toFixed(2)}:1 · {contrastGrade(ratio)}
            {ratio < 4.5 && <WarningIcon size={14} />}
          </>
        )}
      </small>
    </div>
  );
}

export function Theme({ controls, mode }: Props) {
  const { brand } = controls.config;
  const scheme = brand.theme[mode];
  const defaultPath = ["brand", "theme", "default"];
  return (
    <>
      <div className="field theme-default" title={pathLabel(defaultPath)}>
        <span>
          Default theme
          {hasChanges(controls.changes, defaultPath) && (
            <i className="modified" aria-label="Modified" />
          )}
        </span>
        <Choice
          label="Default theme"
          options={["system", "light", "dark"] as const}
          value={brand.theme.default}
          onChange={(value) => controls.edit({ path: defaultPath, value })}
        />
      </div>
      <div className="row theme-mode">
        <span>
          {mode === "light" ? <SunIcon /> : <MoonIcon />}
          {mode === "light" ? "Light mode" : "Dark mode"}
        </span>
        <code>brand.theme.{mode}</code>
      </div>
      <RolePair
        controls={controls}
        mode={mode}
        pair={["primary", "primaryForeground"]}
      />
      {groups.map(({ title, pairs = [], roles = [] }) => {
        const all = [...pairs.flat(), ...roles];
        return (
          <PanelSection
            key={title}
            title={title}
            modified={all.some((role) =>
              hasChanges(controls.changes, ["brand", "theme", mode, role]),
            )}
            preview={
              <span className="theme-samples" aria-hidden="true">
                {all.map((role) => (
                  <i
                    key={role}
                    title={`${themeLabels[role]} · ${scheme[role]}`}
                    style={{
                      background: colorCss(
                        resolveColor(brand, scheme[role]).value,
                      ),
                    }}
                  />
                ))}
              </span>
            }>
            {pairs.map((pair) => (
              <RolePair
                controls={controls}
                mode={mode}
                pair={pair}
                key={pair[0]}
              />
            ))}
            {roles.map((role) => (
              <RoleField
                controls={controls}
                mode={mode}
                role={role}
                key={role}
              />
            ))}
          </PanelSection>
        );
      })}
    </>
  );
}
