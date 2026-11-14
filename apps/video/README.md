# Brandtree video

A 52.47-second, problem-first product teaser in three scenes: the problem
(handoff, finding and using files, agent context), the product (reveal, built-in components, semantic Markdown, authoring pages in Markdown, logo actions), and
the outro (One link, Your whole brand, npx brandtree init). Two camera moves connect the scenes; camera focus moves follow the Drive search and reveal the component grid.
See [STORYBOARD.md](./STORYBOARD.md) for the scene plan.

From the monorepo root:

```sh
pnpm --filter video dev       # Remotion Studio; select Teaser
pnpm --filter video render    # ten beat PNGs + three motion checks + H.264 MP4
pnpm --filter video stills    # beat and motion-check PNGs
pnpm --filter video check    # stage assets and check TypeScript
pnpm check                   # all repository checks
```

Output is in `apps/video/out/` and excluded from Git. The main composition is
`Teaser`: 1920 × 1080, 30 fps, 1574 frames. Review the PNGs or scrub frames
96, 426, 588, 666, 824, 932, 1136, 1296, 1432, and 1504 in Studio. The older `BrandtreeOpener`,
`DefineStyleFrame`, and `DetailsStyleFrame` remain available as creative references;
`render:opener` exports the old five-second concept separately.

## Soundtrack

The teaser plays the first 52.47 seconds of Infraction’s “That’s Right” Short
Version, starting at frame zero and fading to silence over the final two seconds.
The local MP3 is `public/audio/thats-right-short-version-preview.mp3`; InAudio
labels this file as a preview. Source: https://inaudio.org/track/thats-right-funk/.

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

The composition stays **1574 frames** until you change **Teaser → Inspector →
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
- `authoringPage`: independent MDX `source` and public `route`
  for the Markdown authoring beat. The Valence preset pairs the full English
  `03-logo/01-logotype.mdx` with a native recreation of `/en/logo/logotype`. Optional `usageSource` merges
  Safezone, Usage and Scaling from the English usage-rules page into both views.
  Optional `displayUrl` overrides the browser-bar text; the film uses `https://brand.byvalence.com/logotype`.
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
zoom runs over frames 232–262, holds until 336, and returns over 336–360. Chapter
travel runs over 594–624 and 1304–1346. The outro move uses a longer deceleration
with a 42-frame travel and a soft landing. Camera motion uses explicit editable
Bézier segments with a pullback during travel. Stage clips overlap those moves.

The built-in components form a fixed 3600 × 2400 technical drawing: five rows
and five columns, connected borders, 72px cell padding and muted labels. The
center row reserves two unlabeled cells for the caption:
“Use builtin interactive components to showcase your brand's primitives”. Nine source-backed exhibit
types fill the surrounding cells, including repeated perimeter studies.
`exhibits/componentGrid.ts` owns the world geometry: 720 × 480 cells with
72px padding, with the two-column caption cell centered on the 1920 × 1080 product stage. CameraRig hard-cuts from
the introduction's completed exit at global 726. The grid pulls back from 1.713× to
0.96× over 726–860 (4.47 seconds): a 28-frame creep, a 48-frame sweep
over 754–802, then a gentle drift through the exit. The sweep finishes as the
caption's final word lands. It uses the same `Easing.bezier(0.65, 0, 0.35, 1)`
as the Drive zoom and PDF sway, blended over a 20% linear drift. The camera stays centered
throughout: there is no opening pan, intermediate stop or end-of-shot hold.
The caption enters during the drift at 734, and copying also happens while the
camera moves. Outer cells remain cropped. The swatch transfer begins at 844,
overlapping the final sixteen frames of drift; the camera stays at 0.96× after 860 through the comparison,
so there is no zoom back in during the handoff.

To tune the drift, edit the two commented values **GRID START ZOOM** and
**GRID END ZOOM** in `CameraRig.tsx`’s `scale: interpolate()` output array:

```tsx
1.2126315789473683 + 0.5, // GRID START ZOOM — frame 726 (higher = closer)
0.96, // GRID END ZOOM — frame 860 (matches Markdown scene)
```

