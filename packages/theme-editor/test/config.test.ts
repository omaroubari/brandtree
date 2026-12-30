import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { brandtreeConfigSchema } from "brandtree/core/schema";
import {
  changedFields,
  configTabs,
  editedSource,
  fields,
  matchingPaths,
  pathLabel,
  replaceField,
  sectionPaths,
  tabHasChanges,
  tabPath,
  type Field,
} from "../src/config";
import { configParts, loadEditor } from "../src/source";
import { colorUsage } from "../src/color-usage";

const project = (app: string) =>
  fileURLToPath(new URL(`../../../apps/${app}/`, import.meta.url));

describe("config editor", () => {
  it("puts Brand and Meta first, then the configured keys in file order", async () => {
    const {
      initial: { brand },
    } = await loadEditor(project("web"));
    expect(configTabs({ brand })).toEqual(["brand", "meta"]);
    expect(
      configTabs({
        fonts: [],
        brand,
        basePath: "",
        i18n: undefined,
        navigation: { numbering: false },
        seo: {},
      }),
    ).toEqual(["brand", "meta", "fonts", "basePath", "navigation", "seo"]);
  });

  it("marks metadata changes separately from Brand and locale overrides", () => {
    expect(tabPath("meta")).toEqual(["brand", "meta"]);
    const meta = [{ path: ["brand", "meta", "name"], value: "Updated" }];
    expect(tabHasChanges(meta, "meta")).toBe(true);
    expect(tabHasChanges(meta, "brand")).toBe(false);
    const translated = [
      {
        path: ["brand", "localeOverrides", "ar", "meta", "name"],
        value: "تحديث",
      },
    ];
    expect(tabHasChanges(translated, "brand")).toBe(true);
    expect(tabHasChanges(translated, "meta")).toBe(false);
  });

  it.each(["web", "docs", "sandbox"])(
    "maps every authored leaf in %s without exporting defaults",
    async (app) => {
      const { initial, parts } = await loadEditor(project(app));
      expect(editedSource(parts, [])).toBe(parts.source);
      expect(
        fields(initial).filter(
          ({ path }) => !parts.ranges[JSON.stringify(path)],
        ),
      ).toEqual([]);
      expect(sectionPaths(initial).map(pathLabel)).toEqual(
        Object.keys(initial).flatMap((key) =>
          key === "brand"
            ? Object.keys(initial.brand).map((section) => `brand.${section}`)
            : [key],
        ),
      );
    },
  );

  it("round-trips edits across arrays, schemes, translations and site settings", async () => {
    const { initial, parts } = await loadEditor(project("web"));
    const edits: Field[] = [
      { path: ["brand", "meta", "name"], value: 'A "quoted" name' },
      { path: ["brand", "theme", "dark", "primary"], value: "white" },
      {
        path: ["brand", "colors", "palette", 0, "shades", "50"],
        value: { space: "hex", value: "#123456" },
      },
      {
        path: ["brand", "localeOverrides", "ar", "meta", "tagline"],
        value: "الهوية",
      },
      { path: ["navigation", "numbering"], value: false },
      {
        path: ["fonts", 0, "options", "variants", 0, "weight"],
        value: "200 800",
      },
    ];
    const next = edits.reduce(replaceField, initial);
    expect(initial.brand.meta.name).not.toBe(next.brand.meta.name);
    expect(next.brand.theme.light).toBe(initial.brand.theme.light);
    expect(brandtreeConfigSchema.safeParse(next).success).toBe(true);
    const changes = changedFields(initial, next);
    expect(changes).toHaveLength(edits.length);
    const output = editedSource(parts, changes);
    expect(output).toContain(JSON.stringify(edits[0].value));
    expect(output).toContain("551.13 / 108.81");
    expect(output).toContain("var(--font-brand)");
    expect(output).toContain("الهوية");
    expect(output).toContain("numbering: false");
    expect(output).toContain("200 800");
    expect(output).toContain("#123456");
    expect(output).toContain('primary: "white"');
  });

  it("preserves hex shade comments and replaces entire OKLCH values", async () => {
    const { initial } = await loadEditor(project("web"));
    const family = initial.brand.colors.palette[0];
    family.shades[100] = { space: "oklch", l: 0.7, c: 0.2, h: 60 };
    const source =
      'export default {brand:{colors:{palette:[{shades:{50: {space: "hex", /* approved */ value: "#fafafa"}, 100: {space:"oklch", l:0.7,c:0.2,h:60}}}]}}}';
    const parts = configParts(source, initial);
    const value = { space: "hex" as const, value: "#123456" };
    const output = editedSource(
      parts,
      ["50", "100"].map((step) => ({
        path: ["brand", "colors", "palette", 0, "shades", step],
        value,
      })),
    );
    expect(output).toContain('/* approved */ value: "#123456"');
    expect(output).toContain(`100: ${JSON.stringify(value)}`);
    expect(output).not.toContain("oklch");
  });

  it("blocks incomplete downloads only when an edit cannot be located", async () => {
    const { initial } = await loadEditor(project("web"));
    const source =
      'export default defineConfig({ brand: { ...base, meta: { name: "Start" } }, navigation: { numbering: true, ...flags } } satisfies Config)';
    const parts = configParts(source, initial);
    const name = { path: ["brand", "meta", "name"], value: "Edited" };
    expect(editedSource(parts, [name])).toBe(source.replace("Start", "Edited"));
    expect(
      editedSource(parts, [
        name,
        { path: ["navigation", "numbering"], value: false },
      ]),
    ).toBeNull();
  });

  it("finds a palette stop and every role that references it", async () => {
    const { initial } = await loadEditor(project("web"));
    const token = initial.brand.theme.light.primary;
    const results = matchingPaths(initial, token).map(pathLabel);
    expect(matchingPaths(initial, "page foreground").map(pathLabel)).toContain(
      "brand.theme.light.foreground",
    );
    expect(results[0]).toMatch(/^brand\.colors\.palette\[\d+\]\.shades\./);
    expect(results).toContain("brand.theme.light.primary");
    expect(
      matchingPaths(initial, "primary foreground").map(pathLabel),
    ).toContain("brand.theme.dark.primaryForeground");
  });

  it("lists exact shade references, including swatch foregrounds and both logo colors", async () => {
    const { initial } = await loadEditor(project("web"));
    const { brand } = initial;
    const token = brand.theme.light.primary;
    brand.colors.swatches = [
      { id: "accent", name: "Accent", color: token },
      { id: "paper", name: "Paper", color: "white", on: token },
      { id: "ink", name: "Ink", color: "black", usage: token },
    ];
    brand.logo.colorways = [
      { id: "mark", fg: token, bg: "white" },
      { id: "reverse", label: "Reverse", fg: "white", bg: token },
    ];
    const usage = colorUsage(brand, token);
    expect(usage.Light).toContain("Primary background");
    expect(usage.Dark).toContain("Primary background");
    expect(usage.Swatches).toEqual(["Accent", "Paper (foreground)"]);
    expect(usage.Logo).toEqual(["mark (foreground)", "Reverse (background)"]);
    const next = replaceField(initial, {
      path: ["brand", "colors", "swatches", 0, "color"],
      value: "black",
    });
    expect(colorUsage(next.brand, token).Swatches).toEqual([
      "Paper (foreground)",
    ]);
    expect(colorUsage(next.brand, "unused-500")).toEqual({
      Light: [],
      Dark: [],
      Swatches: [],
      Logo: [],
    });
  });
});
