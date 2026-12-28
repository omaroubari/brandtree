import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, it } from "vitest";
import { acquireDevLock } from "../src/cli/dev-lock.ts";
import { findDevRuntime } from "../src/cli/dev-runtime.ts";
import { scanProject } from "../src/core/project-tree.ts";
import { generateRuntime } from "../src/astro/generate.ts";
import { applyPlan, buildPlan } from "../src/cli/init/scaffold.ts";

it("reuses only the current successful generation of a live session", async ({
  onTestFinished,
}) => {
  const root = await mkdtemp(join(tmpdir(), "brandtree-reuse-"));
  onTestFinished(() => rm(root, { recursive: true, force: true }));
  await applyPlan(
    root,
    await buildPlan(root, {
      directory: ".",
      title: "Test",
      packageManager: "pnpm",
    }),
    { info() {}, success() {} },
  );
  const project = await scanProject(root, { mode: "dev" });
  const { outDir } = project.context;
  const lock = acquireDevLock(join(root, ".brandtree"), 4321);
  await generateRuntime(project);
  lock.publish("ready");
  expect(await findDevRuntime(root)).toBeUndefined();
  await mkdir(join(outDir, ".astro"), { recursive: true });
  for (const name of ["content", "types", "fonts"]) {
    await writeFile(join(outDir, ".astro", name + ".d.ts"), "export {};");
  }

  lock.publish("pending");
  const waiting = findDevRuntime(root);
  lock.publish("ready");
  const runtime = await waiting;
  expect(runtime?.outDir).toBe(outDir);
  expect(runtime?.current()).toBe(true);
  lock.publish("pending");
  lock.publish("ready");
  expect(runtime?.current()).toBe(false);

  // A save can precede notification from the watcher.
  await writeFile(join(root, "content/04-new.mdx"), "# New page");
  expect(await findDevRuntime(root)).toBeUndefined();
  await rm(join(root, "content/04-new.mdx"));
  lock.publish("failed");
  expect(await findDevRuntime(root)).toBeUndefined();
  lock.publish("ready");
  expect(await findDevRuntime(root)).toBeDefined();
  lock.release();
  expect(await findDevRuntime(root)).toBeUndefined();
});
