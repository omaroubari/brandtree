import { fileURLToPath } from "node:url";
import { createElement, type ComponentProps, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import { SiteSettings } from "../src/SiteSettings";
import { fields, pathLabel, type Config } from "../src/config";
import { loadEditor } from "../src/source";

// Include fields inside collapsed palette and page title groups.
vi.mock("../src/PanelSection", () => ({
  default: ({ children }: { children: ReactNode }) => children,
}));

const project = fileURLToPath(new URL("../../../apps/web/", import.meta.url));
const { initial } = await loadEditor(project);

function render(
  tab: ComponentProps<typeof SiteSettings>["tab"],
  config: Config,
) {
  return renderToStaticMarkup(
    createElement(SiteSettings, {
      tab,
      controls: { config, initial, changes: [], edit: vi.fn(), artwork: {} },
    }),
  );
}

it("exposes every authored metadata field and keeps the browser title in sync", () => {
  const meta = { ...initial.brand.meta, name: "Example" };
  const html = render("meta", {
    ...initial,
    brand: { ...initial.brand, meta },
  });
  for (const { path } of fields(meta, ["brand", "meta"])) {
    expect(html).toContain(`aria-label="${pathLabel(path)}"`);
  }
  expect(html).toContain(`Example — ${meta.documentTitle}`);
});

it("numbers the top-level sidebar examples only when enabled", () => {
  const sidebar = (numbering: boolean) =>
    render("navigation", { ...initial, navigation: { numbering } });
  expect(sidebar(true).match(/<code>\d+<\/code>/g)).toEqual([
    "<code>01</code>",
    "<code>02</code>",
    "<code>03</code>",
  ]);
  expect(sidebar(false)).not.toContain("<code>");
});

it("uses the normalized base and default locale in route examples", () => {
  const html = render("basePath", {
    ...initial,
    basePath: " docs///brand/ ",
    i18n: {
      locales: [{ code: "en", label: "English" }],
      hideDefaultLocalePrefix: false,
    },
  });
  expect(html).toContain("/docs/brand/en/guide");
  expect(html).toContain('value=" docs///brand/ "');
});

it("keeps Open Graph overrides editable while typing URLs without loading a remote logo", () => {
  const meta = { ...initial.brand.meta, url: "https://" };
  const og = {
    eyebrow: false,
    logo: "https://example.com/image.svg",
    palette: { background: "aliceblue" },
    titles: { "/myPage": "My page" },
  } as const;
  const html = render("seo", {
    ...initial,
    brand: { ...initial.brand, meta },
    seo: { og },
  });
  for (const { path, value } of fields(og, ["seo", "og"])) {
    expect(html).toContain(
      `aria-label="${value === false ? "Show " : ""}${pathLabel(path)}"`,
    );
  }
  expect(html).toContain("background-color:aliceblue");
  expect(html).not.toContain("<img");
  expect(html).not.toContain("seo.og.enabled");
});
