# Brandtree config editor

Run `pnpm editor` from the workspace root to open the local editor for the web example.
For another trusted Brandtree project, use `BRANDTREE_PROJECT=/absolute/path/to/project pnpm editor`.
Restart after editing the source config outside the editor.

Keep the server and build output private. Loading a project executes its config
locally. The editor page includes the config source, local artwork and font files.

## Find and edit a setting

**Brand** opens first. **Meta** comes second and edits `brand.meta` directly.
The other tabs follow the project's file order. **Nav** edits `navigation`
and **Path** appears when the project defines `basePath`.
Switch tabs with the arrow keys. Each tab keeps its open groups and scroll position.

Search across all tabs by path, value, or token name. Edit matches directly,
then clear the search or press Escape in the search box to return to your tab.

- **Colors → Palette** lets you rename a family without changing its token IDs.
  Select a shade to edit it with the picker or six hex digits. Expand **Used by**
  to check linked roles, swatches and logo colorways. Editing an OKLCH shade
  converts it to opaque hex. The reset arrow restores that shade's original value.
- **Colors → Swatches** lets you change the linked token on each row. Expand a
  swatch to preview foreground contrast and edit its details. **Edit shade** takes you
  to the shared palette value. Built-in black and white are fixed.
- **Theme** groups related roles and shows contrast for foreground and background
  pairs. Light and Dark select the scheme to edit. Default theme sets what
  visitors see first. Search by a label such as `Primary foreground` or its config key,
  `primaryForeground`.
- **Typography** previews the scale, font families and weights. Use **Fonts**
  to see which stacks refer to each variable and edit its source and fallbacks.
- **Logo** shows artwork on both backgrounds. Select a colorway preview to
  edit its foreground, background and optional label. Digital and print
  minimum sizes stay visible below the previews.
  **Contact** and **Downloads** show account handles and file details.
- **Locale overrides** lets you compare translations with the current base copy.
  Use **i18n** to preview how locale settings affect filenames and routes.
- **Meta**, **Nav**, **Path** and **SEO** show examples of the browser title,
  sidebar numbering, mounted URLs and social card. These examples don't render
  individual project pages.

The editor previews original local files inside the project. Remote fonts use
fallbacks. To load a new file, update the source config and restart the editor.
Add or remove entries in the source file. Stable identifiers, locale codes,
weight keys, font providers and CSS variable names stay read-only.

When adding settings, keep at most one level of collapsibles inside a section.
Use a labeled field group or a selection control for deeper config values.

## Review and export

A dot marks each changed tab. Original shows the starting preview. Export
includes edits across all tabs. Reset can be undone. Reloading discards edits.

Download the edited config and review the diff before replacing the original.
If a computed section prevents a complete download, use the section menu to copy
each changed value into its definition. The editor never writes to the project.

Add exhibits in [Exhibits.tsx](src/Exhibits.tsx). Use semantic CSS variables like
`var(--primary)` so changes from the framework's stylesheet reach custom components too.

Run `pnpm --filter @brandtree/theme-editor test` from the workspace root to
check config mapping, export and panel layout. The layout test uses installed
Chrome and a temporary production build. The workspace's `pnpm test` also runs
these checks.
