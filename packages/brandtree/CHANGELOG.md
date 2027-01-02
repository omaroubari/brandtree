# brandtree

## 0.8.0

### Minor Changes

- e7495ec: Set `--cover-background` and `--cover-foreground` on `:root` in `theme.css` to style covers and sidebar toggles together. Chapter frontmatter and folder colors take precedence over CSS defaults. Use the new `data-slot` hooks for layout and typography. The homepage uses the accent foreground and selects the brandmark for the accent background.

## 0.7.0

### Minor Changes

- 7f6dc66: Replace the ColorScale `only` prop with `families`. Rename `only={["neutral"]}` to `families={["neutral"]}`. You can mix palette IDs with custom families such as `{ name: "Ocean", shades: { 500: "#3b82f6" } }`. Omit the prop to keep showing the entire palette.

  Display ColorScale shades in a spaced, responsive grid. Show the exact CSS value in a tooltip on hover, keyboard focus or tap.

  Rename the LogoColorways tooltip hook from `logo-colorway-spec` to `logo-colorway-tooltip`. Update any CSS selectors targeting `[data-slot="logo-colorway-spec"]` to `[data-slot="logo-colorway-tooltip"]`.

## 0.6.4

### Patch Changes

- 12e26b3: Update the npm description and README to describe Brandtree as an open-source framework for self-hosted brand guidelines websites.

## 0.6.3

### Patch Changes

- bdb0a23: Update the npm description and homepage and show where to edit the first page after running `brandtree init`.

## 0.6.2

### Patch Changes

- 6eeaa88: Panel now clips artwork and draws its outline using the theme’s `--radius` by default.

## 0.6.1

### Patch Changes

- 0bac986: Frame only the image in Photo and PhotoGrid so captions sit directly on the page with standard Figure spacing.

## 0.6.0

### Minor Changes

- f5e4fd3: Mix custom artwork with preset effects in a responsive `LogoMisuse` grid. Provide either `src` or `effect` for each item. Set `minItemWidth` to control when examples wrap. Captions now omit numbers by default. Add `numbered` to show them and export the rules as an ordered Markdown list instead of bullets.

## 0.5.1

### Patch Changes

- 8bee7de: `IconGrid` now displays a responsive gallery with exact icon names and a shared footer. Set `footer={false}` to hide the metadata in HTML and Markdown. The first icon’s construction overlay is gone. Pass `unit` to show the drawing dimensions in the footer. The version badge now matches the centered font-weight badge in `TypeSpecimen`.

  If you maintain a complete `UIStrings` dictionary, add `icon` and `icons` under `content` for the gallery count. You can spread `EN_UI.content` before your translations to inherit the English defaults. Partial overrides need no changes.

## 0.5.0

### Minor Changes

- 31f0e47: Display type specimens with a responsive Figure caption, the requested font weight and an outline on hover. Add `guides` to show the cap height, x-height and baseline of a Latin sample.

  If you construct a complete `UIStrings` dictionary by hand, add `capHeight`, `xHeight` and `baseline` under `typography`. You can spread `EN_UI.typography` before your translations to inherit the English defaults. Existing MDX and partial UI overrides need no changes.

## 0.4.1

### Patch Changes

- c8aab51: Match the sidebar toggle to the chapter cover, including hover and keyboard focus, while keeping the mobile table of contents bar themed separately.

## 0.4.0

### Minor Changes

- afae934: Add Photo for responsive photographs with optional captions, cropping and color treatments. PhotoGrid shares the same styling and supports independent alt text, focal points and spans that fit the available width.

## 0.3.1

### Patch Changes

- 99ae3f6: Keep `ColorSwatch` values selectable without triggering a copy, preserve channel order in right-to-left layouts, and choose a contrasting foreground when no `on` color is set. Swatches now accept native article attributes and expose styling hooks for their individual parts.

## 0.3.0

### Minor Changes

- 53af857: Set `minItemWidth` on `Grid` to fit columns to the available container width, with `cols` as the maximum. Omit it to keep the existing `cols` and `colsSm` viewport breakpoints.

  Use `data-grid-span="3"` on a direct child to span up to three columns, or `data-grid-wide` to fill a row. Numbered spans shrink as fewer columns fit and fall back to one column in browsers without the required CSS support.

## 0.2.0

### Minor Changes

- a730062: Load an optional project-level `theme.css` on the generated cover and content pages so authors can customize shared styles without editing built-in components.
- c52f6fb: Ship version-matched guides and component references with inline examples and Markdown API tables for offline reading through `brandtree/docs/*`.
- c15f2a4: Breaking changes to logo guidelines and exhibit components require updates to existing sites.

  - Remove `brand.logo.clearspace` and its locale overrides. Define `units` on each `LogoClearspace` in MDX. For example, `<LogoClearspace units={{ X: 10 }} />` reserves 10% of the logo width on each side. To preserve an old height ratio, use `100 * ratio / aspect` for X, where aspect is the mark's width divided by its height. Supply `viewBox` when the logo is not a local public SVG. Move translated unit descriptions into each page's unit label. Update custom `logo.clearspaceInstruction` strings to use `{symbol}` and `{unit}` and move guidance about the mark into the page.
  - On `Logo`, replace `mark` with `src`. Choose `on="light"` (the default) or `on="dark"`. For automatic switching, render both variants and toggle them in theme CSS. Move relative widths to CSS and set an explicit width to retain the old 12rem default. Use a CSS mask for custom tints.
  - Put an image or placeholder inside `Figure` as children. Move `src` and `alt` to the image, `fit` to CSS object-fit, and `ratio` and background styling to a nested `Panel`.
  - Replace `Panel` props `bg`, `fg`, and `flush` with CSS background, color, and padding. Render labels as children and move captions to a wrapping `Figure`.
  - Update custom exhibit selectors to use the documented `data-slot` hooks in the styling guide.

- 5d6f394: Set section cover colors with palette references in folder metadata and page frontmatter. Pages inherit each color independently, and low contrast triggers a warning without changing explicit colors.
- 976b57b: Use sidebar theme colors for navigation links and keyboard focus. Inactive links show the sidebar accent at 50% opacity on hover. Pressed links and the current page use the full accent. Icons, numbers and badges inherit the link color.

  Style the sidebar and navigation tree through stable part and state attributes. NavTree forwards native list attributes and accepts CSS overrides in the components layer.

  The theme toggle uses sidebar colors, forwards native fieldset props and exposes its radio inputs and icons for styling.

### Patch Changes

- 110705a: Keep build and check writes separate from dev to prevent React hydration failures. Check reuses current dev files and types read-only. Use `check --isolated` to force independent generation. Preview uses the build runtime. Run build once after upgrading before using preview.

  Dev and check now include drafts automatically. Remove `--preview` from those commands. Build omits draft routes and preview serves the existing build.

- e12d21e: Restore decimal numbers and bullets in Markdown and MDX prose lists, including nested lists in right-to-left layouts.

## 0.1.0

### Minor Changes

- f59852c: Add Markdown page exports with semantic renderers for built-in brand components, preserving localized content, nested routes, and configured brand data.
