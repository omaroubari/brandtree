import type { BundledTheme } from "shiki";

export const exampleScenes = [
  "handoff",
  "versions",
  "pdf",
  "structure",
  "sharing",
  "agents",
] as const;
export type ExampleScene = (typeof exampleScenes)[number];
export interface VideoConfig {
  syntaxThemes?: { light: BundledTheme; dark: BundledTheme };
  presentation: string;
  brands: Record<
    string,
    {
      config: string;
      locale: string;
      /** cssVariable of a local font in the source config. */
      displayFont: string;
      monoFont?: string;
      /** First Statement in the source MDX; prose stays in the content file. */
      voiceSource?: string;
      /** Plain-text metadata, section introductions, and sibling navigation for the demo. */
      guidelinesSource?: string;
      /** Authored MDX and a capture manifest from its generated web-app page. */
      authoringPage?: { source: string; capture: string };
      /** Unsplash source manifest, relative to this video config. */
      moodboardSource?: string;
    }
  >;
  examples: Record<ExampleScene, string>;
  destination: string;
}
