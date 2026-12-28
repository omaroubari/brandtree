import { existsSync } from "node:fs";
import { join } from "node:path";
import { runCommand } from "citty";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

vi.mock("node:fs", async (importOriginal) => ({
  ...(await importOriginal<typeof import("node:fs")>()),
  existsSync: vi.fn(),
}));

vi.mock("../src/cli/dev-runtime.ts", () => ({ findDevRuntime: vi.fn() }));
vi.mock("astro", () => ({ sync: vi.fn(), build: vi.fn() }));
vi.mock("@astrojs/check", () => ({ check: vi.fn() }));
vi.mock("../src/cli/prepare.ts", () => ({ prepareProject: vi.fn() }));

import { findDevRuntime } from "../src/cli/dev-runtime.ts";
import { sync, build } from "astro";
import { check } from "@astrojs/check";
import { mainCommand } from "../src/cli/command.ts";
import { prepareProject } from "../src/cli/prepare.ts";

beforeEach(() => {
  vi.resetAllMocks();
  vi.stubEnv("NODE_ENV", undefined);
  vi.stubEnv("CI", undefined);
  process.exitCode = undefined;
  vi.mocked(prepareProject).mockResolvedValue({
    context: { outDir: "/author/.brandtree/check" },
  } as Awaited<ReturnType<typeof prepareProject>>);
});
afterEach(() => {
  process.exitCode = undefined;
  vi.unstubAllEnvs();
});

const runCheck = (...flags: string[]) =>
  runCommand(mainCommand, { rawArgs: ["check", ...flags] });

it("prepares cwd with drafts, syncs types, then checks without building", async () => {
  vi.mocked(sync).mockImplementation(async () => {
    expect(prepareProject).toHaveBeenCalledExactlyOnceWith({
      root: process.cwd(),
      mode: "check",
      strict: false,
    });
    expect(check).not.toHaveBeenCalled();
  });
  await runCheck();
  expect(sync).toHaveBeenCalledExactlyOnceWith({
    root: "/author/.brandtree/check",
  });
  expect(check).toHaveBeenCalledExactlyOnceWith({
    root: "/author/.brandtree/check",
    tsconfig: "/author/.brandtree/check/tsconfig.json",
    watch: false,
    minimumFailingSeverity: "error",
  });
  expect(build).not.toHaveBeenCalled();
});

it("returns an unsuccessful exit for type errors", async () => {
  vi.mocked(check).mockResolvedValue(true);
  await runCheck();
  expect(process.exitCode).toBe(1);
});

it("stops when preparation fails", async () => {
  vi.mocked(prepareProject).mockRejectedValue(new Error("Invalid config"));
  await expect(runCheck()).rejects.toThrow("Invalid config");
  expect(sync).not.toHaveBeenCalled();
  expect(check).not.toHaveBeenCalled();
});

it("propagates sync failures without checking", async () => {
  vi.mocked(sync).mockRejectedValue(new Error("Invalid content"));
  await expect(runCheck()).rejects.toThrow("Invalid content");
  expect(check).not.toHaveBeenCalled();
});

it("selects the author's tsconfig without merging generated coverage", async () => {
  vi.mocked(existsSync).mockReturnValue(true);
  await runCheck();
  expect(existsSync).toHaveBeenCalledWith(join(process.cwd(), "tsconfig.json"));
  expect(check).toHaveBeenCalledExactlyOnceWith(
    expect.objectContaining({ tsconfig: join(process.cwd(), "tsconfig.json") }),
  );
});

it("forces independent preparation with --isolated while forwarding strict", async () => {
  vi.mocked(prepareProject).mockResolvedValue({
    context: { outDir: "/author/.brandtree/check" },
  } as Awaited<ReturnType<typeof prepareProject>>);
  await runCheck("--strict", "--isolated");
  expect(findDevRuntime).not.toHaveBeenCalled();
  expect(prepareProject).toHaveBeenCalledExactlyOnceWith({
    root: process.cwd(),
    mode: "check",
    strict: true,
  });
  expect(sync).toHaveBeenCalledExactlyOnceWith({
    root: "/author/.brandtree/check",
  });
  expect(check).toHaveBeenCalledExactlyOnceWith(
    expect.objectContaining({
      tsconfig: "/author/.brandtree/check/tsconfig.json",
    }),
  );
});

it("always prepares an independent runtime in CI", async () => {
  vi.stubEnv("CI", "true");
  await runCheck();
  expect(findDevRuntime).not.toHaveBeenCalled();
  expect(sync).toHaveBeenCalledExactlyOnceWith({
    root: "/author/.brandtree/check",
  });
});

it("uses ready dev types read-only and preserves the type-check exit status", async () => {
  vi.mocked(findDevRuntime).mockResolvedValue({
    outDir: "/author/.brandtree/dev",
    current: () => true,
  });
  vi.mocked(check).mockResolvedValue(true);
  await runCheck("--strict");
  expect(prepareProject).not.toHaveBeenCalled();
  expect(sync).not.toHaveBeenCalled();
  expect(check).toHaveBeenCalledExactlyOnceWith(
    expect.objectContaining({
      root: "/author/.brandtree/dev",
      tsconfig: "/author/.brandtree/dev/tsconfig.json",
      watch: false,
    }),
  );
  expect(process.exitCode).toBe(1);
});

it("discards a result if dev regenerated during type checking", async () => {
  vi.mocked(findDevRuntime).mockResolvedValue({
    outDir: "/author/.brandtree/dev",
    current: () => false,
  });
  vi.mocked(check).mockResolvedValueOnce(false).mockResolvedValueOnce(true);
  await runCheck("--strict");
  expect(prepareProject).toHaveBeenCalledWith(
    expect.objectContaining({ mode: "check", strict: true }),
  );
  expect(sync).toHaveBeenCalledExactlyOnceWith({
    root: "/author/.brandtree/check",
  });
  expect(check).toHaveBeenCalledTimes(2);
  expect(process.exitCode).toBe(1);
});
