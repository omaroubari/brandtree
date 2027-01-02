import { useState } from "react";
import { FileIcon } from "@phosphor-icons/react/File";
import { LinkSimpleIcon } from "@phosphor-icons/react/LinkSimple";
import {
  ToggleGroup,
  ToggleGroupItem,
} from "brandtree/components/ui/toggle-group.tsx";
import type { BrandConfig } from "brandtree/brand";
import Choice from "./Choice";
import type { Controls } from "./Editor";
import { FieldControl, FieldGroup, title } from "./Fields";
import PanelSection from "./PanelSection";
import { configKeys, hasChanges, pathLabel, type Config } from "./config";
import "./typography.css";

type Props = { controls: Controls };
type Font = NonNullable<Config["fonts"]>[number];
const root = ["brand", "typography"];
const stacks = ["display", "text", "mono"] as const;
type Stack = (typeof stacks)[number];

function family(id: Stack) {
  return `var(--font-${id}, ${id === "mono" ? "monospace" : "system-ui"})`;
}

// During server rendering React serializes inline styles as a declaration list.
function metric(value: string) {
  return /[;{}]/.test(value) ? undefined : value;
}

function Scale({ controls }: Props) {
  const { typography, meta } = controls.config.brand;
  if (!typography.scale.length) return <small>No type styles configured</small>;
  return typography.scale.map((style, index) => {
    const path = [...root, "scale", index];
    const {
      size,
      lineHeight,
      tracking,
      font,
      weight,
      transform,
      sample,
      ...details
    } = style;
    return (
      <PanelSection
        key={style.id}
        title={style.name || style.id}
        description={`${size} · ${weight ?? 400}`}
        modified={hasChanges(controls.changes, path)}
        preview={
          <span
            className="type-sample"
            dir="auto"
            style={{
              fontFamily: family(font ?? "text"),
              fontSize: metric(size),
              lineHeight: metric(lineHeight),
              letterSpacing: metric(tracking),
              fontWeight: weight ?? 400,
              textTransform: transform,
            }}>
            {sample || meta.name || style.name}
          </span>
        }>
        <FieldControl
          controls={controls}
          path={[...path, "size"]}
          value={size}
          stacked
        />
        <div className="type-metrics">
          <FieldGroup
            controls={controls}
            path={path}
            value={{ lineHeight, tracking, font, weight }}
          />
        </div>
        <FieldGroup
          controls={controls}
          path={path}
          value={{ transform, sample, ...details }}
        />
      </PanelSection>
    );
  });
}

function Families({ controls }: Props) {
  const {
    brand: { typography },
    fonts,
  } = controls.config;
  return stacks.map((id) => {
    const path = [...root, id];
    const index = typography.families.findIndex((item) => item.id === id);
    const details = [...root, "families", index];
    const stack = typography[id];
    const variable = stack.match(/^\s*var\(\s*(--[\w-]+)(?=\s*[,)])/u)?.[1];
    const font = fonts?.find((entry) => entry.cssVariable === variable);
    return (
      <PanelSection
        key={id}
        title={title(id)}
        description={font?.name || stack}
        defaultOpen={id === "display"}
        modified={
          hasChanges(controls.changes, path) ||
          hasChanges(controls.changes, details)
        }
        preview={
          <span className="type-sample" style={{ fontFamily: family(id) }}>
            Aa Bb Cc 0123456789
          </span>
        }>
        {fonts?.length ? (
          <div className="row">
            Font variable
            <Choice
              label={`${title(id)} font variable`}
              value={variable ?? "Custom stack"}
              options={fonts.map((entry) => entry.cssVariable)}
              onChange={(next) => {
                // Preserve explicit var() fallbacks and the rest of the CSS stack.
                const value = variable
                  ? stack.replace(variable, next)
                  : [`var(${next})`, stack].filter(Boolean).join(", ");
                if (value !== stack) controls.edit({ path, value });
              }}
            />
          </div>
        ) : null}
        <FieldControl
          controls={controls}
          path={path}
          label="CSS stack"
          value={stack}
        />
        {index >= 0 && (
          <fieldset className="settings-group">
            <legend>Family details</legend>
            <FieldGroup
              controls={controls}
              path={details}
              value={typography.families[index]}
            />
          </fieldset>
        )}
      </PanelSection>
    );
  });
}

function Weights({ controls }: Props) {
  const { weights } = controls.config.brand.typography;
  const [font, setFont] = useState<Stack>("display");
  if (!weights.length) return <small>No weights configured</small>;
  return (
    <>
      <div className="row">
        Preview family
        <Choice
          label="Preview family"
          value={font}
          options={stacks}
          onChange={setFont}
        />
      </div>
      {weights.map(({ weight, name, italic }, i) => {
        const path = [...root, "weights", i];
        return (
          <div key={weight} className="type-weight">
            <FieldControl
              controls={controls}
              path={[...path, "name"]}
              value={name}
              stacked={false}
              label={
                <>
                  <span
                    style={{
                      fontFamily: family(font),
                      fontWeight: weight,
                      fontStyle: italic ? "italic" : "normal",
                    }}>
                    Aa
                  </span>
                  <code title={pathLabel([...path, "weight"])}>{weight}</code>
                </>
              }
            />
            {italic !== undefined && (
              <FieldControl
                controls={controls}
                path={[...path, "italic"]}
                value={italic}
              />
            )}
          </div>
        );
      })}
    </>
  );
}

