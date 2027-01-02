## What this is

A pnpm monorepo for a reusable Astro brand-guidelines framework and its dogfood
site. See apps/web/README.md for the per-client setup checklist.

The shape that matters: **structured brand data is typed and centralised, prose
is MDX.** Keep it that way.

- `apps/web/brandtree.config.ts` — the only file that holds client-specific
  structured brand data and site-wide settings. Typed against the schemas in
  `packages/brandtree/src/`.
- `packages/brandtree/src/brand/tokens.ts` — derives CSS custom properties,
  contrast ratios and tint ramps from the config.
- `apps/web/content/{locale}/NN-slug.mdx` — one file per section. The `NN-` prefix
  drives order and section number; the URL is the slug alone.
- `brandtree/components` — built-in components supplied to every MDX file by
  the generated runtime. Custom components are explicitly imported by MDX.
- `packages/brandtree` — reusable framework code. It must never import from
  `apps/web`.

### Rules

- **Never hardcode a brand value** in a component or in `global.css`. Colours go
  through `--ink` / `--surface` / `--accent` and friends; type goes through the
  `--type-*` properties. If something is not reachable from the config, add it
  to the config.
- Route and layout composition roots resolve the active `brand`, UI strings and
  navigation settings once. Brand, content, navigation and UI components
  receive the values they use through required props and forward them to
  nested components; they do not import `apps/web/brandtree.config.ts` or resolve
  locale-owned values themselves.
- Light and dark must both work **without JavaScript**. Any theme-dependent rule
  needs both a `:root[data-theme='dark']` selector and a
  `@media (prefers-color-scheme: dark)` fallback scoped to
  `:root:not([data-theme='light'])`.
- Wide components (tables, specimen rows, grids) must scroll inside their own
  container. The page body never scrolls horizontally.
- The measure (`--measure`) belongs to text elements, not to containers.

### Design principles

- **Use progressive disclosure.** Make the simplest invocation useful. Let
  authors add precision one option at a time. For example, a grid can infer
  the row count when the author supplies only the column count.
- **Infer what the source can tell you.** Derive proportions from the artwork's
  SVG `viewBox` when available. Honour explicit overrides and document the
  fallback when the source lacks the necessary information.
- **Use the subject's units.** Express grid insets in cells and align dimension
  lines with the edges they measure. Share coordinate systems and normalisation
  logic across related diagrams.
- **Use the available width.** Let exhibits fill their container by default.
  Leave width constraints to the surrounding layout or the author.
- **Keep the subject clear.** Place annotations outside the artwork where
  possible. Add borders, padding and labels only when they clarify the layout
  or convey information.
- **Use motion to reveal information.** Keep the static view useful on its own,
  respect reduced motion and check both entry and exit transitions.
- **Verify the rendered result.** Compare alternatives with real content when
  exploring a design. Check alignment at narrow and wide widths, in light and
  dark themes, and in both English and Arabic.

### Design defaults for brand exhibits

- Give specimens enough room to inspect and compare. Group related elements
  with spacing and alignment before adding borders or dividers. Use the shared
  `soft-outline` utility when an exhibit or colour chip blends into the page.
- Prefer medium weight for labels. Keep related labels and values in the same
  typeface. Use `--muted-foreground` for supporting metadata and legends where
  it remains readable.
- Write labels that make sense together, such as “Black text” and “On White”.
  Avoid repeating nearby headings. Keep accessible names and table captions
  available to screen readers when hiding redundant visible text.
- Use the bundled Phosphor icons for exhibit indicators. Keep them small and
  clear of the specimen. For corner markers, use logical insets so placement
  mirrors in RTL. Give status symbols a text equivalent.

### Built-in component styling

- Give each root and independently stylable part a stable, kebab-case
  `data-slot` such as `logo-clearspace` or `logo-clearspace-band`. Use native
  state attributes or separate `data-*` hooks for variants.
- Let existing primitives own their styling. For example, use the `Figure`
  caption slot to inherit caption typography and wrapping. Add only the styles
  specific to the composed component. When components share a root, emit one
  `data-slot` owned by the outer component. Keep the primitive's base styles
  working when its slot name changes.
- Extend Astro's `HTMLAttributes` for the root element. Consume component props
  and injected `brand` and `ui` objects, then forward native attributes,
  including caller classes, styles and Astro scoping attributes.
