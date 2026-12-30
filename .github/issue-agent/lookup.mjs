import { execFile } from "node:child_process";
import { readFile } from "node:fs/promises";
import { promisify } from "node:util";

const execute = promisify(execFile);
export const lookupTool = {
  name: "github_read",
  description:
    "Read omaroubari/brandtree via gh. Search open and closed issues or PRs by query, view one with comments by number, or read a PR diff.",
  inputSchema: {
    type: "object",
    properties: {
      operation: {
        type: "string",
        enum: ["issues", "prs", "issue", "pr", "diff"],
      },
      query: { type: "string" },
      number: { type: "integer", minimum: 1 },
    },
    required: ["operation"],
    additionalProperties: false,
  },
};

export function ghArgs({ operation, query, number }) {
  const repo = ["--repo", "omaroubari/brandtree"];
  if (operation === "issues" || operation === "prs") {
    if (typeof query !== "string" || !query.trim() || query.length > 256)
      throw new Error("Expected a search query");
    return [
      operation === "issues" ? "issue" : "pr",
      "list",
      ...repo,
      "--state",
      "all",
      "--limit",
      "20",
      "--search=" + query,
      "--json",
      "number,title,state,url",
    ];
  }
  if (!Number.isSafeInteger(number) || number < 1)
    throw new Error("Expected a positive number");
  if (operation === "diff") return ["pr", "diff", String(number), ...repo];
  if (operation !== "issue" && operation !== "pr")
    throw new Error("Unsupported GitHub operation");
  return [
    operation,
    "view",
    String(number),
    ...repo,
    "--json",
    "number,title,state,url,body,comments" +
      (operation === "pr" ? ",reviews,headRefName,baseRefName" : ""),
  ];
}

export async function lookup(input) {
  const args = ghArgs(input);
  const { stdout } = await execute("gh", args, {
    cwd: "/root/agent",
    timeout: 45000,
    maxBuffer: 8000000,
    env: {
      PATH: process.env.PATH,
      HOME: "/root",
      GH_PROMPT_DISABLED: "1",
      GH_TOKEN: (await readFile("/root/agent/github-read", "utf8")).trim(),
    },
  });
  return stdout.length > 24000
    ? stdout.slice(0, 24000) + "\n[truncated]"
    : stdout;
}
