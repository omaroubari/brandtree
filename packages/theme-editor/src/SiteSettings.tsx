import { GlobeIcon } from "@phosphor-icons/react/Globe";
import { ImageIcon } from "@phosphor-icons/react/Image";
import { SidebarSimpleIcon } from "@phosphor-icons/react/SidebarSimple";
import { colorCss, resolveColor } from "brandtree/brand";
import { localizeRoute } from "brandtree/core/i18n";
import { mountRoute, normalizeBasePath } from "brandtree/core/paths";
import { i18nConfigSchema } from "brandtree/core/schema";
import { OG_IMAGE_HEIGHT, OG_IMAGE_WIDTH } from "brandtree/og/dimensions";
import { resolveOgLayer } from "brandtree/og/options";
import type { Controls } from "./Editor";
import { configKeys, hasChanges } from "./config";
import { FieldControl, FieldGroup } from "./Fields";
import PanelSection from "./PanelSection";
import "./site-settings.css";

type Props = { controls: Controls };

function localImage({ artwork }: Controls, path?: string | false) {
  const src = path && artwork[path];
  if (typeof src === "string" && src.startsWith("data:image/")) return src;
}

function Meta({ controls }: Props) {
  const { meta, logo } = controls.config.brand;
  const { version, year, url, description, ...identity } = meta;
  const path = ["brand", "meta"];
  const favicon = localImage(controls, logo.favicon);
  return (
    <>
      <FieldGroup controls={controls} path={path} value={identity} />
      <div className="site-edition">
        <FieldGroup controls={controls} path={path} value={{ version, year }} />
      </div>
      <FieldControl
        controls={controls}
        path={[...path, "url"]}
        value={url}
        label="Site URL"
      />
      <FieldControl
        controls={controls}
        path={[...path, "description"]}
        value={description}
      />
      <small className="site-caption">Browser tab</small>
      <div className="site-example site-tab">
        {favicon ? <img src={favicon} alt="" /> : <GlobeIcon />}
        <bdi>
          {meta.name} — {meta.documentTitle}
        </bdi>
      </div>
    </>
  );
}

function Navigation({ controls }: Props) {
  const numbering = controls.config.navigation?.numbering;
  return (
    <>
      {numbering === undefined ? (
        <small>No navigation settings configured</small>
      ) : (
        <FieldControl
          controls={controls}
          path={["navigation", "numbering"]}
          value={numbering}
          label="Number top-level sections"
          stacked={false}
        />
      )}
      <small className="site-caption">
        <SidebarSimpleIcon /> Sidebar example
      </small>
      <ol className="site-example site-outline">
        {["Overview", "Logo", "Colors"].map((title, index) => (
          <li key={title}>
            {numbering && <code>0{index + 1}</code>}
            <div>
              {title}
              {title === "Logo" && <small>Clear space</small>}
            </div>
          </li>
        ))}
      </ol>
    </>
  );
}

function BasePath({ controls }: Props) {
  const { basePath, i18n } = controls.config;
  const base = normalizeBasePath(basePath);
  const locales = i18n && i18nConfigSchema.parse(i18n);
  function route(path: string) {
    return mountRoute(
      base,
      locales ? localizeRoute(path, locales.defaultLocale, locales) : path,
    );
  }
  return (
    <>
      <FieldControl
        controls={controls}
        path={["basePath"]}
        value={basePath ?? ""}
        label="Base path"
      />
      <small>Leave blank to serve the site from the root.</small>
      <small className="site-caption">
        <GlobeIcon /> Example routes
      </small>
      <dl className="site-example">
        {[
          ["Cover", "/"],
          ["Guide", "/guide"],
        ].map(([label, path]) => (
          <div key={path} className="row">
            <dt>{label}</dt>
            <dd>
              <code>{route(path)}</code>
            </dd>
          </div>
        ))}
      </dl>
    </>
  );
}

function siteHost(url: string) {
  try {
    return new URL(url).host;
  } catch {
    // The address may be incomplete while editing.
    return undefined;
  }
}

