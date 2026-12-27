---
"brandtree": patch
---

Give dev, build, and check separate generated Astro apps and Vite caches so checks and builds can run alongside dev without disrupting React hydration. Preview uses the build runtime. Run build once after upgrading before using preview.

Dev and check now include drafts automatically. Remove `--preview` from those commands. Build omits draft routes and preview serves the existing build.
