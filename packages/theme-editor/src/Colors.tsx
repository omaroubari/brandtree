import { useRef, useState, type Ref } from "react";
import { ArrowCounterClockwiseIcon } from "@phosphor-icons/react/ArrowCounterClockwise";
import { ArrowUpRightIcon } from "@phosphor-icons/react/ArrowUpRight";
import { CheckIcon } from "@phosphor-icons/react/Check";
import { PencilSimpleIcon } from "@phosphor-icons/react/PencilSimple";
import { Button } from "brandtree/components/ui/button.tsx";
import { Input } from "brandtree/components/ui/input.tsx";
import {
  ToggleGroup,
  ToggleGroupItem,
} from "brandtree/components/ui/toggle-group.tsx";
import {
  colorCss,
  colorToHex,
  contrastGrade,
  contrastRatio,
  resolveColor,
  shadeSteps,
  type BrandColorValue,
  type BrandConfig,
} from "brandtree/brand";
import type { Controls, Mode } from "./Editor";
import { hasChanges, pathLabel } from "./config";
import { colorUsage } from "./color-usage";
import { FieldGroup, ShadeInput, TokenChoice } from "./Fields";
import PanelSection from "./PanelSection";
import "./colors.css";

type Props = { controls: Controls; mode: Mode };

function inkFor(brand: BrandConfig, value: BrandColorValue) {
  const black = resolveColor(brand, "black").value;
  const white = resolveColor(brand, "white").value;
  return contrastRatio(value, black) > contrastRatio(value, white)
    ? black
    : white;
}

function FamilyName({
  controls,
  index,
}: {
  controls: Controls;
  index: number;
}) {
  const { name, id } = controls.config.brand.colors.palette[index];
  const path = ["brand", "colors", "palette", index, "name"];
  const [editing, setEditing] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  if (!editing)
    return (
      <Button
        ref={button}
        variant="ghost"
        className="family-name"
        aria-label={`Rename ${name || id}`}
        onClick={() => setEditing(true)}>
        <bdi>{name || id}</bdi>
        <PencilSimpleIcon />
      </Button>
    );
  return (
    <Input
      autoFocus
      aria-label={pathLabel(path)}
      defaultValue={name}
      dir="auto"
      onFocus={(e) => e.currentTarget.select()}
      onKeyDown={(e) => {
        if (e.nativeEvent.isComposing || !["Enter", "Escape"].includes(e.key))
          return;
        if (e.key === "Escape") e.currentTarget.value = name;
        e.currentTarget.blur();
        requestAnimationFrame(() => button.current?.focus());
      }}
      onBlur={(e) => {
        const value = e.currentTarget.value.trim();
        if (value && value !== name) controls.edit({ path, value });
        setEditing(false);
      }}
    />
  );
}

function Ramp({
  controls,
  index,
  token,
  select,
}: {
  controls: Controls;
  index: number;
  token: string;
  select: (id: string) => void;
}) {
  const { brand } = controls.config;
  const family = brand.colors.palette[index];
  const [hint, setHint] = useState<(typeof shadeSteps)[number] | null>(null);
  return (
    <div className="family">
      <div className="row">
        <FamilyName controls={controls} index={index} />
        {hint && (
          <code>
            {hint} · {colorToHex(family.shades[hint])}
          </code>
        )}
      </div>
      <ToggleGroup
        className="ramp"
        aria-label={`${family.name} shades`}
        value={[token]}
        onValueChange={([next]) => {
          if (next) select(next);
        }}>
        {shadeSteps.map((step) => {
          const id = `${family.id}-${step}`;
          const value = family.shades[step];
          return (
            <ToggleGroupItem
              key={id}
              value={id}
              aria-label={id}
              onMouseEnter={() => setHint(step)}
              onMouseLeave={() => setHint(null)}
              onFocus={() => setHint(step)}
              onBlur={() => setHint(null)}>
              <i style={{ background: colorCss(value) }}>
                {token === id && (
                  <CheckIcon
                    weight="bold"
                    color={colorCss(inkFor(brand, value))}
                  />
                )}
              </i>
              {step}
            </ToggleGroupItem>
          );
        })}
      </ToggleGroup>
    </div>
  );
}

function Usage({ brand, token }: { brand: BrandConfig; token: string }) {
  const groups = Object.entries(colorUsage(brand, token)).filter(
    ([, items]) => items.length,
  );
  const total = groups.reduce((sum, [, items]) => sum + items.length, 0);
  if (!total) return <small>No references to this shade</small>;
  return (
    <PanelSection
      title="Used by"
      description={`${total} ${total === 1 ? "reference" : "references"}`}>
      <dl className="shade-usage">
        {groups.map(([title, items]) => (
          <div key={title}>
            <dt>{title}</dt>
            <dd>{items.join(", ")}</dd>
          </div>
        ))}
      </dl>
    </PanelSection>
  );
}

