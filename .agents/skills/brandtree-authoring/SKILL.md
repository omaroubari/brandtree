---
name: brandtree-authoring
description: Use when converting a brand manual, PDF, or design file into a Brandtree site, authoring or reviewing guideline pages, or customizing a client’s Brandtree theme and exhibits.
---

# Authoring Brandtree guidelines

Help readers make a brand decision where they encounter it. A designer choosing
a logo should see which version to use, why it fits this background, and the
artwork itself.

## 1. Establish the scope

Identify the consumer by its `brandtree.config.ts`, content, and package scripts.
Check the installed Brandtree version and inspect a neighboring page.

Resolve every `brandtree/docs/…` link as a package export from the consumer
directory. Read the resolved MDX as text. For the [authoring guide](brandtree/docs/authoring.mdx),
run `node -p "require.resolve('brandtree/docs/authoring.mdx')"` and open the
returned file. For a docs route like `/components/logo`, resolve
`brandtree/docs/components/logo.mdx`. If an older release lacks the exports,
use its installed README, types, and component source to verify support.

For a new guide, map each section to a reader task, a source, and an exhibit.
For a focused edit, trace the affected pages and any shared tokens first.
For a review, report findings with page and source locations. Make changes
when requested.

When adapting a PDF, design file, or image-heavy guide, follow
[Source conversion](SOURCE-CONVERSION.md) before choosing page boundaries.
Account for every in-scope rule and identify missing assets or conflicting
specifications before writing.

## 2. Establish a single source for each fact

- Keep structured brand data in the typed config. Keep narrative, examples,
  ordering, and one-off layouts in the locale’s MDX. Read repeated values from
  the resolved page data, such as `props.brand`.
- Derive palette shades from approved swatches. Map interface colors through
  semantic roles in both themes. Trace a color change through other consumers
  of that role, including navigation, captions, focus states, and selections.
- Use palette references for artwork that must keep its colors across themes.
  For chapter dividers, check [page cover fields](brandtree/docs/frontmatter.mdx)
  and [folder defaults](brandtree/docs/folder-metadata.mdx). Leave
  theme-dependent fields inherited. Check controls that overlap the cover.
- Distinguish the website’s reading typography from the brand type specimens.
  Set hierarchy and spacing with existing tokens. Check the actual font family,
  weights, script coverage, and fallback before claiming a specimen is accurate.

Finish with every brand value traceable to an approved input or a documented
derivation. Keep illustrative data separate from official specifications.

## 3. Compose each page

Lead with the rule or decision. Put the example beside it. Keep peer topics at
the same heading level and check the generated table of contents. Let the
section opener supply the page title. Group related examples under one heading.

Choose the first approach that communicates the rule clearly.

1. Write ordinary prose, steps, and comparisons in Markdown.
2. Use the [built-in catalog](brandtree/docs/components/index.mdx).
   Check the relevant component’s props, slots, and rendered output.
3. Compose built-ins and semantic HTML directly in MDX. A unique arrangement
   is a good reason to keep the layout next to its copy.
4. For styling alone, use a component class and a scoped consumer stylesheet.
   Verify how the installed version loads CSS. Prefer documented hooks and
   record any dependency on internal markup.
5. For new rendering logic or interaction, create an author-owned component
   and explicitly import it into MDX. Follow the
   [custom component contract](brandtree/docs/customization.mdx).
   Pass the resolved values it needs and forward them to nested components.
   Declare any dependencies the consumer imports.

Keep client work out of built-in components, shared layouts, and the generated
`.brandtree/` directory. If a public extension point is missing, describe the
smallest reproducible gap and its impact separately. Keep framework work and
issue filing within the user’s requested scope.

### Asset actions

Brandtree’s direction is native actions with little or no author setup.
Use the built-in that presents the resource, such as a color swatch on Color
or a logo variant on Logo. Check which actions the installed version provides
and supply only the inputs it needs. Prefer compositions that preserve these
actions as the framework evolves.

If an action is unavailable, keep the exhibit useful and flag the gap. Avoid
building parallel copy controls, download registries, or a dedicated asset
library to anticipate planned features. Link a supplied manual or bundle when
it serves a separate reader task. Verify every advertised action against the
actual copied value or downloaded file, including variant and format.

## 4. Verify the result

For implementation work, run the project’s required checks. Run the target
consumer’s strict check and production build using its scripts or the
[CLI](brandtree/docs/validation.mdx). A workspace root build may target a
different site.

- Compare expected routes and locales with the output. Follow internal links,
  check the sidebar and pager, and inspect generated Markdown for missing
  content or duplicated labels.
- Review affected pages at narrow and wide widths in both themes, including
  system preference with JavaScript disabled. Check contrast, wrapping,
  list markers, heading spacing, and overflow. Keep wide exhibits scrollable
  inside their own bounds.
- For multilingual examples, set `lang` and `dir` on each language block.
  Check reading order after columns stack, mixed-script punctuation, and
  whether actual glyphs, diacritics, or long labels get clipped.
- Report what changed, what was verified, and any missing sources, substitutions,
  or unverified behavior that affects fidelity or publication.
