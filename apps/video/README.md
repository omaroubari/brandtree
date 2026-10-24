# Brandtree video

A silent, 41.73-second, problem-first product teaser in three scenes: the problem
(handoff, finding and using files, agent context), the product (reveal, structure, sharing), and
the outcome (agent access, closing statement). Two camera moves connect the scenes; a camera zoom follows the Drive search.
See [STORYBOARD.md](./STORYBOARD.md) for the scene plan.

From the monorepo root:

```sh
pnpm --filter video dev       # Remotion Studio; select Teaser
pnpm --filter video render    # eight beat PNGs + three motion checks + H.264 MP4
pnpm --filter video stills    # beat and motion-check PNGs
pnpm --filter video check    # stage assets and check TypeScript
pnpm check                   # all repository checks
```

Output is in `apps/video/out/` and excluded from Git. The main composition is
`Teaser`: 1920 × 1080, 30 fps, 1252 frames. Review the PNGs or scrub frames
96, 426, 622, 724, 832, 940, 1066, and 1210 in Studio. The older `BrandtreeOpener`,
`DefineStyleFrame`, and `DetailsStyleFrame` remain available as creative references;
`render:opener` exports the old five-second concept separately.

## Editing choreography directly in Studio

The film uses independent timed clips and inline keyframes. There are no
composition-level ripple controls and no calculation of beat or film length.

In the bottom timeline:

1. Expand **The problem**, **The product**, or **The outcome**.
2. Drag the body of a named clip to move it. Its own keyframes move with it;
   neighbouring clips and camera moves stay where they are.
3. Drag a clip's left or right edge to trim it. Trimming changes its visible
   range; it does not stretch the animation. Use keyframes or playback rate
   when you want to change animation speed.
4. Click **Expand track properties** beside a caption or choreography row to
   show its keyframes. Drag a diamond to retime it. Right-click the segment
   between diamonds to choose an easing preset or edit a supported curve.
5. Use Cmd/Ctrl+Z to undo. Studio writes these edits directly into the JSX.

The outer **Guidelines PDF**, **Drive handover folder**, and **Prompt composer**
clips own their lifetimes. Expand their children for the **PDF choreography**,
**Drive choreography**, **Composer focus**, and **Composer choreography** rows.
Those rows expose assembly/docking/jump, Drive entrance/jump/search, expansion, attachment, typing,
cursor, tooltip, and camera-focus keyframes. Headline keyframes are on each
caption instance, so changing one caption does not change the others.

Moving a chapter moves its children. The chapter clips overlap during camera
travel; trim a chapter only when you also want to clip its children. To move
just one action, select its own clip/keyframes rather than the chapter.

The composition stays **1252 frames** until you change **Teaser → Inspector →
Metadata → Duration**. Extending a child past the composition end will not extend
the film. Camera zoom, bank, and position are independent keyframed rows near
the top of the timeline. They need to be retimed separately when a scene moves.

**Source ownership:** `World.tsx` owns chapter clips; `scenes/*Scene.tsx` own
caption/exhibit clip instances; `scenes/ProblemClips.tsx` owns the problem
exhibits' internal keyframes; `CameraRig.tsx` owns camera keyframes. Geometry
helpers still implement curved paths and asset layout. `timeline.ts` now holds
fixed reference cues used by procedural helpers and reference-motion tests; it
does not schedule the live film. Camera easing uses editable Bézier segments.

## Customising example brands

Edit [video.config.ts](./video.config.ts). It is a typed manifest pointing to real
Brandtree configs, so palettes, fonts, logos, names, URLs, and versions stay in
their existing structured source of truth.

- `brands`: register identities by a unique ID. `config` is a path relative to
  the video config file; `locale` selects its locale. `displayFont` and optional
  `monoFont` select local fonts by their source config's `cssVariable`.
- `guidelinesSource`: optional path on a brand entry to a Colour MDX page. The
  demo reads its one-line title/description, plain-text section introductions,
  and numbered sibling page titles (including directory `index.mdx` pages).
  Prose remains in MDX; the preview never evaluates MDX components. Without a
  source it shows a minimal palette preview. The Valence preset uses the real
  Colour page with its numbered sidebar, accent header, colour cards, and page contents.
- `presentation`: choose the identity used for the film's canvas, headlines,
  product wordmark, and reveal/end cards. Keep this as the product identity when
  changing the example clients.
- `examples`: choose an identity for each of `handoff`, `versions`, `pdf`,
  `structure`, `sharing`, and `agents`. Set all six to the same ID for continuity,
  or assign different IDs to show multiple clients.
- `destination`: optional end-card text; empty until a product URL is confirmed.
- `syntaxThemes`: Shiki themes for light and dark code snippets. The default
  uses `github-light` and `github-dark`. Asset preparation highlights the JSON
  source excerpt and TypeScript config example; the video renders the prepared
  tokens without loading a highlighter in Studio or during playback.

