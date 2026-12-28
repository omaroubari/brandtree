import { readFile, stat } from "node:fs/promises";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { buildRuntimeData } from "../astro/build-runtime-data.ts";
import { commandRuntime, resolveRuntimeDir } from "../core/project.ts";
import { scanProject } from "../core/project-tree.ts";
import { readRuntimeStatus } from "./dev-lock.ts";

export async function findDevRuntime(root: string) {
  const parent = resolveRuntimeDir(root);
  let status = readRuntimeStatus(parent);
  // Allow a debounced save to finish, but never depend on dev making progress.
  for (
    let attempt = 0;
    status?.state === "pending" && attempt < 20;
    attempt++
  ) {
    await delay(50);
    status = readRuntimeStatus(parent);
  }
  if (status?.state !== "ready") return;
  const revision = status.revision;
  const current = () => {
    const latest = readRuntimeStatus(parent);
    return latest?.state === "ready" && latest.revision === revision;
  };
  const outDir = resolveRuntimeDir(root, commandRuntime("dev"));
  try {
    // A save can precede its watcher event. Validate the authored inputs even
    // on a cache hit. Let normal preparation handle all diagnostics and strictness.
    const project = await scanProject(root, { mode: "check" });
    if (project.diagnostics.length || project.droppedPages) return;
    const data = await readFile(
      join(outDir, "src/generated/data.json"),
      "utf8",
    );
    if (data !== buildRuntimeData(project)) return;
    const required = [
      "astro.config.mjs",
      "tsconfig.json",
      "src/generated/og-assets.json",
      "src/env.d.ts",
      "src/middleware.ts",
      "src/content.config.ts",
      "src/pages/[...slug].astro",
      "src/pages/[...slug].md.ts",
      "src/pages/og/[...slug].png.ts",
      "src/pages/[...base]/index.astro",
      ".astro/types.d.ts",
      ".astro/content.d.ts",
      ".astro/fonts.d.ts",
    ];
    const files = await Promise.all(
      required.map((file) => stat(join(outDir, file))),
    );
    if (files.every((file) => file.isFile() && file.size > 0) && current())
      return { outDir, current };
  } catch {
    // Fall back if scanning fails or a generated file disappears.
  }
}
