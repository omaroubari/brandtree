import { useState } from "react";
import { Button } from "brandtree/components/ui/button.tsx";
import {
  ToggleGroup,
  ToggleGroupItem,
} from "brandtree/components/ui/toggle-group.tsx";
import {
  colorCss,
  contrastGrade,
  contrastRatio,
  resolveColor,
  schemeRoles,
  shadeSteps,
} from "brandtree/brand";
import type { Controls, Mode } from "./Editor";
import { FieldControl, FieldGroup, ShadeInput, TokenChoice } from "./Fields";
import Choice from "./Choice";

type Props = { controls: Controls; mode: Mode };

function Palette({ controls, mode }: Props) {
  const { brand } = controls.config;
  const { palette } = brand.colors;
  const [selected, select] = useState(brand.theme[mode].primary);
  const { family = palette[0], shade = 500 } = resolveColor(brand, selected);
  if (!family) return <small>No palette families configured</small>;
  const index = palette.indexOf(family);
  const token = `${family.id}-${shade}`;
  const uses = (["light", "dark"] as const).flatMap((scheme) =>
    schemeRoles
      .filter((role) => brand.theme[scheme][role] === token)
      .map((role) => `${scheme}.${role}`),
  );
  const value = family.shades[shade];
  return (
    <>
      {palette.map((f, i) => (
        <div className="family" key={f.id}>
          <FieldControl
            controls={controls}
            path={["brand", "colors", "palette", i, "name"]}
            value={f.name}
          />
          <div className="ramp">
            {shadeSteps.map((step) => {
              const id = `${f.id}-${step}`;
              return (
                <Button
                  key={id}
                  variant="ghost"
                  aria-label={id}
                  aria-pressed={id === token}
                  title={id}
                  onClick={() => select(id)}>
                  <i style={{ background: colorCss(f.shades[step]) }} />
                  {step}
                </Button>
              );
            })}
          </div>
        </div>
      ))}
      <div className="picker row">
        <div>
          <strong>{token}</strong>
          <small title={uses.join(", ")}>
            {uses.length} theme {uses.length === 1 ? "role" : "roles"}
          </small>
        </div>
        <ShadeInput
          key={token}
          controls={controls}
          path={["brand", "colors", "palette", index, "shades", String(shade)]}
          value={value}
        />
      </div>
      {value.space === "oklch" && (
        <small>Editing converts this OKLCH shade to opaque hex.</small>
      )}
    </>
  );
}

export function Colors({ controls, mode }: Props) {
  const [tab, setTab] = useState("palette");
  const colors = controls.config.brand.colors;
  return (
    <>
      <ToggleGroup
        className="segments"
        aria-label="Color settings"
        value={[tab]}
        onValueChange={([next]) => {
          if (next) setTab(next);
        }}>
        {(["palette", "swatches"] as const).map((key) => (
          <ToggleGroupItem key={key} value={key}>
            {key}
            <small>{colors[key].length}</small>
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      {tab === "palette" ? (
        <Palette controls={controls} mode={mode} />
      ) : (
        <FieldGroup
          controls={controls}
          path={["brand", "colors", "swatches"]}
          value={colors.swatches}
        />
      )}
    </>
  );
}

export function Theme({ controls, mode }: Props) {
  const { brand } = controls.config;
  const scheme = brand.theme[mode];
  const ratio = contrastRatio(
    resolveColor(brand, scheme.primary).value,
    resolveColor(brand, scheme.primaryForeground).value,
  );
  return (
    <>
      <div className="row">
        Site default
        <Choice
          label="Site default"
          options={["system", "light", "dark"] as const}
          value={brand.theme.default}
          onChange={(value) =>
            controls.edit({ path: ["brand", "theme", "default"], value })
          }
        />
      </div>
      <div className="scheme row">
        <code>brand.theme.{mode}</code>
        <small>
          Primary · {ratio.toFixed(2)}:1 · {contrastGrade(ratio)}
        </small>
      </div>
      <div className="roles">
        {schemeRoles.map((role) => (
          <div className="row" key={role}>
            <code>{role}</code>
            <TokenChoice
              controls={controls}
              path={["brand", "theme", mode, role]}
              value={scheme[role]}
            />
          </div>
        ))}
      </div>
    </>
  );
}
