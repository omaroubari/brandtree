# Beat 4 — Send a link, open guidelines, download an asset

> Latest story override: the user replaced the page/dock handoff with a carried
> component and its semantic Markdown side by side (global 920–1100). The current
> film is 1370 frames, with outcome travel 1100–1130. Original action windows and
> page handoffs below are superseded; replan against plans/README.md before execution.



## Intent and shot

Complete the answer to the failed file handoff: a recipient opens one shared guideline URL and downloads the right asset. Caption: “Share the guidelines. Get the assets.” This is a simulated message exchange inside the film; never send an actual message or perform an external action.

`SharingLinkClip` currently only displays a URL. `Guidelines` currently only changes the address border through its `share` prop. `packages/brandtree/src/components/content/Downloads.astro` renders configured download links. The Valence config currently labels a download “Logo pack” but points to `/brand/logotype-dark.svg`; do not invent a ZIP or label a fictitious file size. `VideoBrand` currently has no downloads projection, so add source-derived metadata.

## Choreography (product-local frames)

- **808–832:** receive the HTML URL from beat 3 into a minimal message composer. The underlying page shrinks to make room; the link remains the same.
- **832–860:** cursor approaches Send, pauses six frames, then clicks. A sent bubble moves to the recipient side over 860–884. Keep the message to one short line plus the URL; no named chat service is necessary.
- **884–914:** cursor approaches the received link, pauses, clicks at 914. The link card expands into the guidelines browser over 914–938, using the same object-transfer language as PDF-to-composer in the problem scene.
- **938–970:** bring the source-backed download row into focus (a short deterministic scroll or a page subsection reveal). Cursor approaches its download control, hovers 970–976, presses 976–980.
- **980–1004:** show a restrained browser download confirmation with the actual filename/format. A visible “Download” action label can clarify the icon; no extra invented product capabilities.
- **1004–1072:** hold the successful asset handoff. Caption enters at 996, finishes at 1036, and remains readable through 1072. It exits during 1072–1088, while the camera leaves. Keep the page/result visible through local 1102 so the outgoing chapter is populated throughout travel.

## Scope and implementation

Create `scenes/ProductSharingClip.tsx` and `exhibits/SharingDownloadExhibit.tsx` in the teaser directory; wire in `ProductScene.tsx`. Extend `src/brand/types.ts` and `scripts/prepare.mjs` to project configured downloads, staging a preview only if needed. Add meaningful tests in `tests/` for projected filenames/URLs and click/result ordering. Shared exhibit changes must preserve prior beat poses. No real browser download is needed for the animation.

This executor also owns final integration after plans 001–003. Allowed integration files: `World.tsx`, `CameraRig.tsx`, `scenes/OutcomeScene.tsx`, `src/Root.tsx`, `scripts/render.mjs`, `README.md`, `STORYBOARD.md`, `tests/camera.test.mjs`, and relevant new product-motion tests, all under `apps/video/` unless the path already starts with `src/`. Update `timeline.ts` only where reference cues/tests actually need reconciliation; do not make it a live scheduling source or disturb the problem's reference helpers.

## Integration sequence and exact timing

1. Finish the source-derived download exhibit and local choreography, then run video checks.
2. Assemble the four product clips. All new demonstrations use `structureBrand` for continuity unless an intentional brand change is staged visibly. Default examples already all use Valence. Do not switch brand at a hidden 0.5 threshold mid-animation. Keep public example keys for compatibility; document which keys remain used. Remove obsolete product structure/sharing clips once replaced.
3. Retain product start **652** and world X **2400**; extend its lifetime to **1102** frames (end global **1754**, exclusive). Keep the problem chapter and first camera travel **652–682** unchanged.
4. Move outcome start to global **1724** (product local 1072), keeping world X **4800**. Second camera travel becomes **1724–1754**, preserving its existing 30-frame easing and bank shape. Replace old second-transition keyframes 982/989/997/1005/1012 with 1724/1731/1739/1747/1754. Extend both camera clip lifetimes to **1874**, terminal keyframe to **1873**.
5. Outcome becomes a **150-frame closing signature only**, global 1724–1874. Remove its old AgentClip/agent caption usage and now-unused agentBrand prop. Signature enters at outcome local 30; closing headline starts 36, completes 64, holds to 134, exits 134–150. Pass presentation brand/destination as before. Do not delete shared agent exhibits if older creative references still use them.
6. Set Teaser duration to **1874 frames / 62.47 seconds**, 1920×1080 at 30 fps. Keep the introduction untouched. Revise README/storyboard to the new live timing and disclose illustrative UI/verified Markdown fixture accurately. Update render sample frames to meaningful new reading frames (e.g. global 900, 1100, 1428, 1692, 1824) and second camera sample 1739; retain problem samples. Do not render an MP4 as part of this task.
7. Run video checks and full `pnpm check`; inspect Studio forward and backwards across all seams. Existing camera tests may exercise legacy helpers rather than live JSX: do not merely change obsolete numbers until tests pass. Add a meaningful live-edit boundary check where appropriate without introducing runtime timing abstraction.

