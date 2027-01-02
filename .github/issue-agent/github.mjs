import { execFileSync } from "node:child_process";
import { eligible } from "./policy.mjs";

export const repo = "omaroubari/brandtree";
const [owner, name] = repo.split("/");
export function gh(...args) {
  return ghWithToken(process.env.GH_TOKEN, ...args);
}

export function ghWithToken(token, ...args) {
  return execFileSync("gh", args, {
    env: { ...process.env, GH_TOKEN: token },
    encoding: "utf8",
    timeout: 30000,
    maxBuffer: 16 * 1024 * 1024,
  }).trim();
}

const fields = `
  number title body createdAt state lastEditedAt author{login}
  labels(first:100){nodes{name}}
  timelineItems(last:50,itemTypes:[LABELED_EVENT]){
    nodes{... on LabeledEvent{label{name} actor{login} createdAt}}
  }`;
function query(selection) {
  return JSON.parse(
    gh(
      "api",
      "graphql",
      "-f",
      `query=query {repository(owner:"${owner}",name:"${name}"){${selection}}}`,
    ),
  ).data.repository;
}

export function canWrite(login) {
  const permission = gh(
    "api",
    `repos/${repo}/collaborators/${encodeURIComponent(login)}/permission`,
    "--jq",
    ".permission",
  );
  return ["admin", "write", "maintain"].includes(permission);
}

export function fetchIssue(number) {
  if (!Number.isSafeInteger(number) || number < 1)
    throw new Error("Invalid issue");
  return query(`issue(number:${number}){${fields}}`).issue;
}

export async function recheck(issue) {
  const current = fetchIssue(issue.number);
  if (
    current.title !== issue.title ||
    current.body !== issue.body ||
    current.lastEditedAt !== issue.lastEditedAt ||
    !(await eligible(current, canWrite))
  )
    throw new Error("Issue changed or approval revoked");
}

export function existing(number) {
  const branch = `codex/issue-${number}`;
  const pr = gh(
    "pr",
    "list",
    "-R",
    repo,
    "--state",
    "all",
    "--head",
    branch,
    "--json",
    "url",
    "--jq",
    ".[0].url // empty",
  );
  if (pr) return pr;
  const marker = `<!-- brandtree-agent:${number} -->`;
  const me = "github-actions[bot]";
  return gh(
    "api",
    "--paginate",
    `repos/${repo}/issues/${number}/comments?per_page=100`,
    "--jq",
    `.[] | select(.user.login == ${JSON.stringify(me)} and (.body | startswith("${marker}"))) | .html_url`,
  );
}

export function reply(number, body) {
  return gh(
    "issue",
    "comment",
    String(number),
    "-R",
    repo,
    "--body",
    `<!-- brandtree-agent:${number} -->\n${body}`,
  );
}
