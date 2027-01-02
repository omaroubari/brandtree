import { z } from "astro/zod";
import { defineConfig } from "blume";
import { posthog, script } from "blume/analytics";
import { cloudflare } from "blume/deploy";
import { filesystem } from "blume/sources";
import { isIllustration, thumbnails } from "./components/site/thumbnails";

const dmSans = {
  name: "DM Sans",
  variants: [{ src: "assets/fonts/DMSans-Variable.woff2" }],
};

const key = process.env.BRANDTREE_POSTHOG_KEY;
const host = process.env.BRANDTREE_POSTHOG_HOST;

export default defineConfig({
  title: "Brandtree Docs",
  lastModified: "frontmatter",
  deployment: cloudflare({ site: "https://brandtree.dev" }),
  logo: { image: "/logo.svg", text: "" },
  description: "Build and maintain brand guidelines with Brandtree.",
  analytics:
    key && host
      ? [
          posthog({
            key,
            host,
            autocapture: false,
            capture_pageview: false,
            capture_pageleave: false,
            disable_session_recording: true,
            person_profiles: "never",
          }),
          script({ src: "/measurement.js", attributes: { type: "module" } }),
        ]
      : [],
  theme: {
    accent: "#2563eb",
    fonts: {
      body: dmSans,
      display: dmSans,
      mono: {
        name: "DM Mono",
        variants: [
          { src: "assets/fonts/DMMono-Regular.woff2", weight: 400 },
          { src: "assets/fonts/DMMono-Medium.woff2", weight: 500 },
        ],
      },
    },
  },
  redirects: [
    ...[
      "/brand-identity",
      "/quickstart",
      "/components/logo",
      "/logos",
      "/brand-assets",
      "/themes",
      "/authoring",
      "/brand-configuration",
      "/media",
      "/configuration",
      "/assets",
      "/localization",
      "/components/glyphs",
      "/publishing",
    ].map((from) => ({ from, to: `/docs${from}`, status: 301 as const })),
    {
      from: "/docs/components/logo-scaling",
      to: "/docs/components/logo-size-reference",
      status: 301,
    },
  ],
  navigation: {
    actions: [
      { label: "Blog", href: "/blog" },
      { label: "Done for you", href: "/handoff" },
    ],
    sidebar: [
      {
        label: "Getting started",
        items: ["/docs", "/docs/quickstart", "/docs/project-structure"],
      },
      {
        label: "Brand configuration",
        items: [
          "/docs/brand-configuration",
          "/docs/brand-identity",
          "/docs/colors",
          "/docs/themes",
          "/docs/typography",
          "/docs/fonts",
          "/docs/logos",
          "/docs/brand-assets",
          "/docs/contact",
        ],
      },
      {
        label: "Content creation",
        items: [
          "/docs/authoring",
          {
            label: "Components",
            root: "/docs/components",
            display: "group",
            collapsed: true,
            items: [
              "/docs/components",
              {
                label: "Layout and prose",
                display: "group",
                collapsed: true,
                items: [
                  "/docs/components/block",
                  "/docs/components/grid",
                  "/docs/components/panel",
                  "/docs/components/figure",
                  "/docs/components/callout",
                  "/docs/components/spec-list",
                  "/docs/components/statement",
                ],
              },
              {
                label: "Logos",
                display: "group",
                collapsed: true,
                items: [
                  "/docs/components/logo",
                  "/docs/components/logo-clearspace",
                  "/docs/components/logo-colorways",
                  "/docs/components/logo-size-reference",
                  "/docs/components/logo-proportion-tester",
                  "/docs/components/construction-grid",
                  "/docs/components/logo-misuse",
                ],
              },
              {
                label: "Colors",
                display: "group",
                collapsed: true,
                items: [
                  "/docs/components/color-palette",
                  "/docs/components/color-swatch",
                  "/docs/components/color-scale",
                  "/docs/components/contrast-matrix",
                ],
              },
              {
                label: "Typography",
                display: "group",
                collapsed: true,
                items: [
                  "/docs/components/type-specimen",
                  "/docs/components/type-scale",
                  "/docs/components/font-weights",
                  "/docs/components/glyphs",
                ],
              },
              {
                label: "Voice and audience",
                display: "group",
                collapsed: true,
                items: [
                  "/docs/components/tone-sliders",
                  "/docs/components/value-grid",
                  "/docs/components/persona-card",
                ],
              },
              {
                label: "Collections",
                display: "group",
                collapsed: true,
                items: [
                  "/docs/components/icon-grid",
                  "/docs/components/photo",
                  "/docs/components/photo-grid",
                  "/docs/components/downloads",
                  "/docs/components/layout-grid",
                ],
              },
            ],
          },
          "/docs/assets",
          "/docs/media",
          "/docs/customization",
          "/docs/styling",
        ],
      },
      {
        label: "Site management",
        items: [
          "/docs/navigation",
          "/docs/localization",
          "/docs/social-cards",
          "/docs/validation",
          "/docs/publishing",
        ],
      },
      {
        label: "Reference",
        items: [
          "/docs/configuration",
          "/docs/frontmatter",
          "/docs/folder-metadata",
          "/docs/cli",
          "/docs/troubleshooting",
        ],
      },
    ],
  },
  examples: {
    source: "examples",
    css: "examples.css",
  },
  content: {
    types: {
      blog: {
        frontmatter: {
          thumbnail: z
            .string()
            .refine(
              (value) => isIllustration(value) || /^\/[^/\\]/.test(value),
              `Use a public image path such as /blog/images/example.webp or one of: ${Object.keys(thumbnails).join(", ")}.`,
            )
            .optional(),
        },
      },
    },
    sources: [
      filesystem({
        root: ".",
        include: ["docs/**/*.{md,mdx}", "blog/**/*.{md,mdx}"],
      }),
    ],
  },
});
