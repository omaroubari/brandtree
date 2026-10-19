# Brandtree video

First review package: a five-second Remotion opener and three rendered style
frames from the original solution-first concept. See
[STORYBOARD.md](./STORYBOARD.md) for the revised, problem-first 28-second teaser.
The existing compositions are visual references; this workspace does not yet
implement the revised storyboard.

From the monorepo root:

```sh
pnpm --filter video dev       # Remotion Studio
pnpm --filter video render    # three PNGs + five-second H.264 MP4
pnpm --filter video stills    # just the three PNGs
pnpm --filter video check    # stage assets and check TypeScript
pnpm check                              # all repository checks
```

Output is in `apps/video/out/` and excluded from Git. All compositions use
1920 × 1080 at 30 fps. `BrandtreeOpener` contains exactly 150 frames; the two
other compositions are intentionally static art-direction frames. Select the
composition in Studio to inspect it; scrub frames 0, 22, 53, 78, 110, and 149
to review timing.

`prepare:assets` validates and resolves `apps/docs/brandtree.config.ts` using
Brandtree's public exports, derives theme colours with `resolveColor`, and
stages its local fonts and SVGs. This is the existing documentation example
identity, used provisionally for the product film. Valence data is not imported.
Any identity edits belong in that typed source config, not in scene components.
The source assets and font licenses remain in `apps/docs/assets/` and
`apps/docs/public/brand/`; generated copies are disposable and ignored.

The composition boundary loads staged data and passes it through required
props. Local FontFace loading gates rendering with `delayRender`; `Img` gates
SVG readiness. Every movement is a function of `useCurrentFrame`, so rendering
frames in parallel does not alter timing. There are no CSS entrance animations,
network font requests, random positions, timers, or runtime Astro imports.

Remotion packages are pinned to the same exact version. The committed pnpm
lockfile makes installation repeatable. Remotion 4.0.536 was published on
16 October 2026 and meets pnpm’s default one-day minimum release age without
exceptions. The first render may download Remotion's headless browser.

References: [core model](https://www.remotion.dev/docs/idea),
[rendering](https://www.remotion.dev/docs/renderer/render-media),
[avoiding flicker](https://www.remotion.dev/docs/flickering).
