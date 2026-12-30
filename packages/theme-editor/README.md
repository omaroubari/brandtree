# Brandtree config editor

Run `pnpm editor` from the workspace root to open the local editor for the web example.
For another trusted Brandtree project, use `BRANDTREE_PROJECT=/absolute/path/to/project pnpm editor`.
Restart after editing the source config outside the editor.

Keep the server and build output private. Loading a project executes its config locally,
and the editor includes the config source in the page to generate downloads.

## Find and edit a setting

The fields in `brand.meta` appear directly below search and stay visible when
you collapse all sections. The remaining sections follow the order of the
project's config and show their paths, such as `brand.colors` or `navigation`.
Search by path, value, or token name to edit matches directly.

- **Colors** contains the shared palette and documentation swatches. Select a
  shade and use the color picker or enter six hex digits. Editing an OKLCH shade
  converts it to opaque hex. Search for a token to see which settings reference it.
- **Theme** lists roles in Brandtree's scheme order. Light and Dark select the
  scheme to preview and edit. Site default sets what visitors see first.
- **Other sections** expose existing values, including nested lists and locale
  overrides. Add or remove entries in the source file. Stable identifiers, locale
  codes, weight keys, font providers and CSS variable names stay read-only.

The example workspace previews the name, theme and CSS font stacks. It doesn't
load the project's font files, render its pages or apply site routing. Changes to
other settings are included in export.

## Review and export

A dot marks each changed section. Original shows the starting preview. Export
always uses the edits. Reset can be undone. Reloading the editor discards edits.

Download the edited config and review the diff before replacing the original.
If a computed section prevents a complete download, use the section menu to copy
each changed value into its definition. The editor never writes to the project.

Add exhibits in [Exhibits.tsx](src/Exhibits.tsx). Use semantic CSS variables like
`var(--primary)` so changes from the framework's stylesheet reach custom components too.

Run `pnpm exec vitest run packages/theme-editor/test` from the workspace root to
check config mapping and export.
