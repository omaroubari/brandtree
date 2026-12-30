import { useState, type ChangeEvent } from "react";
import { Input } from "brandtree/components/ui/input.tsx";
import { Textarea } from "brandtree/components/ui/textarea.tsx";
import { Switch } from "brandtree/components/ui/switch.tsx";
import {
  colorCss,
  colorToHex,
  resolveColor,
  shadeSteps,
  type BrandColorValue,
} from "brandtree/brand";
import {
  children,
  hasChanges,
  isShade,
  pathLabel,
  type Path,
  type Value,
} from "./config";
import type { Controls } from "./Editor";
import PanelSection from "./PanelSection";
import Choice from "./Choice";

type Props<T = unknown> = { controls: Controls; path: Path; value: T };
function title(key: string | number, parent?: string | number) {
  if (typeof key === "number" && parent === "cmyk")
    return ["Cyan", "Magenta", "Yellow", "Black"][key];
  if (typeof key === "number") return `Item ${key + 1}`;
  if (["cmyk", "url", "id", "og"].includes(key)) return key.toUpperCase();
  return key
    .replace(/^[a-z]/, (c) => c.toUpperCase())
    .replace(/[A-Z]/g, (c, i) => (i ? " " + c.toLowerCase() : c));
}

export function FieldGroup({ controls, path, value }: Props) {
  if (!value || typeof value !== "object" || isShade(path))
    return (
      <FieldControl controls={controls} path={path} value={value as Value} />
    );

  const entries = children(value, path);
  const swatches = path[2] === "swatches";
  if (!entries.length) return <small>No entries in {pathLabel(path)}</small>;
  return (
    <>
      {entries.map(({ path: child, value: item }) => {
        const key = child.at(-1)!;
        const id = pathLabel(child);
        if (!item || typeof item !== "object" || isShade(child))
          return (
            <FieldControl
              key={id}
              controls={controls}
              path={child}
              value={item as Value}
            />
          );
        const record = item as Record<string, unknown>;
        const locale =
          path.at(-1) === "localeOverrides"
            ? controls.config.i18n?.locales.find(
                (locale) => locale.code === key,
              )
            : undefined;
        const heading =
          typeof key === "number"
            ? String(
                record.name ||
                  record.label ||
                  record.id ||
                  record.code ||
                  title(key),
              )
            : locale?.label || title(key);
        const description =
          typeof key === "number"
            ? String(
                record.color ??
                  record.id ??
                  record.weight ??
                  record.code ??
                  `[${key}]`,
              )
            : Array.isArray(item)
              ? String(item.length)
              : locale?.code;
        return (
          <PanelSection
            key={id}
            title={heading}
            description={description !== heading ? description : undefined}
            swatch={
              swatches && typeof record.color === "string"
                ? colorReference(controls, record.color)
                : undefined
            }>
            <FieldGroup controls={controls} path={child} value={item} />
          </PanelSection>
        );
      })}
    </>
  );
}

function optionsFor(path: Path, controls: Controls) {
  const key = path.at(-1);
  if (path[2] === "titles") return;
  switch (key) {
    case "default":
      return ["system", "light", "dark"];
    case "category":
      return ["primary", "secondary"];
    case "font":
      return ["display", "text"];
    case "transform":
      return ["none", "uppercase", "lowercase", "capitalize"];
    case "dir":
      return ["ltr", "rtl"];
    case "parser":
      return ["dir", "dot"];
    case "defaultLocale":
    case "fallbackLocale":
      return controls.config.i18n?.locales.map((locale) => locale.code);
    case "display":
      if (path[0] === "fonts")
        return ["auto", "block", "swap", "fallback", "optional"];
      break;
    case "style":
      if (path[0] === "fonts") return ["normal", "italic", "oblique"];
      break;
  }
  if (path.at(-2) === "styles") return ["normal", "italic", "oblique"];
  if (path.at(-2) === "formats") return ["woff2", "woff", "ttf", "otf", "eot"];
}

function colorReference(controls: Controls, reference: string) {
  return colorCss(resolveColor(controls.config.brand, reference).value);
}

export function TokenChoice({ controls, path, value }: Props<string>) {
  const options = [
    "black",
    "white",
    ...controls.config.brand.colors.palette.flatMap((family) =>
      shadeSteps.map((step) => `${family.id}-${step}`),
    ),
  ];
  return (
    <Choice
      label={pathLabel(path)}
      options={options}
      value={value}
      swatch={(token) => colorReference(controls, token)}
      onChange={(next) => controls.edit({ path, value: next })}
    />
  );
}

