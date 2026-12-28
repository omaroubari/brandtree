import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import type { TestProject } from "vitest/node";

declare module "vitest" {
  interface ProvidedContext {
    brandtreeTarball: string;
  }
}

export default function setup(project: TestProject) {
  const cwd = fileURLToPath(new URL("../", import.meta.url));
  execFileSync(process.execPath, ["scripts/build.mjs"], {
    cwd,
    stdio: "inherit",
  });

  const directory = mkdtempSync(join(tmpdir(), "brandtree-pack-"));
  const cleanup = () => rmSync(directory, { recursive: true, force: true });
  try {
    // The build above already prepared dist. Skip prepack's second build.
    const archive = execFileSync(
      "npm",
      ["pack", "--ignore-scripts", "--silent", "--pack-destination", directory],
      { cwd, encoding: "utf8" },
    ).trim();
    project.provide("brandtreeTarball", join(directory, archive));
    return cleanup;
  } catch (error) {
    cleanup();
    throw error;
  }
}
