import { useMemo, useState } from "react";
import { ImageBrokenIcon } from "@phosphor-icons/react/ImageBroken";
import { MoonIcon } from "@phosphor-icons/react/Moon";
import { SunIcon } from "@phosphor-icons/react/Sun";
import {
  ToggleGroup,
  ToggleGroupItem,
} from "brandtree/components/ui/toggle-group.tsx";
import { colorCss, resolveColor } from "brandtree/brand";
import type { Controls, Mode } from "./Editor";
import { hasChanges, type Path } from "./config";
import { FieldControl } from "./Fields";
import "./logo.css";

const root = ["brand", "logo"];
const marks = ["logotype", "brandmark"] as const;

function Colorways({ controls, mask }: { controls: Controls; mask?: string }) {
  const { brand } = controls.config;
  const { colorways } = brand.logo;
  const [selected, setSelected] = useState(0);
  const path = [...root, "colorways"];
  const color = (token: string) => colorCss(resolveColor(brand, token).value);
  // All pairs use the same silhouette, which can be a large data URL.
  const maskImage = useMemo(
    () => (mask ? `url(${JSON.stringify(mask)})` : undefined),
    [mask],
  );
  if (!colorways.length) return <small>No colorways configured</small>;
  const current = colorways[selected];
  const pair = [...path, selected];
  return (
    <fieldset className="settings-group">
      <legend className="logo-legend">
        Colorways
        <code title="Colorway ID">{current.id}</code>
      </legend>
      <ToggleGroup
        className="logo-choices"
        aria-label="Logo colorways"
        value={[String(selected)]}
        onValueChange={([next]) => {
          if (next !== undefined) setSelected(Number(next));
        }}>
        {colorways.map(({ id, label, fg, bg }, index) => {
          const name =
            label ||
            id.replaceAll("-", " ").replace(/^./, (c) => c.toUpperCase()) ||
            `Colorway ${index + 1}`;
          const modified = hasChanges(controls.changes, [...path, index]);
          return (
            <ToggleGroupItem
              key={id}
              value={String(index)}
              title={`${name} · ${fg} on ${bg}`}
              aria-description={modified ? "Modified" : undefined}>
              <span
                className="logo-pair"
                aria-hidden="true"
                style={{ background: color(bg), color: color(fg) }}>
                {maskImage ? (
                  <span className="logo-mask" style={{ maskImage }} />
                ) : (
                  <i />
                )}
              </span>
              <span className="logo-caption">
                <bdi>{name}</bdi>
                {modified && <i className="modified" aria-hidden="true" />}
              </span>
            </ToggleGroupItem>
          );
        })}
      </ToggleGroup>
      <div className="logo-columns">
        <FieldControl
          controls={controls}
          path={[...pair, "fg"]}
          label="Foreground"
          value={current.fg}
        />
        <FieldControl
          controls={controls}
          path={[...pair, "bg"]}
          label="Background"
          value={current.bg}
        />
      </div>
      {current.label !== undefined && (
        <FieldControl
          controls={controls}
          path={[...pair, "label"]}
          value={current.label}
        />
      )}
    </fieldset>
  );
}

export function Logo({ controls, mode }: { controls: Controls; mode: Mode }) {
  const { brand } = controls.config;
  const { logo } = brand;
  const [mark, setMark] = useState<(typeof marks)[number]>("logotype");
  const [broken, setBroken] = useState<string[]>([]);
  const { onLight, onDark, aspect, altText } = logo[mark];
  const path = [...root, mark];

  // A typed path is an editable config value, never a URL to fetch.
  function source(file: string) {
    const url = controls.artwork[file];
    if (
      typeof url === "string" &&
      url.startsWith("data:image/") &&
      !broken.includes(file)
    )
      return url;
  }

  function fileRow(field: Path, file: string, scheme: Mode, label: string) {
    const src = source(file);
    const favicon = field.at(-1) === "favicon";
    const background = resolveColor(brand, brand.theme[scheme].background);
    return (
      <div className="logo-file">
        {src ? (
          <img
            alt={
              favicon ? "Favicon" : (altText ?? `${brand.meta.name} ${mark}`)
            }
            src={src}
            style={{
              background: colorCss(background.value),
              colorScheme: scheme,
            }}
            onError={() => setBroken((current) => [...current, file])}
          />
        ) : (
          <small>
            <ImageBrokenIcon />
            No preview
          </small>
        )}
        <FieldControl
          controls={controls}
          path={field}
          value={file}
          label={
            <>
              {!favicon && (scheme === "light" ? <SunIcon /> : <MoonIcon />)}
              {label}
            </>
          }
        />
      </div>
    );
  }

  return (
    <>
      <ToggleGroup
        className="segments"
        aria-label="Logo artwork"
        value={[mark]}
        onValueChange={([next]) => {
          if (next === "logotype" || next === "brandmark") setMark(next);
        }}>
        {marks.map((key) => (
          <ToggleGroupItem key={key} value={key}>
            {key}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      {fileRow([...path, "onLight"], onLight, "light", "On light")}
      {fileRow([...path, "onDark"], onDark, "dark", "On dark")}
      <FieldControl
        controls={controls}
        path={[...path, "aspect"]}
        value={aspect}
        label="Aspect ratio"
        stacked={false}
      />
      {altText !== undefined && (
        <FieldControl
          controls={controls}
          path={[...path, "altText"]}
          value={altText}
        />
      )}
      {/* LogoColorways uses the light artwork's silhouette in both themes. */}
      <Colorways controls={controls} mask={source(onLight)} />
      <fieldset className="settings-group">
        <legend>Minimum size</legend>
        <div className="logo-columns">
          {(["digital", "print"] as const).map((key) => (
            <FieldControl
              key={key}
              controls={controls}
              path={[...root, "minSize", key]}
              value={logo.minSize[key]}
              stacked
            />
          ))}
        </div>
      </fieldset>
      {logo.favicon !== undefined &&
        fileRow([...root, "favicon"], logo.favicon, mode, "Favicon")}
      {logo.pronunciation !== undefined && (
        <FieldControl
          controls={controls}
          path={[...root, "pronunciation"]}
          value={logo.pronunciation}
        />
      )}
    </>
  );
}
