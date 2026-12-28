---
"brandtree": patch
---

Keep build and check writes separate from dev to prevent React hydration failures. Check reuses current dev files and types read-only. Use `check --isolated` to force independent generation. Preview uses the build runtime. Run build once after upgrading before using preview.

Dev and check now include drafts automatically. Remove `--preview` from those commands. Build omits draft routes and preview serves the existing build.
