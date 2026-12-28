---
"brandtree": minor
---

Breaking changes to logo guidelines and exhibit components require updates to existing sites.

- Remove `brand.logo.clearspace` and its locale overrides. Define `units` on each `LogoClearspace` in MDX. For example, `<LogoClearspace units={{ X: 10 }} />` reserves 10% of the logo width on each side. To preserve an old height ratio, use `100 * ratio / aspect` for X, where aspect is the mark's width divided by its height. Supply `viewBox` when the logo is not a local public SVG. Move translated unit descriptions into each page's unit label. Update custom `logo.clearspaceInstruction` strings to use `{symbol}` and `{unit}` and move guidance about the mark into the page.
- On `Logo`, replace `mark` with `src`. Choose `on="light"` (the default) or `on="dark"`. For automatic switching, render both variants and toggle them in theme CSS. Move relative widths to CSS and set an explicit width to retain the old 12rem default. Use a CSS mask for custom tints.
- Put an image or placeholder inside `Figure` as children. Move `src` and `alt` to the image, `fit` to CSS object-fit, and `ratio` and background styling to a nested `Panel`.
- Replace `Panel` props `bg`, `fg`, and `flush` with CSS background, color, and padding. Render labels as children and move captions to a wrapping `Figure`.
- Update custom exhibit selectors to use the documented `data-slot` hooks in the styling guide.