export function ShadeInput({ controls, path, value }: Props<BrandColorValue>) {
  const [draft, setDraft] = useState<string | null>(null);
  const hex = colorToHex(value);
  function change(e: ChangeEvent<HTMLInputElement>) {
    const text = e.currentTarget.value;
    if (!/^#?[a-f0-9]{6}$/i.test(text)) return setDraft(text);
    setDraft(null);
    controls.edit(
      { path, value: { space: "hex", value: "#" + text.replace("#", "") } },
      e.currentTarget,
    );
  }
  return (
    <div className="shade-input">
      <input
        type="color"
        aria-label={`Edit ${pathLabel(path)}`}
        value={hex}
        onChange={change}
      />
      <Input
        aria-label={`Hex value for ${pathLabel(path)}`}
        spellCheck={false}
        value={draft ?? hex}
        onChange={change}
        onFocus={(e) => e.target.select()}
        onBlur={() => setDraft(null)}
      />
    </div>
  );
}

export function FieldControl({
  controls,
  path,
  value,
  label,
}: Props<Value> & { label?: string }) {
  const [draft, setDraft] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [savedText, remember] = useState("");
  const key = path.at(-1)!;
  const name = pathLabel(path);
  const options = optionsFor(path, controls);
  const numeric = typeof value === "number";
  const long = [
    "description",
    "usage",
    "role",
    "note",
    "sample",
    "display",
    "text",
    "mono",
  ].includes(String(key));
  const reference =
    (path[1] === "theme" && path.length === 4) ||
    (path[2] === "swatches" && (key === "color" || key === "on")) ||
    (path[2] === "colorways" && (key === "fg" || key === "bg"));
  const identity =
    (key === "id" && path[0] === "brand") ||
    (key === "code" && path[0] === "i18n") ||
    (path[0] === "fonts" && (key === "provider" || key === "cssVariable")) ||
    (key === "weight" && path.at(-3) === "weights");
  const optionalText =
    path[0] === "seo" &&
    path.length === 3 &&
    ["eyebrow", "description", "logo", "site"].includes(String(key));
  function change(e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const text = e.currentTarget.value;
    const message =
      numeric && !text
        ? "Enter a number."
        : controls.edit(
            { path, value: numeric ? Number(text) : text },
            e.currentTarget,
          );
    setDraft(message ? text : null);
    setError(message ?? "");
  }
  const props = {
    "aria-label": name,
    "aria-invalid": Boolean(error),
    value: draft ?? String(value),
    onChange: change,
    onBlur: () => {
      setDraft(null);
      setError("");
    },
    dir: "auto",
  };
  function control() {
    if (identity) return <code>{String(value)}</code>;
    if (key === "fallbackLocale" && options)
      return (
        <Choice
          label={name}
          options={["Disabled", ...options]}
          value={String(value ?? "Disabled")}
          onChange={(next) =>
            controls.edit({ path, value: next === "Disabled" ? null : next })
          }
        />
      );
    if (value === null) return <code>null</code>;
    if (typeof value === "object")
      return <ShadeInput controls={controls} path={path} value={value} />;
    if (reference)
      return (
        <TokenChoice controls={controls} path={path} value={String(value)} />
      );
    if (optionalText)
      return (
        <div className="row optional-text">
          {value !== false && <Input {...props} />}
          <Switch
            aria-label={`Show ${name}`}
            checked={value !== false}
            onCheckedChange={(checked) => {
              if (!checked && typeof value === "string") remember(value);
              controls.edit({ path, value: checked ? savedText : false });
            }}
          />
        </div>
      );
    if (typeof value === "boolean")
      return (
        <Switch
          aria-label={name}
          checked={value}
          onCheckedChange={(checked) => controls.edit({ path, value: checked })}
        />
      );
    if (options)
      return (
        <Choice
          label={name}
          options={options}
          value={String(value)}
          onChange={(next) => controls.edit({ path, value: next })}
        />
      );
    if (long) return <Textarea {...props} rows={3} />;
    return (
      <Input
        {...props}
        type={numeric ? "number" : "text"}
        step={numeric ? "any" : undefined}
      />
    );
  }
  return (
    <div className={long || label ? "field stacked" : "field"} title={name}>
      <span>
        {label ?? title(key, path.at(-2))}
        {path[1] === "meta" && hasChanges(controls.changes, path) && (
          <i className="modified" aria-label="Modified" />
        )}
      </span>
      {control()}
      {error && <small role="alert">{error}</small>}
    </div>
  );
}