- Place built-in component defaults in `@layer components`. Keep scoped selectors
  low-specificity so consumer styles and utility classes can override defaults
  without `!important`. Use `:where(div)` for a single root or
  `:where([data-slot="…"])` for parts. Avoid duplicate styling classes.
  Reserve `global.css` for shared rules and utilities.
- Use `class` and `style` for presentation. Reserve custom props for behaviour,
  brand concepts and coordinated layout. Keep captions supplementary.
- Treat documented hooks as public API. When changing them, check callers,
  update `apps/docs/docs/styling.mdx` and verify rendered hooks and overrides
  in composed layouts.

## Testing principles

- **Test only critical risks.** Before adding or extending a test, name what
  would break for authors or readers, how likely it is, and why normal review
  might miss it. Prioritise costly failures, recurring bugs and silent errors
  such as dropping content from Markdown exports. If the impact is minor and
  the problem is obvious in a preview, skip the automated test.
- **Check existing safeguards first.** Skip cases already caught reliably by
  types, the build or another test. Simple mappings, static copy and cosmetic
  details rarely need their own tests. A deterministic rule can still warrant
  coverage when a small mistake silently changes the result.
- **Use the smallest effective test.** Test independent rules directly with
  Vitest. Add boundary cases only when they catch distinct failures. Cover
  shared behaviour once in the owning component, such as wrapping in `Grid`.
- **Protect public behaviour.** Assert what authors can configure and readers
  receive. Avoid private CSS, exact styling and internal markup unless they
  are documented contracts. Choose inputs that expose the bug, such as an
  override that differs from the default.
- **Reserve integration and browser tests for risks they uniquely catch.**
  Examples include MDX prop injection, locale fallback, keyboard access and
  RTL dragging. Share the consumer build. Use one representative interaction
  and repeat it only where the failure mode changes.
- **Verify a new regression test can fail.** Run it against the bug before
  fixing it. If the fix already exists, temporarily reintroduce the fault in
  an isolated copy. Confirm the intended assertion fails, then run the same
  test against the correct code. A setup error or timeout does not count.
  If the test stays green, revise it or drop it. Report any failure check
  you could not run.

## Development

The web app is a CLI consumer. Start it with:

```
pnpm dev
```

The CLI owns `.brandtree/` generation and the dev lock. Stop it with Ctrl+C
or SIGTERM. Do not maintain Astro composition inside `apps/web`.

Run `pnpm check` before considering a change done — it catches config/component
drift that the build alone will not.

## Sandboxes

Work locally by default, including builds and tests. Only start a sandbox
when the user explicitly requests one.

See the [Promigence skill](.agents/skills/promigence/SKILL.md) for CLI
commands, billing and approval rules.

- Start new work with `pnpm sandbox:fork`. It creates a local branch named
  `work` at the latest pushed `origin/main`.
- Continue a PR with `pnpm sandbox:fork --pr 123`. It creates `pr-123` at the
  contributor's pushed head, including for fork PRs. This local branch has no
  push target. Preserve the original PR's source branch when returning changes.
- If the user requests separate sandboxes for parallel research, give each
  worker its own sandbox ID and reuse it throughout the task. Each fork is
  billed separately.

Wait for `Ready`. Record the ID and starting SHA. Run edits, searches, builds
and checks in that workspace. A local shell still runs on the user's computer.

```sh
promigence exec --sandbox ID --cwd /work/repo --json -- git rev-parse HEAD
promigence exec --sandbox ID --cwd /work/repo --json -- pnpm check
```

The launcher creates only the workspace. Give each assigned agent its sandbox
ID and working directory. Keep credentials local. Transfer relevant
uncommitted inputs explicitly. Check the diff before running tests.

### Preserve work

Each fork expires after 60 minutes and has a $0.47 cap. Save progress early
and before expiry. For example, stage only the intended paths in the sandbox,
then export the staged changes and any commits since the starting SHA:

```sh
promigence exec --sandbox ID --cwd /work/repo --json -- git diff --cached --binary START_SHA --output=/tmp/work.patch
promigence files get /tmp/work.patch ./work-ID.patch --sandbox ID --json
```

Check the patch with `git apply --check` in a matching local checkout before
applying it. Preserve unrelated local changes. For research, return findings
and any requested artifacts before the workspace expires.

## Astro documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Fonts](https://docs.astro.build/en/guides/fonts/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)