Keep start greater than end for a pullback. Values nearer each other make the
drift more subtle. Keep the end at 0.96 to match the Markdown scene. The fixed camera pan needs no matching zoom edits. In Studio,
expand **Camera zoom and bank → Scale** and edit the keys at frames 726 and 860.
The pace keeps the 726–860 timing. Its easing reserves
80% of the movement for the sweep and 20% for the uninterrupted underlying drift.

The grid uses a fixed base scale of `0.76 / 0.96` (79.17%) around the optical
center. This proportional adjustment preserves the original ending frame;
the additional 0.5 starting zoom makes the opening closer. Native 720×480 cells and
72px padding remain configured in `componentGrid.ts`. Grid artwork, caption,
cursor and copy feedback share the same base conversion. Only the retained
component grows back to its unchanged comparison size during the handoff;
neighboring swatches counter that growth and stay fixed as they fade.
Its clips allow overflow; the outer Canvas clips
the film image. `ProductIntroduction.tsx` remains a separate screen-space clip
ending at product-local 132. Move it with the product chapter when retiming.
The description enters over global 660–696 using the shared 16-frame word motion,
four-frame stagger and quadratic ease-out. It holds for 14 frames (696–710), then
all intro text, logo and comma exit together over 710–726 with cubic ease-in.
The grid begins at 726 with no overlap; its shot timing is unchanged.
The centered caption enters at 734 during the drift and exits together over
844–860, matching the grid's 16-frame (0.53-second) timing and quadratic ease-out exactly.
Word-by-word exits are disabled for this caption. Its words stay in place while
the entire caption group fades; the Headline mask/slide exit is bypassed. The
fade is editable under **Built-in components caption → Opacity**. The next
caption starts at 876. The grid-to-Markdown transition uses the same 844 exit cue.

Each exhibit has a deterministic 60-frame micro-animation loop: palette value
highlights, clearspace tracing, type crossfades, hard-cut single-colorway cycles and weight emphasis,
glyph scans, contrast highlights, brandmark motion and colour studies. The
editable `microFrame` clock pauses for cursor/copy feedback (772–818),
resumes until the transition at 860, then stops at 76. Logo colorways use the
uninterrupted clip frame instead, so their hard-cut cycle keeps running during
copy focus and the loop restart. The primary-colour cell runs a 64-frame copy loop: cursor approach, click,
copy-to-circle-check crossfade, a 24-frame success hold, and an eight-frame
reset. Its colour-value labels remain still, and it uses no toast. Copy controls disappear at frame 844, before the swatch expands. From 844–860, supporting cells fade and the selected swatch stays
mounted while moving to a 760 × 560 panel at x=140/y=400. Other swatches keep their original geometry and fade beneath the expanding
selected swatch. The page-assembly and authoring-dock channels have been removed.

The swatch move/expansion uses quadratic ease-out over 844–860.

`ProductMarkdownClip.tsx` enters at 864, four frames after the swatch settles,
and settles at 888, in a matching panel at x=1020/y=400. Its caption enters at
876 and exits over 938–954: “Each component translates to semantic markdown
for your agents.” The last word lands at 924, followed by the same 14-frame
reading hold used for the handoff caption and product introduction. Both panels
hold still while the complete Markdown block remains readable. The left swatch
shows the same usage text from the brand config beneath its color field; that
caption fades in during the comparison transition. The outcome
camera leaves at 1304 and settles at 1346; the film ends at 1574.

`scripts/component-markdown.mjs` compiles the framework’s actual `ColorSwatch`
and `Table` semantic renderers into temporary modules, runs Astro’s container,
and applies the existing `htmlToMarkdown` converter. Preparation passes the
resolved brand/UI props and first primary swatch, then highlights the output
offline. The static-renderer adapter removes unused legacy compiler metadata;
it does not replace the product serializer. Temporary modules are cleaned up.
The complete Valence block is checked against a captured `/en/colour.md` response
in `fixtures/valence-black.md`. Both configured brands get their own current
output. Rendering needs no network, clipboard effects or Astro runtime imports.

