import { useState } from "react";
import { ArrowRightIcon } from "@phosphor-icons/react/ArrowRight";
import { SignpostIcon } from "@phosphor-icons/react/Signpost";
import { TranslateIcon } from "@phosphor-icons/react/Translate";
import { Switch } from "brandtree/components/ui/switch.tsx";
import {
  ToggleGroup,
  ToggleGroupItem,
} from "brandtree/components/ui/toggle-group.tsx";
import {
  localeTargetPath,
  localizeRoute,
  resolveFallbackLocale,
} from "brandtree/core/i18n";
import { mountRoute, normalizeBasePath } from "brandtree/core/paths";
import { i18nConfigSchema } from "brandtree/core/schema";
import {
  atPath,
  configKeys,
  fields,
  hasChanges,
  pathLabel,
  type Config,
  type Path,
} from "./config";
import type { Controls } from "./Editor";
import { FieldControl, FieldGroup, title } from "./Fields";
import PanelSection from "./PanelSection";
import "./locales.css";

type Props = { controls: Controls };
type Languages = NonNullable<Config["i18n"]>["locales"];

function LocalePicker({
  locales,
  index,
  select,
}: {
  locales: Languages;
  index: number;
  select: (index: number) => void;
}) {
  const names = locales.map(({ code, label }) => (
    <>
      {label && <bdi lang={code}>{label}</bdi>}
      <code>{code}</code>
    </>
  ));
  if (names.length === 1)
    return <span className="locale-name">{names[0]}</span>;
  return (
    <ToggleGroup
      className="segments locale-picker"
      aria-label="Locale to edit"
      value={[String(index)]}
      onValueChange={([next]) => {
        if (next) select(Number(next));
      }}>
      {names.map((name, i) => (
        <ToggleGroupItem key={i} value={String(i)}>
          {name}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}

export function Locales({ controls }: Props) {
  const { i18n, basePath } = controls.config;
  const [index, select] = useState(0);
  if (!i18n) return null;
  const { locales, ...routing } = i18n;
  const { label, dir, style } = locales[index];
  const path = ["i18n", "locales", index];
  const keys = configKeys(routing);
  // Use schema defaults for the examples only. Export keeps the authored settings.
  const resolved = i18nConfigSchema.parse(i18n);
  const fallback = resolveFallbackLocale(resolved);
  const base = normalizeBasePath(basePath);
  return (
    <>
      <PanelSection
        title="Languages"
        icon={TranslateIcon}
        description={String(locales.length)}
        modified={hasChanges(controls.changes, ["i18n", "locales"])}
        defaultOpen>
        <LocalePicker locales={locales} index={index} select={select} />
        <FieldControl
          controls={controls}
          path={[...path, "label"]}
          label="Switcher label"
          stacked={false}
          value={label}
        />
        {dir !== undefined && (
          <FieldControl
            controls={controls}
            path={[...path, "dir"]}
            label="Text direction"
            stacked={false}
            value={dir}
          />
        )}
        {style !== undefined && (
          <FieldControl
            controls={controls}
            path={[...path, "style"]}
            label="Translation style"
            value={style}
          />
        )}
      </PanelSection>
      <PanelSection
        title="Routing"
        icon={SignpostIcon}
        modified={keys.some((key) =>
          hasChanges(controls.changes, ["i18n", key]),
        )}
        tooltip={`Choose dir for locale folders or dot for filename suffixes. ${fallback ? `Missing translations fall back to ${fallback}.` : "Translation fallback is disabled."}`}
        defaultOpen>
        {keys.length > 0 && (
          <FieldGroup controls={controls} path={["i18n"]} value={routing} />
        )}
        <div className="locale-routes">
          <small>Example routes</small>
          {locales.map(({ code }, i) => (
            <div key={i}>
              <code>
                {localeTargetPath("guide.mdx", ".mdx", code, resolved)}
              </code>
              <ArrowRightIcon />
              <code>
                {mountRoute(base, localizeRoute("/guide", code, resolved))}
              </code>
            </div>
          ))}
        </div>
      </PanelSection>
    </>
  );
}

// An override may omit or reorder items. Read the source by ID or weight,
// while keeping the authored index in the path that edits the translation.
function comparison(config: Config, prefix: Path, path: Path) {
  const key = path.at(-1)!;
  const index = path.at(-2);
  if (typeof key === "number") {
    return {
      label: `Line ${key + 1}`,
      source: config.brand.contact.address?.[key],
    };
  }
  if (typeof index !== "number") {
    return {
      label: key === "altText" ? `${title(index!)} alt text` : title(key),
      source: atPath(config, ["brand", ...path]) as string | undefined,
    };
  }
  const identity = path.at(-3) === "weights" ? "weight" : "id";
  const id = atPath(config, [...prefix, ...path.slice(0, -1), identity]) as
    string | number;
  const items = atPath(config, ["brand", ...path.slice(0, -2)]) as Record<
    string,
    unknown
  >[];
  const source = items.find((item) => item[identity] === id)?.[key];
  return {
    label: (
      <>
        {title(key)} <code>{id}</code>
      </>
    ),
    source: typeof source === "string" ? source : undefined,
  };
}

const groupTitles: Record<string, string> = {
  typography: "Font stacks",
  families: "Font families",
  weights: "Font weights",
  scale: "Type scale",
  colorways: "Logo colorways",
  socials: "Social accounts",
};

export function LocaleOverrides({ controls }: Props) {
  const { brand, i18n } = controls.config;
  const [index, select] = useState(0);
  const [showSource, setShowSource] = useState(true);
  const overrides = brand.localeOverrides;
  const locales = i18n?.locales.filter(({ code }) => overrides?.[code]) ?? [];
  if (!overrides || !locales.length)
    return <small>No locale overrides configured</small>;
  const code = locales[index].code;
  const prefix = ["brand", "localeOverrides", code];
  const rows = fields(overrides[code]).filter(
    ({ path, value }) => typeof value === "string" && path.at(-1) !== "id",
  );
  const groups = new Map<string | number, typeof rows>();
  for (const row of rows) {
    const { path } = row;
    const key = typeof path[2] === "number" ? path[1] : path[0];
    const group = groups.get(key);
    if (group) group.push(row);
    else groups.set(key, [row]);
  }
  return (
    <>
      <div className="row locale-header">
        <LocalePicker locales={locales} index={index} select={select} />
        <label className="row">
          Show source
          <Switch checked={showSource} onCheckedChange={setShowSource} />
        </label>
      </div>
      {!rows.length && <small>No translated fields for {code}</small>}
      {[...groups].map(([group, entries], i) => (
        <PanelSection
          key={group}
          title={groupTitles[group] ?? title(group)}
          description={String(entries.length)}
          modified={entries.some(({ path }) =>
            hasChanges(controls.changes, [...prefix, ...path]),
          )}
          defaultOpen={i === 0}>
          {entries.map(({ path, value }) => {
            const { label, source } = comparison(controls.config, prefix, path);
            const fullPath = [...prefix, ...path];
            return (
              <FieldControl
                key={pathLabel(fullPath)}
                controls={controls}
                path={fullPath}
                value={value}
                label={
                  <span className="locale-copy">
                    <span>{label}</span>
                    {showSource && source && <small dir="auto">{source}</small>}
                  </span>
                }
              />
            );
          })}
        </PanelSection>
      ))}
    </>
  );
}