function SocialCard({ controls }: Props) {
  const { brand, seo } = controls.config;
  const { meta, theme } = brand;
  const og = seo?.og;
  const logo = og?.logo ?? brand.logo.logotype.onDark;
  const artwork = localImage(controls, logo);
  const eyebrow = resolveOgLayer(og?.eyebrow, meta.documentTitle);
  const description = resolveOgLayer(og?.description, meta.description);
  const site = resolveOgLayer(og?.site, siteHost(meta.url));
  // Generated cards use the light scheme even when the editor is in dark mode.
  const color = (token: string) => colorCss(resolveColor(brand, token).value);
  const palette = og?.palette;
  const muted = palette?.muted ?? color(theme.light.mutedForeground);
  return (
    <>
      <small className="site-caption">
        <ImageIcon /> Open Graph example
        <span>
          {OG_IMAGE_WIDTH} × {OG_IMAGE_HEIGHT}
        </span>
      </small>
      <div
        className="site-example site-card"
        style={{
          backgroundColor: palette?.background ?? color(theme.light.background),
          color: palette?.foreground ?? color(theme.light.foreground),
          aspectRatio: OG_IMAGE_WIDTH / OG_IMAGE_HEIGHT,
        }}>
        {logo !== false &&
          (artwork ? (
            <img src={artwork} alt="" />
          ) : (
            <span
              style={{
                backgroundColor: palette?.accent ?? color(theme.light.accent),
                color: color("white"),
              }}>
              {Array.from(meta.documentTitle.trim())[0]?.toUpperCase()}
            </span>
          ))}
        <div>
          {eyebrow && <bdi>{eyebrow}</bdi>}
          <bdi className="site-headline">{meta.documentTitle}</bdi>
          {description && (
            <p dir="auto" style={{ color: muted }}>
              {description}
            </p>
          )}
        </div>
        {site && (
          <bdi
            style={{
              color: muted,
              borderColor: palette?.border ?? color(theme.light.border),
            }}>
            {site}
          </bdi>
        )}
      </div>
    </>
  );
}

function Seo({ controls }: Props) {
  const { enabled, palette, titles, ...layers } = controls.config.seo?.og ?? {};
  const path = ["seo", "og"];
  const labels = {
    logo: "Logo path",
    eyebrow: "Top label",
    description: "Description",
    site: "Footer text",
  };
  return (
    <>
      {enabled !== undefined && (
        <FieldControl
          controls={controls}
          path={[...path, "enabled"]}
          value={enabled}
          label="Generate Open Graph images"
          stacked={false}
        />
      )}
      {enabled === false ? (
        <small>Only pages with a custom image will show one when shared.</small>
      ) : (
        <SocialCard controls={controls} />
      )}
      {configKeys(layers).map((key) => (
        <FieldControl
          key={key}
          controls={controls}
          path={[...path, key]}
          value={layers[key]!}
          label={labels[key]}
          stacked={false}
        />
      ))}
      {palette && (
        <PanelSection
          title="Card colors"
          description={String(configKeys(palette).length)}
          modified={hasChanges(controls.changes, [...path, "palette"])}>
          <FieldGroup
            controls={controls}
            path={[...path, "palette"]}
            value={palette}
          />
        </PanelSection>
      )}
      {titles && (
        <PanelSection
          title="Page titles"
          description={String(configKeys(titles).length)}
          modified={hasChanges(controls.changes, [...path, "titles"])}>
          {configKeys(titles).map((route) => (
            <FieldControl
              key={route}
              controls={controls}
              path={[...path, "titles", route]}
              value={titles[route]}
              label={<code>{route}</code>}
            />
          ))}
        </PanelSection>
      )}
    </>
  );
}

export function SiteSettings({
  controls,
  tab,
}: Props & { tab: "meta" | "navigation" | "basePath" | "seo" }) {
  switch (tab) {
    case "meta":
      return <Meta controls={controls} />;
    case "navigation":
      return <Navigation controls={controls} />;
    case "basePath":
      return <BasePath controls={controls} />;
    case "seo":
      return <Seo controls={controls} />;
  }
}
