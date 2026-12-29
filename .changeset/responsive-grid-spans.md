---
"brandtree": minor
---

Set `minItemWidth` on `Grid` to fit columns to the available container width, with `cols` as the maximum. Omit it to keep the existing `cols` and `colsSm` viewport breakpoints.

Use `data-grid-span="3"` on a direct child to span up to three columns, or `data-grid-wide` to fill a row. Numbered spans shrink as fewer columns fit and fall back to one column in browsers without the required CSS support.
