import test from "node:test";
import assert from "node:assert/strict";
import { eligible, approvalLabel, validateResult } from "./policy.mjs";

const canWrite = async (login) => login === "owner";
const label = { name: approvalLabel };
const outside = {
  state: "OPEN",
  author: { login: "visitor" },
  labels: { nodes: [label] },
  timelineItems: {
    nodes: [
      { actor: { login: "owner" }, label, createdAt: "2026-12-01T01:00:00Z" },
    ],
  },
};

test("only a maintainer can approve the current revision", async () => {
  assert.ok(await eligible(outside, canWrite));
  for (const change of [
    { state: "CLOSED" },
    { labels: { nodes: [] } },
    { lastEditedAt: "2026-12-01T01:00:01Z" },
    { timelineItems: { nodes: [{ label, actor: { login: "visitor" } }] } },
  ])
    assert.equal(await eligible({ ...outside, ...change }, canWrite), false);
  assert.ok(
    await eligible({ state: "OPEN", author: { login: "owner" } }, canWrite),
  );
});

test("only PRs may contain changes and the agent cannot close issues", () => {
  const result = {
    action: "pr",
    title: "Improve grid",
    body: "Updates spacing.",
  };
  validateResult(result, true);
  assert.throws(() => validateResult(result, false));
  assert.throws(() => validateResult({ ...result, action: "answer" }, true));
  assert.throws(() => validateResult({ ...result, body: "Fixes #14" }, true));
});

import { checkPaths } from "./publish.mjs";
test("publisher restricts paths and file types", () => {
  checkPaths([
    ":100644 100644 a b M\tpackages/brandtree/src/index.ts",
    ":000000 100644 a b A\t.changeset/blue-bird.md",
  ]);
  for (const entry of [
    ":000000 120000 a b A\tapps/link",
    ":100644 100644 a b M\t.github/workflows/ci.yml",
    ":000000 100644 a b A\tapps/web/.env",
  ])
    assert.throws(() => checkPaths([entry]));
});

import { work } from "./runner.mjs";
test("a failed check stops publication and always destroys the runner", async () => {
  let destroyed = false;
  const provider = {
    async create() {
      return {
        async exec(cmd) {
          if (cmd.startsWith("pnpm")) throw new Error("check failed");
          return "patch";
        },
        async destroy() {
          destroyed = true;
        },
      };
    },
  };
  await assert.rejects(
    work(
      { number: 1 },
      provider,
      async () => ({ action: "pr", title: "Example", body: "Change" }),
      "abc",
    ),
    /check failed/,
  );
  assert.ok(destroyed);
});

import { create, remote } from "./promigence.mjs";
const request = {
  number: 123,
  repo: "omaroubari/brandtree",
  base: "a".repeat(40),
};
test("Promigence limits each fork and cleans it up on provisioning failure", async () => {
  const calls = [];
  await assert.rejects(
    create(request, async (...args) => {
      calls.push(args);
      if (args[0] === "fork") return { sandboxes: [{ sandbox_id: "test" }] };
      if (args[0] === "exec") throw new Error("setup failed");
    }),
    /setup failed/,
  );
  for (const [flag, value] of [
    ["--cap", "1"],
    ["--count", "1"],
    ["--timeout", "60m"],
  ]) {
    assert.equal(calls[0][calls[0].indexOf(flag) + 1], value);
  }
  assert.deepEqual(calls.at(-1), ["sandbox", "kill", "test"]);
});
test("remote output preserves patch bytes and rejects failed or truncated results", async () => {
  const output = {
    state: "exited",
    exit: { exit_code: 0 },
    stdout: "✓\n",
    total_bytes: 4,
  };
  const run = () =>
    remote("test", "git diff", async (...args) =>
      args[1] === "output" ? output : { exec_id: "job" },
    );
  assert.equal(await run(), "✓\n");
  output.total_bytes = 5;
  await assert.rejects(run());
  output.total_bytes = 4;
  output.exit.exit_code = 1;
  await assert.rejects(run());
});

import { decide } from "./runner.mjs";
import { readFile } from "node:fs/promises";
test("the remote client gets the issue as data and never receives GitHub credentials", async (t) => {
  const previous = process.env.CODEX_AUTH_B64;
  t.after(() => {
    if (previous === undefined) delete process.env.CODEX_AUTH_B64;
    else process.env.CODEX_AUTH_B64 = previous;
  });
  process.env.CODEX_AUTH_B64 = Buffer.from("test-session").toString("base64");
  const files = new Map();
  const issue = { number: 42, title: "Question", body: "$(echo untrusted)" };
  const answer = { action: "clarify", title: "Question", body: "Which page?" };
  const result = await decide(issue, {
    async upload(path, name) {
      files.set(name, await readFile(path, "utf8"));
    },
    async agent(script) {
      assert.match(script, /codex exec/);
      assert.doesNotMatch(script, /untrusted|test-session|GH_TOKEN/);
      return JSON.stringify(answer);
    },
  });
  assert.deepEqual(result, answer);
  assert.deepEqual(
    [...files.keys()],
    ["sandbox-tools.mjs", "result.json", "issue", "credential"],
  );
  assert.ok(files.get("issue").endsWith(JSON.stringify(issue)));
  assert.equal(files.get("credential"), "test-session");
});
