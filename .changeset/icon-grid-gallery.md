---
"brandtree": patch
---

`IconGrid` now displays a responsive gallery with exact icon names and a shared footer. Set `footer={false}` to hide the metadata in HTML and Markdown. The first icon’s construction overlay is gone. Pass `unit` to show the drawing dimensions in the footer. The version badge now matches the centered font-weight badge in `TypeSpecimen`.

If you maintain a complete `UIStrings` dictionary, add `icon` and `icons` under `content` for the gallery count. You can spread `EN_UI.content` before your translations to inherit the English defaults. Partial overrides need no changes.