## Acceptance and handoff

Dependencies: plans 001–003 integrated. Effort L, risk medium (global timing). Scrub global 1512 (send), 1566 (open), 1628 (download press), 1692 (result), 1724/1739/1754 (travel), 1824 and 1873 (close). Send precedes open, open precedes download, and confirmation uses the real asset. No blank chapter during camera travel, duplicate agent feature, truncated caption, or film end clipping. Check all four features at normal playback speed and effective 50% display scale.

Run source-data tests with another example identity. If it lacks downloads, require a configured example with a real download rather than inventing one. Record the chosen example and source. Ensure `git diff --name-only` shows only scoped video files and plan status updates. Deliver a short completion note identifying checks and visual review results; leave publishing/export to a separate request.

## Execution contract

Planned at commit `26721f3`, 2026-10-24. Status: TODO. Scope: video storytelling only; do not change Brandtree framework behavior or client brand/content sources. No commits, pushes, or PRs unless separately requested.

Read `apps/video/README.md`, `apps/video/src/compositions/teaser/scenes/ProblemScene.tsx`, `scenes/ProblemClips.tsx` (relative to that teaser directory), and `headlineMotion.ts` before editing. Live timing is in JSX, NOT the reference `timeline.ts`. `World.tsx` currently mounts product at global frame 652 for 508 frames; `Root.tsx` registers 1370 frames at 30 fps. Old storyboard/reference timestamps disagree with live code; use the JSX as the baseline.

The proposed edit keeps problem and product introduction unchanged, then uses product-local windows 112–352 (components), 352–592 (authoring), 592–832 (markdown), 832–1072 (sharing). Product local frame P = global frame P + 652. Each beat is eight seconds. Allow the next exhibit to enter 24 frames before its beat, with matched geometry at the boundary. The integration pass in plan 004 owns global retiming; do not independently move the camera or chapters.

Match the existing motion language: 24–28-frame entrances, 20–24-frame object transfers, six-frame hover pauses before a click, clear reading holds, and overlap between outgoing and incoming objects. Use `PointerCursor` for cursor art. Captions use `Headline`: 16 frames per word, four-frame stagger, linear entrance clock, 16-frame cubic exit. Keep upper-third captions and exhibits below; do not obscure the action. One action owns attention at a time. Use local exhibit focus transforms where needed; preserve the global camera's problem-scene choreography. Avoid full-frame flashes, decorative spins, and constant zooming.

Follow `ProblemClips.tsx`: an independent `Interactive.create()` clip owns lifetime, its child exposes named choreography controls, and `useCurrentFrame()` supplies its local clock. Place editable keyframes inline. Animation must be deterministic when seeking directly or backwards; no timers, live network fetches, real clipboard/download actions, or runtime Astro imports. React exhibits illustrate the real product. Pass required brand/content props through composition boundaries. Use `Canvas`, existing CSS tokens and source-derived assets, never inline client values. Do not modify generated JSON or generated public files by hand.

Before work: `git diff --stat 26721f3..HEAD -- apps/video` and `git status --short`. Inspect drift and preserve user changes. Expected prior-plan edits are allowed; report incompatible changes or unsupported product behavior instead of inventing it. Use the Remotion markup/interactivity skills and React guidance available in the workspace when implementing.

Verification after implementation: `pnpm --filter video check` then `pnpm check`, both exit 0. Run `pnpm --filter video dev`, select Teaser, and inspect the listed checkpoints plus forward playback and reverse seeking. Report visual results separately from automated checks. Do not export an MP4 unless requested. Add tests only for meaningful data conversion, interaction ordering or continuity invariants, following `apps/video/tests/*.test.mjs`; do not assert arbitrary layout literals. Record baseline failures separately. Update this plan's row in `plans/README.md` when done.
