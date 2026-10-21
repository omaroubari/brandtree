# Brandtree — From messy handoff to shared guidelines

Silent 42.33-second edit, 1920 × 1080, 30 fps (1270 frames). Example brand: Valence.
The exhibits are illustrative, frame-driven UI, rather than product recordings.

## The problem · 0–23.33 seconds

- **0–7.33s / Handoff:** the original orbit surrounds the opening headline. At frame
  110 the headline cuts and the landscape PDF appears centrally, then grows.
  Assets follow one common train path behind the cover, each adding a blank page.
  The cover glides up and left along the handoff rail over frames 208–220,
  cruising through the bend and easing gently into its bottom-left landing;
  the staggered pages follow,
  overshoot slightly and settle into a bottom-left fan. No document shadows.
- **7.33–15.33s / Finding files:** Drive enters at a fixed Y, then becomes the focus.
  The camera zoom begins with the cursor entrance at local frame 32. The cursor scrolls to Logos,
  enters Primary, takes a wrong turn into Full colour, and backs out. It then
  reaches Reversed → SVG but hesitates between `primary-reversed.svg`,
  `primary-reversed-final.svg` and `primary-reversed-final-v2.svg`.
  There is no successful selection. After the back click, the camera zooms out
  over local frames 136–160 while the search continues. The caption enters with the zoom-out at 136.
- **15.33–23.33s / Agent context:** Drive jumps behind the composer shortly before
  the PDF. The composer expands during the jump; its cover-only attachment enters on
  landing without a pause, then overshoots and settles as the circular meter fills.
  Prompt typing starts afterwards. Once typing finishes, the view zooms in
  as the agent-friendly headline enters;
  the cursor moves onto the circular context meter, pauses, then the context
  tooltip eases in with its bar already filled. A reading hold follows the zoom
  before the camera transition.

The camera moves to the product stage over frames 670–700.

## The product · 23.33–34.33 seconds

Reveal (23.33–26.33s), structure (26.33–30.33s), then sharing (30.33–34.33s). The same
guidelines panel persists as its sharing controls enter. Headlines are centred
in the upper third with illustrations below.

The camera moves to the outcome stage over frames 1000–1030.

## The outcome · 34.33–42.33 seconds

Source-derived brand data (34.33–38.33s), then closing signature (38.33–42.33s).
The final card holds to the end. No music or narration is included.

## Review and timing

`timeline.ts` owns beats and scene windows; `driveSearchMotion` owns the search
and its delayed caption. `driveSearch.ts` calculates deterministic file-browser
states. The eight-second beat overlaps the zoom-out and caption with the remaining
search, preserving the wrong turn and backtracking without a long closing pause. The first beat and composer timing
relative to its beat are unchanged.

Reading frames: 96, 426, 640, 742, 850, 958, 1084 and 1228. Search review:
284 (scroll/click), 338 (wrong variation), 350 (backtracking), 430 (uncertainty).
Camera transition checks: 685 and 1015. Use Studio's `Teaser` composition.
