import { useRef, useState } from "react";
import {
  AddressBookIcon,
  ArrowsInLineVerticalIcon,
  ArrowsOutLineVerticalIcon,
  CircleHalfIcon,
  FilesIcon,
  FileCodeIcon,
  GlobeIcon,
  TranslateIcon,
  TextAaIcon,
  PaletteIcon,
  PenNibIcon,
  ArrowCounterClockwiseIcon,
  MagnifyingGlassIcon,
  SlidersHorizontalIcon,
  TextTIcon,
  XIcon,
  type Icon,
} from "@phosphor-icons/react";
import { Button } from "brandtree/components/ui/button.tsx";
import { Input } from "brandtree/components/ui/input.tsx";
import type { Controls, Mode } from "./Editor";
import {
  atPath,
  matchingPaths,
  hasChanges,
  pathLabel,
  sectionPaths,
  type Config,
  type Value,
} from "./config";
import { FieldControl, FieldGroup } from "./Fields";
import { Colors, Theme } from "./Colors";
import PanelSection from "./PanelSection";

const sections = {
  colors: ["Colors", PaletteIcon],
  theme: ["Theme", CircleHalfIcon],
  typography: ["Typography", TextTIcon],
  logo: ["Logo", PenNibIcon],
  contact: ["Contact", AddressBookIcon],
  downloads: ["Downloads", FilesIcon],
  localeOverrides: ["Locale overrides", TranslateIcon],

  fonts: ["Fonts", TextAaIcon],
  basePath: ["Base path", GlobeIcon],
  navigation: ["Navigation", SlidersHorizontalIcon],
  i18n: ["Languages", TranslateIcon],
  seo: ["SEO", MagnifyingGlassIcon],
} satisfies Record<
  Exclude<keyof Config["brand"], "meta"> | Exclude<keyof Config, "brand">,
  [string, Icon]
>;

function SearchResults({
  query,
  controls,
}: {
  query: string;
  controls: Controls;
}) {
  // Freeze the set of matches for this query, but display the live values.
  // Otherwise editing a matching string would unmount its input mid-keystroke.
  const [matches] = useState(() => matchingPaths(controls.config, query));
  const [limit, show] = useState(30);
  return (
    <div className="results">
      <p role="status">
        {matches.length === 0
          ? "No settings found"
          : `${matches.length} ${matches.length === 1 ? "setting" : "settings"}`}
      </p>
      {matches.slice(0, limit).map((path) => (
        <FieldControl
          key={pathLabel(path)}
          path={path}
          value={atPath(controls.config, path) as Value}
          label={pathLabel(path)}
          controls={controls}
        />
      ))}
      {matches.length > limit && (
        <Button variant="outline" onClick={() => show(limit + 30)}>
          More results
        </Button>
      )}
    </div>
  );
}

export default function ControlPanel({
  controls,
  filename,
  mode,
  reset,
}: {
  controls: Controls;
  filename: string;
  mode: Mode;
  reset: () => void;
}) {
  const { config, changes } = controls;
  const [query, search] = useState("");
  const [open, setOpen] = useState(["brand.colors", "brand.theme"]);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const groups = sectionPaths(config).filter(
    (path) => pathLabel(path) !== "brand.meta",
  );
  const toggleLabel = open.length
    ? "Collapse all sections"
    : "Expand all sections";
  const filtering = Boolean(query.trim());
  function find(value: string) {
    search(value);
    list.current?.scrollTo(0, 0);
  }
  return (
    <aside className="chrome" aria-label="Config settings">
      <div className="panel-toolbar">
        <div className="row">
          <strong>
            <FileCodeIcon size={17} />
            {filename}
          </strong>
          <Button variant="ghost" disabled={!changes.length} onClick={reset}>
            <ArrowCounterClockwiseIcon />
            Reset{changes.length ? ` (${changes.length})` : ""}
          </Button>
        </div>
        <div className="row">
          <div className="search">
            <MagnifyingGlassIcon size={15} />
            <Input
              ref={input}
              aria-label="Search settings"
              placeholder="Search settings or values"
              value={query}
              onChange={(e) => find(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") find("");
              }}
            />
            {query && (
              <Button
                variant="ghost"
                aria-label="Clear search"
                onClick={() => {
                  find("");
                  input.current?.focus();
                }}>
                <XIcon />
              </Button>
            )}
          </div>
          <Button
            variant="ghost"
            title={toggleLabel}
            aria-label={toggleLabel}
            disabled={filtering}
            onClick={() => {
              setOpen(open.length ? [] : groups.map(pathLabel));
              list.current?.scrollTo(0, 0);
            }}>
            {open.length ? (
              <ArrowsInLineVerticalIcon />
            ) : (
              <ArrowsOutLineVerticalIcon />
            )}
          </Button>
        </div>
      </div>
      <div ref={list} className="panel-scroll no-scrollbar">
        {filtering ? (
          <SearchResults key={query} controls={controls} query={query.trim()} />
        ) : (
          <>
            <div
              className="panel-content"
              role="group"
              aria-label="Brand metadata">
              <FieldGroup
                controls={controls}
                path={["brand", "meta"]}
                value={config.brand.meta}
              />
            </div>
            {groups.map((path) => {
              const [title, icon] =
                sections[path.at(-1) as keyof typeof sections];
              const key = pathLabel(path);
              const value = atPath(config, path);
              return (
                <PanelSection
                  key={key}
                  title={title}
                  icon={icon}
                  description={key}
                  open={open.includes(key)}
                  modified={hasChanges(changes, path)}
                  onOpenChange={(expanded) =>
                    setOpen((current) =>
                      expanded
                        ? [...current, key]
                        : current.filter((item) => item !== key),
                    )
                  }
                  tooltip={
                    key === "brand.colors"
                      ? "A palette shade is shared by both modes. Swatches and theme roles point to these shades by name."
                      : key === "brand.theme"
                        ? "Edit the scheme selected in the preview. Default sets the starting mode for visitors. Contrast compares primary with primaryForeground."
                        : undefined
                  }>
                  {key === "brand.colors" ? (
                    <Colors controls={controls} mode={mode} />
                  ) : key === "brand.theme" ? (
                    <Theme controls={controls} mode={mode} />
                  ) : (
                    <FieldGroup controls={controls} path={path} value={value} />
                  )}
                </PanelSection>
              );
            })}
          </>
        )}
      </div>
    </aside>
  );
}
