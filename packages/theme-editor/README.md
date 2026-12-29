# Brandtree theme editor

Run `pnpm editor` from the workspace root to open the local editor for the web example.
For another trusted Brandtree project, use `BRANDTREE_PROJECT=/absolute/path/to/project pnpm editor`.
Restart after editing the source config outside the editor.

Keep the server and build output private. Loading a project executes its config locally,
and the editor includes the config source in the page to generate downloads.

- Light and Dark select the scheme being edited. Site default controls what visitors see first.
- Pick a palette shade and use the color picker or enter six hex digits. Palette edits affect
  every role referencing that shade in both modes. Editing an OKLCH shade converts it to opaque hex.
- Change a role to point it at a different shade in the selected scheme. Original previews the
  starting config. Export always uses your edits. Reloading discards them.
- Download the edited config and review the diff before replacing the original. For computed
  configs where the editor cannot locate the fields, copy the theme and palette values separately.

Add exhibits in [Exhibits.tsx](src/Exhibits.tsx). Use semantic CSS variables like
`var(--primary)` so changes from the framework's stylesheet reach custom components too.
