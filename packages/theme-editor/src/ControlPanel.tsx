import { useRef, useState, type ComponentType } from "react";
import { Tabs } from "@base-ui/react/tabs";
import { AddressBookIcon } from "@phosphor-icons/react/AddressBook";
import { ArrowsInLineVerticalIcon } from "@phosphor-icons/react/ArrowsInLineVertical";
import { ArrowsOutLineVerticalIcon } from "@phosphor-icons/react/ArrowsOutLineVertical";
import { CircleHalfIcon } from "@phosphor-icons/react/CircleHalf";
import { FilesIcon } from "@phosphor-icons/react/Files";
import { FileCodeIcon } from "@phosphor-icons/react/FileCode";
import { TranslateIcon } from "@phosphor-icons/react/Translate";
import { PaletteIcon } from "@phosphor-icons/react/Palette";
import { PenNibIcon } from "@phosphor-icons/react/PenNib";
import { ArrowCounterClockwiseIcon } from "@phosphor-icons/react/ArrowCounterClockwise";
import { MagnifyingGlassIcon } from "@phosphor-icons/react/MagnifyingGlass";
import { TextTIcon } from "@phosphor-icons/react/TextT";
import { XIcon } from "@phosphor-icons/react/X";
import type { Icon } from "@phosphor-icons/react";
import { Button } from "brandtree/components/ui/button.tsx";
import { Input } from "brandtree/components/ui/input.tsx";
import type { Controls, Mode } from "./Editor";
import {
  atPath,
  matchingPaths,
  hasChanges,
  pathLabel,
  configKeys,
  configTabs,
  tabHasChanges,
  tabPath,
  type Config,
  type ConfigTab,
  type Value,
} from "./config";
import { FieldControl } from "./Fields";
import { Colors } from "./Colors";
import { Theme } from "./Theme";
import { themeSearchLabel } from "./theme-labels";
import { Typography, Fonts } from "./Typography";
import { Logo } from "./Logo";
import { Contact, Downloads } from "./Resources";
import { LocaleOverrides, Locales } from "./Locales";
import { SiteSettings } from "./SiteSettings";
import PanelSection from "./PanelSection";

const tabLabels = {
  brand: "Brand",
  meta: "Meta",
  fonts: "Fonts",
  navigation: "Nav",
  i18n: "i18n",
  seo: "SEO",
  basePath: "Path",
} satisfies Record<ConfigTab, string>;

type SectionBody = ComponentType<{ controls: Controls; mode: Mode }>;
type BrandSectionKey = Exclude<keyof Config["brand"], "meta">;

const sections = {
  colors: ["Colors", PaletteIcon, Colors],
  theme: ["Theme", CircleHalfIcon, Theme],
  typography: ["Typography", TextTIcon, Typography],
  logo: ["Logo", PenNibIcon, Logo],
  contact: ["Contact", AddressBookIcon, Contact],
  downloads: ["Downloads", FilesIcon, Downloads],
  localeOverrides: ["Locale overrides", TranslateIcon, LocaleOverrides],
} satisfies Record<BrandSectionKey, [string, Icon, SectionBody]>;

const tips: Partial<Record<BrandSectionKey, string>> = {
  colors:
    "Palette edits update every linked swatch, theme role and logo colorway. To change just one swatch, choose a different shade on its row.",
  theme:
    "Light and Dark select the mode to edit. Default theme sets what visitors see first. Each contrast score compares a background with its foreground.",
  typography:
    "Preview the type scale and its families. Manage the underlying files and CSS variables in Fonts.",
  logo: "Previews use local artwork loaded with the project. Aspect is the width divided by the height.",
  localeOverrides:
    "Compare translations with the current base values. Edit the default language and routing in i18n.",
};

function BrandSection({
  section,
  controls,
  mode,
  open,
  onOpenChange,
}: {
  section: BrandSectionKey;
  controls: Controls;
  mode: Mode;
  open: boolean;
  onOpenChange: (expanded: boolean) => void;
}) {
  const [title, icon, Body] = sections[section];
  const path = ["brand", section];
  return (
    <PanelSection
      title={title}
      icon={icon}
      description={pathLabel(path)}
      open={open}
      onOpenChange={onOpenChange}
      modified={hasChanges(controls.changes, path)}
      tooltip={tips[section]}>
      <Body controls={controls} mode={mode} />
    </PanelSection>
  );
}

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
          label={themeSearchLabel(path) ?? pathLabel(path)}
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
  const [active, setActive] = useState<ConfigTab>("brand");
  const tabs = configTabs(config);
  const [open, setOpen] = useState<BrandSectionKey[]>(["colors", "theme"]);
  const input = useRef<HTMLInputElement>(null);
  const brandPanel = useRef<HTMLDivElement>(null);
  const groups = configKeys(config.brand).filter((key) => key !== "meta");
  const toggleLabel = open.length
    ? "Collapse all sections"
    : "Expand all sections";
  const filtering = Boolean(query.trim());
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
              placeholder="Search all settings"
              value={query}
              onChange={(e) => search(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") search("");
              }}
            />
            {query && (
              <Button
                variant="ghost"
                aria-label="Clear search"
                onClick={() => {
                  search("");
                  input.current?.focus();
                }}>
                <XIcon />
              </Button>
            )}
          </div>
          {active === "brand" && (
            <Button
              variant="ghost"
              title={toggleLabel}
              aria-label={toggleLabel}
              disabled={filtering}
              onClick={() => {
                setOpen(open.length ? [] : groups);
                brandPanel.current?.scrollTo(0, 0);
              }}>
              {open.length ? (
                <ArrowsInLineVerticalIcon />
              ) : (
                <ArrowsOutLineVerticalIcon />
              )}
            </Button>
          )}
        </div>
      </div>
      {filtering && (
        <div className="panel-scroll no-scrollbar" key={query}>
          <SearchResults controls={controls} query={query.trim()} />
        </div>
      )}
      <Tabs.Root
        className="config-tabs"
        hidden={filtering}
        value={active}
        onValueChange={setActive}>
        <Tabs.List
          className="tab-strip"
          aria-label="Config sections"
          activateOnFocus>
          {tabs.map((tab) => {
            const modified = tabHasChanges(changes, tab);
            return (
              <Tabs.Tab
                key={tab}
                value={tab}
                title={pathLabel(tabPath(tab))}
                aria-description={modified ? "Modified" : undefined}
                render={<Button variant="ghost" size="sm" />}>
                {tabLabels[tab]}
                {modified && <i className="modified" aria-hidden="true" />}
              </Tabs.Tab>
            );
          })}
        </Tabs.List>
        {tabs.map((tab) => (
          <Tabs.Panel
            key={tab}
            value={tab}
            keepMounted
            ref={tab === "brand" ? brandPanel : undefined}
            className="panel-scroll no-scrollbar">
            {tab === "brand" ? (
              groups.map((key) => (
                <BrandSection
                  key={key}
                  section={key}
                  controls={controls}
                  mode={mode}
                  open={open.includes(key)}
                  onOpenChange={(expanded) =>
                    setOpen((current) =>
                      expanded
                        ? [...current, key]
                        : current.filter((item) => item !== key),
                    )
                  }
                />
              ))
            ) : (
              <div className="panel-content">
                {tab === "fonts" ? (
                  <Fonts controls={controls} />
                ) : tab === "i18n" ? (
                  <Locales controls={controls} />
                ) : (
                  <SiteSettings tab={tab} controls={controls} />
                )}
              </div>
            )}
          </Tabs.Panel>
        ))}
      </Tabs.Root>
    </aside>
  );
}