The default uses the documentation identity for presentation and Valence as the
example. To use another client, add its config to `brands`, point the desired
scene keys at its ID, and restart Studio or run the render command again.
To show the documentation identity in just the structure scene, for example:

```ts
examples: {
  handoff: "valence",
  versions: "valence",
  pdf: "valence",
  structure: "product",
  sharing: "valence",
  agents: "valence",
},
```

For a separate render preset, use the same typed manifest shape and pass its path
(relative to `apps/video`, or absolute):

```sh
VIDEO_CONFIG=./video.client.config.ts pnpm --filter video render
```

Local font variants and public logo paths are required for offline rendering.
The mono face falls back to the source brand's mono stack if no local face is
selected. Display font names in examples come from the selected source font.
Unknown identities, undeclared fonts, invalid source configs, missing assets,
and empty swatch lists fail preparation. Swatch text colours use explicit source
pairings, or the higher-contrast light-theme foreground/background.

## Rendering model

Preparation resolves each identity through Brandtree's public exports. Assets
are staged under `public/generated/<brand-id>/`, with unique font aliases per
identity, avoiding collisions when two clients use matching file or font names.
Generated data is written to `src/generated/video.json`; edit source configs,
not generated files. Source assets and licences remain with their owning apps.

Composition boundaries resolve generated defaults and pass data through required
props. `useBrandFonts` loads the actual composition props through `@remotion/fonts`,
which gates rendering and registers the faces with Studio; `Img` gates SVG readiness. Motion
is a pure function of `useCurrentFrame`, following Remotion's
[deterministic rendering guidance](https://www.remotion.dev/docs/flickering).
There are no CSS entrance animations, network font requests, timers, or runtime
Astro imports. Three 1920 × 1080 stage clips share a 6720 × 1080 world; their lifetimes overlap during camera travel.
Elements enter, hold, and leave within each stage; the camera focuses on Drive during the file search and travels between chapters.

The guidelines pages, PDF cards, and context panel are illustrative React
exhibits using real config data; they are not recordings of product interactions.
The agent scene shows a JSON excerpt derived from the selected brand's source,
not a claimed API response or live agent conversation. Example identities are
labelled throughout. The documentation identity remains provisional product art
direction. No music or narration is included.

Remotion packages are pinned to the same exact version. The committed pnpm
lockfile makes installation repeatable. The first render may download Remotion's
headless browser.

## Scene choreography and camera

The default clip positions preserve the three-chapter structure: problem,
product, and outcome. All clip starts, durations, and animation ranges are
explicit literals in JSX. Each exhibit's `useCurrentFrame()` reads its own
clip clock, so moving that clip carries its animation along. Caption instances
own their own source-editable word entrance and exit keyframes.

`CameraRig.tsx` exposes separate zoom/bank and position rows. Its default Drive
zoom runs over frames 252–282, holds until 356, and returns over 356–380. Chapter
travel runs over 652–682 and 982–1012. Camera motion uses explicit editable
Bézier segments with a pullback during travel. Stage clips overlap those moves.

The first beat keeps its centered headline inside the full orbit. Later beats
use centered upper-third headlines with illustrations below. The orbit
assets circulate into one shared curved track and follow it into PDF pages; `assetFlight.ts` owns
the pure orbit/train-path math, and the path tests check endpoints and continuity.

The first headline cuts at frame 110. The cover pops into the centre, slowly
grows, and gains one blank page per arriving asset. From frames 208–220 the
cover glides up and left along the handoff rail at steady speed, slowing into its bottom-left landing; sheets follow with a short stagger and a damped
overshoot, settling into a bottom-left fan. `pdfMotion.ts` owns these poses; Drive enters at the landing frame, currently 220; the caption enters as the camera starts zooming back out.
The problem scene pairs the resulting flat landscape guidelines cover (no shadows) with a Drive-style shared
folder list recreated from the supplied reference. The PDF stays mounted as the folder leaves and a prompt composer enters. It
jumps upward on a curved path, shrinks and lands behind the composer. Its pages
are removed for that transition; a separate cover-only attachment card scales
in after landing, with the cover filling its thumbnail viewport edge to edge.
The composer starts at 200px tall, with room for two prompt lines and its
toolbar. It expands upward to 420px, reaching full height at the attachment overshoot
peak. The prompt,
toolbar and circular meter stay anchored to the same bottom edge. The caret
continues blinking after typing, driven by the current frame.
The circular meter fills as the attachment enters and settles. Later, the composer
view zooms to 2.1× and the cursor hovers the meter. Its tooltip opens with the
context bar already filled, then holds the result for about 1.7 seconds before
the camera moves. The 8-second third beat uses illustrative context usage.
The meter is narrative motion, not measured model or token-usage data. The product scene preserves its guidelines panel between
structure and sharing. The outcome scene clears the data exhibit for the final
signature. Configurable example brands are still selected per beat.

The export script samples eight reading frames plus the two camera transitions
at 667 and 997 and the opening type entrance at 50. `pnpm --filter video test`
checks continuity, authored poses, reading holds, scrub determinism, and that
camera movement stays within the Drive focus and two chapter transition windows.

## Project organisation

- `src/index.ts` registers the root; `src/Root.tsx` owns literal composition IDs,
  metadata, Studio folders, and composition defaults. Films appear under
  `Films`; the earlier opener and two static `Still` compositions appear under
  `Creative-References`. Existing composition IDs are unchanged.
- `src/brand/` holds the browser data contract, generated-project boundary, and
  font-loading hook. Types do not depend on whichever example was last staged.
- `src/components/` contains the shared brand-aware canvas.
- `src/compositions/teaser/` owns the film: `Teaser` composes `CameraRig`,
  `World`; `scenes/` contains the three chapter components and their shared
  `SceneLayer`, and `exhibits/` supplies the reusable PDF, guidelines and data visuals.
- `src/compositions/references/` preserves the earlier creative work, one
  composition component per file.
- `scripts/` prepares brand assets and handles explicit export commands;
  `tests/` verifies the pure camera rig. Generated assets and output remain ignored.

Each chapter is a literal timed `Interactive.Div` in `World.tsx`. Its clock is
local, and each exhibit is an independent `Interactive.create()` clip. Plain
HTML handles layout and brand-token scope. The older `WorldBeat`, `WorldRoute`,
`SceneLayer`, and `KineticType` modules are creative-reference helpers.

Brand defaults are resolved by composition entry components. Edit
`video.config.ts` for brand choices; optional `project`/`brand` input props still
support programmatic overrides. Font loading follows those actual props,
including standalone stills. Timing edits belong to the JSX clips and
keyframes, rather than composition default props.

Composer sequencing: Drive jumps behind first, the PDF follows six frames later,
the composer expands during the PDF jump. The attachment starts at its landing
(local frame 28), overshoots at 38, and settles at 48. Typing starts and finishes, then the
zoom and caption begin together. Typing takes
about two seconds. The shared pointer then moves onto the circular context meter
over local frames 110–122. After a six-frame hover, the tooltip opens with ease-out
motion at frame 128. Its bar and status are static; the circular meter has
already filled during the attachment entrance.

The eight-second Drive beat uses a deterministic search for a reversed primary
logo in SVG format. `driveSearch.ts` owns scroll, folder navigation, cursor and
click cues. The client enters the wrong colour variation, backs out, and hesitates
between similar SVG filenames. `DriveFileList` renders a clipped, scrolling list;
the cursor remains free to reach the back control. The camera starts zooming in at the cursor entrance (local frame 32), then
zooms out over frames 136–160 after the back click. The search continues as the
caption enters at frame 136. Drive itself stays at its native size.

The composer timing follows the shared `pdfJumpUntil` cue. `resultHold` keeps
the tooltip and caption visible for 52 frames before chapter travel.

## Problem-scene animation controls

The outer clip bars show actual lifetimes. Expand their choreography rows to
edit these channels:

- **Orbit choreography:** orbit/gathering clock.
- **PDF choreography:** assembly clock, docking clock, jump progress, cover title,
  and page corners.
- **Drive choreography:** search clock, entrance progress, and jump progress.
  Jump progress drives one continuous Bézier path and its shrink together.
- **Composer focus:** zoom, translation, and entrance opacity.
- **Composer choreography:** expansion, attachment/context fill, attachment
  scale, typing, cursor approach, and tooltip entrance.
- **Captions:** independent word entrance and exit progress, copy, typography,
  transforms, and clip boundaries.

The procedural clocks are measured in authored frames; progress channels use
0–1. Moving their keyframes changes when the corresponding action happens.
Changing a clock's output values changes which part of the procedural animation
is shown. Path geometry and repeated word/asset layout remain in code.

The PDF and Drive clips also expose **Layer depth** keyframes. The composer
fades in beneath them; Drive crosses behind it at frame 454 and the PDF at
frame 460, halfway through their respective jumps. Move these hold keyframes
when changing the crossing point.

The file-search caption exits over frames 444–460. Drive starts its jump at
444, with the PDF following at 450. This overlaps the caption exit and moves
the composer sequence, subsequent chapters, and chapter-camera moves 18 frames
earlier. The film length is 1252 frames; timings remain explicit JSX edits.

## Headline pacing

Each word enters over 16 frames with ease-out motion, starting four frames
after the previous word. The entrance clock is measured in elapsed frames,
so word count and line breaks never change an individual word's speed. A
two-word title completes in 20 frames; a ten-word title takes 52 frames.

Each caption exposes **Word entrance clock (frames)** in Studio. Keep that
clock linear for consistent pacing; dragging its keyframes to change its rate
is an explicit speed adjustment. The clock continues beyond its final keyframe
so editing copy does not compress the words into the old reveal window. Clip
starts and exits remain independently authored; extend the clip if new copy
needs more room. Existing entry times and exit cues are preserved.
