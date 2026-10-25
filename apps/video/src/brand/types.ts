import type { BrandScheme } from "brandtree";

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
export type VideoTheme = Record<keyof BrandScheme, string>;
export type VideoAuthoringSection = {
  title: string;
  group?: string;
  paragraphs: string[];
} & (
  | {
      kind: "logo";
      panel: { background: string; logo: string; ratio: string; width: string };
    }
  | { kind: "clearspace" }
  | {
      kind: "colorways";
      colorways: { label: string; background: string; logo: string }[];
    }
  | { kind: "specs"; items: { term: string; value: string }[] }
);
/** Browser-safe contract produced by scripts/prepare.mjs. Independent of any client. */
export type VideoBrand = {
  name: string;
  url: string;
  version: string;
  fonts: VideoFont[];
  typography: {
    sans: string;
    mono: string;
    displayName: string;
    weights: { name: string; weight: number; italic?: boolean }[];
  };
  logo: {
    light: string;
    dark: string;
    mark: string;
    aspect: number;
    clearspace: { ratio: number; unit: string };
    colorways: { id: string; fg: string; bg: string; label?: string }[];
  };
  light: VideoTheme;
  dark: VideoTheme;
  swatches: { name: string; color: string; on: string; category?: string }[];
  /** ContrastMatrix preview, in the same order as the first three swatches. */
  contrast: {
    ratio: number;
    grade: string;
    passes: boolean;
    same: boolean;
  }[][];
  guidelines?: {
    title: string;
    description: string;
    navigation: { number: string; title: string }[];
    sections: { title: string; text: string }[];
  };
  authoringPage?: {
    filename: string;
    source: string;
    snippet: VideoCode;
    url: string;
    title: string;
    description: string;
    heading: string;
    eyebrow?: string;
    documentTitle: string;
    year: string | number;
    sections: VideoAuthoringSection[];
  };
  assets: {
    voice: string;
    images: { path: string; alt: string }[];
  };
  componentMarkdown: {
    name: string;
    token: string;
    usage: string;
    value: string;
    text: string;
  };
  agentExcerpt: string;
  snippets: {
    agent: VideoCode;
    config: VideoCode;
    componentMarkdown: VideoCode;
  };
  source: string;
};
export type VideoProject = {
  brands: Record<string, VideoBrand>;
  presentation: string;
  examples: Record<ExampleScene, string>;
  destination: string;
};
