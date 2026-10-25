import type { VideoConfig } from "./src/config";

/** Paths are relative to this file; identities remain in their Brandtree configs. */
export default {
  presentation: "product",
  syntaxThemes: { light: "github-light", dark: "github-dark" },
  brands: {
    product: {
      config: "../docs/brandtree.config.ts",
      locale: "en",
      displayFont: "--font-preview-sans",
      monoFont: "--font-preview-mono",
    },
    valence: {
      config: "../web/brandtree.config.ts",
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
  // Leave empty until the product destination is confirmed.
  destination: "",
} satisfies VideoConfig;