export function Typography({ controls }: Props) {
  const { scale, weights } = controls.config.brand.typography;
  const [view, setView] = useState(scale.length ? "Scale" : "Families");
  const views = [
    ["Scale", scale.length],
    ["Families", stacks.length],
    ["Weights", weights.length],
  ] as const;
  return (
    <>
      <ToggleGroup
        className="segments"
        aria-label="Typography settings"
        value={[view]}
        onValueChange={([next]) => {
          if (next) setView(next);
        }}>
        {views.map(([key, count]) => (
          <ToggleGroupItem key={key} value={key}>
            {key} <small>{count}</small>
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <div className="type-view" hidden={view !== "Scale"}>
        <Scale controls={controls} />
      </div>
      <div className="type-view" hidden={view !== "Families"}>
        <Families controls={controls} />
      </div>
      <div className="type-view" hidden={view !== "Weights"}>
        <Weights controls={controls} />
      </div>
    </>
  );
}

function fontUsage(brand: BrandConfig, variable: string) {
  const reference = new RegExp(`var\\(\\s*${variable}\\s*[,)]`);
  const uses = stacks
    .filter((id) => reference.test(brand.typography[id]))
    .map((id) => title(id));
  for (const [code, { typography }] of Object.entries(
    brand.localeOverrides ?? {},
  )) {
    for (const id of stacks) {
      if (reference.test(typography?.[id] ?? ""))
        uses.push(`${title(id)} (${code})`);
    }
  }
  return uses;
}

function FontSettings({
  controls,
  font,
  index,
}: Props & { font: Font; index: number }) {
  const path = ["fonts", index];
  const { name, provider, cssVariable, options, fallbacks, ...settings } = {
    options: undefined,
    ...font,
  };
  return (
    <PanelSection
      title={name}
      description={
        <span title={pathLabel([...path, "provider"])}>{provider}</span>
      }
      defaultOpen={index === 0}
      modified={hasChanges(controls.changes, path)}
      preview={
        <span className="font-summary">
          <code title={pathLabel([...path, "cssVariable"])}>{cssVariable}</code>
          <small>
            <LinkSimpleIcon size={13} />
            {fontUsage(controls.config.brand, cssVariable).join(", ") ||
              "No linked stacks"}
          </small>
        </span>
      }>
      <FieldControl controls={controls} path={[...path, "name"]} value={name} />
      {options?.variants.map(({ src, ...details }, i) => {
        const variant = [...path, "options", "variants", i];
        return (
          <PanelSection
            key={i}
            icon={FileIcon}
            title={
              options.variants.length === 1 ? "Font files" : `Variant ${i + 1}`
            }
            description={[details.weight, details.style]
              .filter((value) => value !== undefined)
              .join(" · ")}
            defaultOpen={options.variants.length === 1}
            modified={hasChanges(controls.changes, variant)}>
            {src.map((source, j) => (
              <FieldControl
                key={j}
                controls={controls}
                path={[...variant, "src", j]}
                label={src.length === 1 ? "Source file" : `Source ${j + 1}`}
                value={source}
              />
            ))}
            {configKeys(details).length > 0 && (
              <FieldGroup controls={controls} path={variant} value={details} />
            )}
          </PanelSection>
        );
      })}
      {fallbacks && (
        <PanelSection
          title="Fallbacks"
          description={fallbacks.join(", ")}
          modified={hasChanges(controls.changes, [...path, "fallbacks"])}>
          {fallbacks.length ? (
            fallbacks.map((value, i) => (
              <FieldControl
                key={i}
                controls={controls}
                path={[...path, "fallbacks", i]}
                value={value}
                label={`Fallback ${i + 1}`}
                stacked={false}
              />
            ))
          ) : (
            <small>No fallbacks configured</small>
          )}
        </PanelSection>
      )}
      {configKeys(settings).length > 0 && (
        <FieldGroup controls={controls} path={path} value={settings} />
      )}
    </PanelSection>
  );
}

export function Fonts({ controls }: Props) {
  const { fonts } = controls.config;
  if (!fonts?.length) return <small>No fonts configured</small>;
  return (
    <>
      {fonts.map((font, index) => (
        <FontSettings
          key={font.cssVariable}
          controls={controls}
          font={font}
          index={index}
        />
      ))}
      {fonts.some(({ provider }) => provider === "local") && (
        <small>
          Preview uses the original local files. Save source changes to your
          project and restart the editor to load new files.
        </small>
      )}
      {fonts.some(({ provider }) => provider !== "local") && (
        <small>Remote fonts use system fallbacks in the preview.</small>
      )}
    </>
  );
}
