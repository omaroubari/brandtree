import type { VideoConfig } from "./src/config";

/** Paths are relative to this file; identities remain in their Brandtree configs. */
export default {
  presentation: "product",
  syntaxThemes: { light: "github-light", dark: "github-dark" },
  brands: {
    product: {
      config: "../docs/brandtree.config.ts",
      clearspace: { unit: "the height of the lowercase b", ratio: 0.5 },
      locale: "en",
      displayFont: "--font-preview-sans",
      monoFont: "--font-preview-mono",
    },
    valence: {
      config: "../web/brandtree.config.ts",
      // X spans y=29.06 to 89.06 in the usage page’s 108.81-unit viewBox.
      clearspace: {
        unit: "the height of the lowercase “e”",
        ratio: 60 / 108.81,
      },
      locale: "en",
      displayFont: "--font-brand",
      voiceSource: "../web/content/en/02-tone-and-voice.mdx",
      guidelinesSource: "../web/content/en/04-colour.mdx",
      authoringPage: {
        source: "../web/content/en/03-logo/01-logotype.mdx",
        usageSource: "../web/content/en/03-logo/03-usage-rules.mdx",
        route: "/en/logo/logotype",
        displayUrl: "https://brand.byvalence.com/logotype",
      },
      moodboardSource: "./public/moodboard/valence/sources.json",
    },
  },
  examples: {
    handoff: "valence",
    versions: "valence",
    pdf: "valence",
    structure: "valence",
    sharing: "valence",
    agents: "valence",
  },
  destination: "",
} satisfies VideoConfig;
