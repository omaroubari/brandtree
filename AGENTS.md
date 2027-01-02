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

### Built-in component styling

- Give each root and independently stylable part a stable, kebab-case
  `data-slot` such as `logo-clearspace` or `logo-clearspace-band`. Use native
  state attributes or separate `data-*` hooks for variants.
- Compose existing primitives. When components share a root, emit one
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

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Fonts](https://docs.astro.build/en/guides/fonts/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)