The first beat keeps its centered headline inside the full orbit. Later beats
use centered upper-third headlines with illustrations below. The orbit
assets circulate into one shared curved track and follow it into PDF pages; `assetFlight.ts` owns
the pure orbit/train-path math, and the path tests check endpoints and continuity.

The first headline cuts at frame 110. The cover pops into the centre, slowly
grows, and gains one blank page per arriving asset. From frames 208–232 the
cover sways upward and down-left with a small counter-swing and ±2.5-degree
rocking. Travel and scale share `Easing.bezier(0.65, 0, 0.35, 1)`. Sheets trail
and settle into a bottom-left fan. `pdfMotion.ts` owns these poses; Drive enters
at the landing frame, 232, alongside its 232–262 camera zoom; the caption enters as the camera starts zooming back out.
The accepted PDF sway uses a full orange cover without the side stripe or
identity-system label. “Guidelines” and the version text are muted; the page
number is bottom-left and the version is bottom-right in the regular text font.
The Drive zoom finishes at 262 and holds for 74 frames before zoom-out at 336.
Removing the extra 20-frame hold advances every following cue by 20 frames.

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
The meter is narrative motion, not measured model or token-usage data. The product scene preserves its selected swatch between the component drawing and Markdown comparison. The outro contains three centered text beats: One link, Your whole brand, and npx brandtree init.
Configurable example brands are still selected per beat.

The export script samples ten reading frames plus the two camera transitions
at 609 and 1337 and the opening type entrance at 50. `pnpm --filter video test`
checks continuity, authored poses, reading holds, scrub determinism, and that
the live product camera’s continuous centered drift and preserved problem/chapter poses. The older `camera.ts` tests describe the reference rig rather than the live JSX scheduler.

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
fades in beneath them; Drive crosses behind it at frame 434 and the PDF at
frame 440, halfway through their respective jumps. Move these hold keyframes
when changing the crossing point.

The file-search caption exits over frames 424–440. Drive starts its jump at
424, with the PDF following at 430. This overlaps the caption exit and moves
the composer sequence, subsequent chapters, and chapter-camera moves 18 frames
earlier. The film length is 1574 frames; timings remain explicit JSX edits.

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

The current edit runs 1574 frames (52.47 seconds). The semantic component
comparison replaces the old page/dock handoff. See plans/README.md for the
revised story order. The authoring beat follows that comparison; the older
URL-switch window still requires replanning.

Headline supports the optional **Exit words in sequence** control and **Word exit clock
(frames)** in Studio. This clock advances linearly; the renderer applies cubic
exit motion separately to each word. Duration is `16 + 4 × (word count − 1)`
frames. This option is disabled for the grid caption; clip lifetimes
remain authored explicitly, as with word entrances. Other captions retain their
existing simultaneous exits.

## Markdown authoring beat

`ProductAuthoringClip.tsx` follows the semantic comparison at global frame 966.
The preceding comparison panels exit upward with their caption over 938–954.
The complete authored English Logotype MDX enters centered over 966–990 and
holds alone until 1014. Over 1014–1050 it moves left while the generated page
emerges from behind the file to the right. During this reveal, the MDX stays on top; its moving edge
uncovers the page naturally, without a separate wipe mask. The page stays hidden
until the separation begins, preserving the MDX-only entrance.
Preparation reads `authoringPage.source`
and highlights MDX offline. The right panel recreates the narrow web page in React:
accent opener, colophon, section headings, prose, and light/dark logo panels.
Text is native, artwork is SVG, and the sidebar is omitted. The prose and panel
settings come from the same MDX; artwork and colors come from the brand config.
The two panels scroll together over 1056–1086, 1098–1125 and 1137–1176, using
the same easing and offsets of -440px, -1360px and -2080px. Matching motion takes
priority over section alignment between source and rendered prose. They hold
through 1188, when expansion and the caption/MDX exit begin. The page then returns
to the logo exhibit independently for the action beat.
The outcome follows the new logo-action beat at 1304;
the composition ends at 1574.

