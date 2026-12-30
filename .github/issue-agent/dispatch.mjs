import { appendFileSync, readFileSync, writeFileSync } from "node:fs";
import * as provider from "./promigence.mjs";
import { existing, fetchIssue, canWrite } from "./github.mjs";
import { eligible } from "./policy.mjs";
import { publish } from "./publish.mjs";
import { work } from "./runner.mjs";

async function dispatch() {
  const number = Number(process.env.ISSUE_NUMBER);
  if (!Number.isSafeInteger(number) || number < 1)
    throw new Error("Bad issue number");
  const file = process.env.RUNNER_TEMP + "/issue-result.json";
  if (process.argv[2] === "publish") {
    const { issue, base, result, patch } = JSON.parse(
      readFileSync(file, "utf8"),
    );
    if (issue.number !== number) throw new Error("Issue mismatch");
    return publish(issue, base, result, patch);
  }
  if (process.argv[2] !== "research" || !process.env.AGENT_READ_TOKEN)
    throw new Error("Expected research job");
  const issue = fetchIssue(number);
  if (!(await eligible(issue, canWrite)))
    return "Waiting for maintainer approval";
  const previous = existing(number);
  if (previous) return previous;
  if (!process.env.PROMIGENCE_API_KEY || !process.env.CODEX_AUTH_B64)
    throw new Error("Missing automation credentials");
  const output = await work(issue, provider);
  const { title, body, lastEditedAt } = issue;
  writeFileSync(
    file,
    JSON.stringify({ issue: { number, title, body, lastEditedAt }, ...output }),
    { flag: "wx" },
  );
  appendFileSync(process.env.GITHUB_OUTPUT, "ready=true\n");
  return "Ready for publication";
}

// Provider errors can contain the command, environment or untrusted output.
try {
  console.log(await dispatch());
} catch (error) {
  console.error(
    "Issue automation failed",
    error.name,
    String(error.code ?? "")
      .replace(/[^a-z0-9_-]/gi, "")
      .slice(0, 50),
  );
  process.exitCode = 1;
}
