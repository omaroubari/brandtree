---
"brandtree": minor
---

Replace the ColorScale `only` prop with `families`. Rename `only={["neutral"]}` to `families={["neutral"]}`. You can mix palette IDs with custom families such as `{ name: "Ocean", shades: { 500: "#3b82f6" } }`. Omit the prop to keep showing the entire palette.

Display ColorScale shades in a spaced, responsive grid. Show the exact CSS value in a tooltip on hover, keyboard focus or tap.

Rename the LogoColorways tooltip hook from `logo-colorway-spec` to `logo-colorway-tooltip`. Update any CSS selectors targeting `[data-slot="logo-colorway-spec"]` to `[data-slot="logo-colorway-tooltip"]`.
