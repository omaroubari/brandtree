import * as provider from "./promigence.mjs";
import { existing, fetchIssue, canWrite } from "./github.mjs";
import { eligible } from "./policy.mjs";
import { publish } from "./publish.mjs";
import { work } from "./runner.mjs";

async function dispatch() {
  const number = Number(process.env.ISSUE_NUMBER);
  const issue = fetchIssue(number);
  if (!(await eligible(issue, canWrite)))
    return "Waiting for maintainer approval";
  const previous = existing(number);
  if (previous) return previous;
  if (!process.env.PROMIGENCE_API_KEY || !process.env.CODEX_AUTH_B64)
    throw new Error("Missing automation credentials");
  const { base, result, patch } = await work(issue, provider);
  return publish(issue, base, result, patch);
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
