# Product scene execution plans

Prepared at `26721f3` on 2026-10-24 using the improve planning workflow. Implementation progress is tracked below. User-selected scope: four product features, matching the problem scene's timing and choreography.

Execute sequentially: the same page, palette and URL carry across the beats. Each file is self-contained. Shared source/projection files make concurrent implementation prone to conflicts. No agents have been dispatched.

- [001 — Built-in brand components](001-product-components.md) — DONE; connected technical grid, camera close-up/reveal, looping exhibit micro-animations, copy feedback and retained-swatch handoff verified. Global camera retiming remains with 004.
- [002 — TypeScript config and MDX authoring](002-product-authoring.md) — TODO; depends on 001.
- [003 — Semantic Markdown endpoint](003-product-markdown.md) — PARTIAL; the user-requested component/Markdown comparison is implemented immediately after 001. The original URL-switch story is deferred.
- [004 — Link sharing, downloads and final integration](004-product-sharing.md) — TODO; depends on 001–003.

## Editorial decisions

Keep the problem and introduction, including the 36-frame hold after the intro’s
final word. The grid cut is global 784. The camera now drifts
from 1.213× to 0.96× continuously over global 784–920, starting at the grid center
and staying centered. The caption and copy action happen during that drift.
The 5×5 grid uses 720×480 cells and shared 72px padding, with a fixed 79.17%
scene scale preserving its previous on-screen framing. Camera zoom remains at
0.96× during the Markdown handoff instead of zooming back in.

**Latest user override:** replace guideline-page assembly and authoring docking
with a transition that carries the selected swatch into a side-by-side semantic
Markdown comparison. It runs over global 920–956; the right panel enters at 932.
The new caption enters 960, completes 1008 and exits 1084–1100. Outcome travel
moves to 1100–1130; the current partial film is 1370 frames (45.67 seconds).
The swatch/Markdown panels persist until the product chapter ends at 1160.

This changes the story order. Original authoring, URL-switch and sharing windows
are no longer authoritative and must be replanned before those tasks execute.
Plan 003’s component-comparison portion is implemented; its address-bar sequence
is deferred. The existing outcome remains in place after the new comparison.

Use a real palette-copy interaction to prove interactivity; supporting logo clearspace and type specimens demonstrate breadth without inventing controls. Show config then MDX beside its generated page, with one motivated wipe. Demonstrate the actual Markdown response rather than the current JSON excerpt. Show a simulated shared link, opened page and real configured asset download.

## Deliberately excluded

No new product features, pricing, theme/language showcase, agent-chat simulation, or invented download packs. No framework audit, implementation, export, deployment, or publishing in this planning task. The inspected scope was the video scene architecture and the product sources necessary to make these demonstrations accurate.

## Verification policy

Executors run `pnpm --filter video check` and `pnpm check` after implementation, plus the visual checks in each brief. This planning-only change is checked for file scope and whitespace; code/build tests are not evidence of the future implementation. Update TODO to IN PROGRESS, DONE, or BLOCKED with a reason as work lands.