type Selection = {
  controls: Controls;
  token: string;
  select: (token: string) => void;
  picker: Ref<HTMLInputElement>;
};

function Palette({ controls, token, select, picker }: Selection) {
  const { brand } = controls.config;
  const { palette } = brand.colors;
  if (!palette.length) return <small>No palette families configured</small>;
  const { family, shade } = resolveColor(brand, token);
  if (!family || !shade) return null;
  const index = palette.indexOf(family);
  const path = ["brand", "colors", "palette", index, "shades", String(shade)];
  const value = family.shades[shade];
  const original = controls.initial.brand.colors.palette[index].shades[shade];
  return (
    <>
      {palette.map((f, i) => (
        <Ramp
          key={f.id}
          controls={controls}
          index={i}
          token={token}
          select={select}
        />
      ))}
      <div className="picker row">
        <code>{token}</code>
        <ShadeInput
          ref={picker}
          key={token}
          controls={controls}
          path={path}
          value={value}
        />
        <Button
          size="icon-sm"
          variant="ghost"
          aria-label={`Reset ${token}`}
          title={`Restore ${token} to ${colorCss(original)}`}
          disabled={!hasChanges(controls.changes, path)}
          onClick={() => controls.edit({ path, value: original })}>
          <ArrowCounterClockwiseIcon />
        </Button>
      </div>
      {value.space === "oklch" && (
        <small>Editing converts this OKLCH shade to opaque hex.</small>
      )}
      <Usage brand={brand} token={token} />
    </>
  );
}

function Swatches({
  controls,
  editShade,
}: {
  controls: Controls;
  editShade: (token: string) => void;
}) {
  const { brand } = controls.config;
  const { swatches } = brand.colors;
  if (!swatches.length) return <small>No swatches configured</small>;
  return swatches.map(({ color, cmyk, ...details }, index) => {
    const path = ["brand", "colors", "swatches", index];
    const { family, value } = resolveColor(brand, color);
    const text = details.on
      ? resolveColor(brand, details.on).value
      : inkFor(brand, value);
    // A translucent swatch depends on the surface behind it.
    const translucent = [value, text].some(
      (color) => color.space === "oklch" && (color.alpha ?? 1) < 1,
    );
    const ratio = translucent ? null : contrastRatio(value, text);
    return (
      <PanelSection
        key={details.id}
        title={details.name || details.id}
        modified={hasChanges(controls.changes, path)}
        action={
          <TokenChoice
            controls={controls}
            path={[...path, "color"]}
            value={color}
          />
        }>
        <div className="row swatch-preview">
          <span style={{ background: colorCss(value), color: colorCss(text) }}>
            Aa
          </span>
          <div>
            <code>{colorToHex(value)}</code>
            {ratio !== null && (
              <small>
                {ratio.toFixed(2)}:1 · {contrastGrade(ratio)}
              </small>
            )}
          </div>
          {family ? (
            <Button
              variant="ghost"
              size="sm"
              aria-label={`Edit shade ${color}`}
              onClick={() => editShade(color)}>
              Edit shade <ArrowUpRightIcon />
            </Button>
          ) : (
            <small>Built-in color</small>
          )}
        </div>
        <FieldGroup controls={controls} path={path} value={details} />
        {cmyk && (
          <fieldset className="cmyk">
            <legend>CMYK</legend>
            <FieldGroup
              controls={controls}
              path={[...path, "cmyk"]}
              value={cmyk}
            />
          </fieldset>
        )}
      </PanelSection>
    );
  });
}

export function Colors({ controls, mode }: Props) {
  const { brand } = controls.config;
  const colors = brand.colors;
  const [tab, setTab] = useState(
    colors.palette.length ? "palette" : "swatches",
  );
  const [token, select] = useState(() => {
    const primary = brand.theme[mode].primary;
    if (!colors.palette.length || resolveColor(brand, primary).family)
      return primary;
    return `${colors.palette[0].id}-500`;
  });
  const picker = useRef<HTMLInputElement>(null);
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
      <div className="color-view" hidden={tab !== "palette"}>
        <Palette
          controls={controls}
          token={token}
          select={select}
          picker={picker}
        />
      </div>
      <div className="color-view" hidden={tab !== "swatches"}>
        <Swatches
          controls={controls}
          editShade={(shade) => {
            select(shade);
            setTab("palette");
            requestAnimationFrame(() => picker.current?.focus());
          }}
        />
      </div>
    </>
  );
}
