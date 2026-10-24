export type VideoCode = {
  language: string;
  lines: { content: string; offset: number; light: string; dark: string }[][];
};

import type { ExampleScene } from "../config";

export type VideoFont = {
  family: string;
  weight: string;
  style: string;
  path: string;
};
export type VideoTheme = {
  foreground: string;
  background: string;
  card: string;
  mutedForeground: string;
  muted: string;
  primary: string;
  primaryForeground: string;
  border: string;
};
/** Browser-safe contract produced by scripts/prepare.mjs. Independent of any client. */
export type VideoBrand = {
  name: string;
  url: string;
  version: string;
  fonts: VideoFont[];
  typography: { sans: string; mono: string; displayName: string };
  logo: { light: string; dark: string; mark: string };
  light: VideoTheme;
  dark: VideoTheme;
  swatches: { name: string; color: string; on: string; category?: string }[];
  guidelines?: {
    title: string;
    description: string;
    navigation: { number: string; title: string }[];
    sections: { title: string; text: string }[];
  };
  assets: {
    voice: string;
    images: { path: string; alt: string }[];
  };
  agentExcerpt: string;
  snippets: { agent: VideoCode; config: VideoCode };
  source: string;
};
export type VideoProject = {
  brands: Record<string, VideoBrand>;
  presentation: string;
  examples: Record<ExampleScene, string>;
  destination: string;
};