`scripts/authoring-page.mjs` combines the complete Logotype source with the
Safezone, Usage and Scaling sections from `03-usage-rules.mdx`. It reads plain
prose, Panel/Logo pairs, clear-space and colourway markers, and literal SpecList
string pairs. It does not evaluate arbitrary MDX. Preparation resolves panel backgrounds and
logo variants from the selected brand. The film uses native React elements and
staged vector assets, with no screenshots, captures, or running web-app dependency.
Preparation also emits a typed `video.ts` module alongside the JSON test fixture,
so the different section layouts are checked against their discriminated union.

## Grid hold experiment

The grid starts at frame 726; its caption starts eight frames later at 734,
with no hidden pre-roll. The final word lands at 802, followed by a 62-frame
(2.07-second) hold. Caption and grid fade together over 844–860 using the same
quadratic ease-out. The zoom-out continues until frame 860, when both reach
zero opacity. Following beats retain their current timings.
The primary-colour copy interaction loops independently, with a 24-frame
circle-icon hold and no toast or colour-value lift.
The film ends at 1574 frames. The earlier 44-frame hold is retained in the
local experiment backups for comparison and reverting.

## Logo exhibit actions

After the authoring comparison, the caption and MDX exit together over 1188–1206.
The page moves above the MDX when the exit begins, so its expansion covers the
departing source view. Expansion, scrolling to the reversed logo, camera zoom and framing
share one 64-frame action over 1188–1252. The same page remains mounted and expands to a
1720 × 880 browser window while its scroll returns to the reversed logo exhibit. The article
keeps a stable width during expansion, avoiding paragraph reflow between frames.
The MDX content holds its final scroll position throughout the exit; only its
window moves upward and fades.

The browser bounds, scroll return, 1.85× camera zoom, framing and first cursor leg
use the same progress over 1188–1252 with `Easing.bezier(0.45, 0, 0.2, 1)`.
They accelerate together and settle together rather than handing off between
separately eased phases. The later format, download and outro cues retain their timings.
Ghost actions appear over 1228–1237, only after the cursor enters the logo field.
They sit above the exhibit in space reserved during the expansion. Text and
icons use a lighter muted color at rest and switch to foreground on hover, including the
frame-driven format and Download hover states. The cursor follows this outer
toolbar; moving from the logo to its actions keeps the controls visible.
The shared format selector comes first, separated from View, Copy and Download
by a divider, with no extra gap between controls. All three actions use its selected format. The cursor reaches
SVG as the zoom settles at 1252 and immediately opens its menu, selects PNG at
1282, then presses Download on arrival at 1300. The button darkens and compresses
with the cursor for four frames. Mouse release at 1304 immediately starts the
outro transition, while the button returns to rest over three frames. The camera
settles at 1346. The outro uses three centered text beats with the shared word reveal: “One link”
from 1346–1406, “Your whole brand” from 1406–1478, and “npx brandtree init” from
1478 through the end at 1574. The command uses the configured monospace face and
holds on the final frame.
The former 39-frame wait before the format click is removed; all subsequent
actions and the outcome chapter move 39 frames earlier. Overlapping expansion
with the MDX/caption exit removes another 18 frames from everything afterward.
This is illustrative frame-driven UI: no clipboard or network actions occur.

`ProductPageClip.tsx` owns browser expansion, page scroll, and toolbar state.
`ProductAuthoringClip.tsx` owns the shared focus camera, MDX exit, and cursor.
Their named Studio rows expose the editable timing and keyframes. Regression
checks cover reading-to-action continuity, delayed hover, format-before-download
ordering, reverse seeking, and the retimed chapter camera.

## Agent caption entrance experiment

“And it isn’t agent-friendly” starts at frame 552 and uses the normal 28-frame
word reveal, so its final word lands at 580, exactly when the composer zoom
settles. It retains its camera-carried exit, with its lifetime ending at 642.
The reading hold now matches semantic Markdown: 14 frames before chapter travel
at 594. This removes 38 frames from the former 52-frame hold, moving every
following beat and camera cue earlier by the same amount. Before this
experiment it started at 575 and compressed the reveal into 24 frames, landing
at 599.
