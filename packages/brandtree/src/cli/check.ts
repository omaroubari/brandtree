import { existsSync } from "node:fs";
import { join } from "node:path";
import { defineCommand } from "citty";

export const checkCommand = defineCommand({
  args: {
    strict: {
      type: "boolean",
      default: false,
      description: "Fail on content error diagnostics.",
    },
    isolated: {
      type: "boolean",
      default: false,
      description:
        "Force independent generation and Astro sync even when dev is ready.",
    },
  },
  meta: {
    name: "check",
    description:
      "Validate the project, including drafts, and type-check without building.",
  },
  async run({ args }) {
    process.env.NODE_ENV ??= "production";
    const root = process.cwd();
    const { check } = await import("@astrojs/check");
    const authorTsconfig = join(root, "tsconfig.json");
    const typeCheck = (outDir: string) =>
      check({
        root: outDir,
        tsconfig: existsSync(authorTsconfig)
          ? authorTsconfig
          : join(outDir, "tsconfig.json"),
        watch: false,
        minimumFailingSeverity: "error",
      });

    const ci = process.env.CI && process.env.CI !== "false";
    if (!args.isolated && !ci) {
      const { findDevRuntime } = await import("./dev-runtime.ts");
      const runtime = await findDevRuntime(root);
      if (runtime) {
        try {
          const failed = await typeCheck(runtime.outDir);
          if (runtime.current()) {
            if (failed) process.exitCode = 1;
            return;
          }
        } catch (error) {
          if (runtime.current()) throw error;
        }
        console.info("Dev changed during checking. Rechecking independently.");
      }
    }

    const { prepareProject } = await import("./prepare.ts");
    const { sync } = await import("astro");
    const project = await prepareProject({
      root,
      mode: "check",
      strict: args.strict,
    });
    await sync({ root: project.context.outDir });
    const failed = await typeCheck(project.context.outDir);
    if (failed) process.exitCode = 1;
  },
});
