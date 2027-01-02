import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { existing, ghWithToken, recheck, repo, reply } from "./github.mjs";
import { validateResult } from "./policy.mjs";

export function checkPaths(entries) {
  if (!entries.length || entries.length > 100)
    throw new Error("Unexpected diff size");
  for (const entry of entries) {
    const [metadata, path] = entry.split("\t");
    if (
      !/^:(100644|100755|000000) (100644|000000) /.test(metadata) ||
      !/^(apps\/|packages\/|docs\/|\.changeset\/[\w-]+\.md$|README\.md$)/.test(
        path,
      ) ||
      /(^|\/)\.|[\r\n]/.test(path.replace(/^\.changeset\//, ""))
    )
      throw new Error("Patch requires manual review");
  }
}

export async function publish(issue, base, result, patch) {
  validateResult(result, Boolean(patch));
  const { number } = issue;
  const previous = existing(number);
  if (previous) return previous;
  await recheck(issue);
  if (!patch) return reply(number, result.body);
  // PRs opened with GITHUB_TOKEN require manual approval to run CI.
  const token = process.env.PR_TOKEN;
  if (!token) throw new Error("Missing PR token");
  const cwd = mkdtempSync(join(tmpdir(), "brandtree-publish-"));
  const git = (args, input) =>
    execFileSync("git", args, {
      cwd,
      env: { ...process.env, GH_TOKEN: token },
      input,
      encoding: "utf8",
      timeout: 120000,
    });
  try {
    const branch = `codex/issue-${number}`;
    git([
      "clone",
      "--depth=1",
      "--no-checkout",
      "--branch",
      "main",
      `https://github.com/${repo}.git`,
      ".",
    ]);
    if (git(["rev-parse", "HEAD"]).trim() !== base)
      throw new Error("Base changed, rerun against main");
    git(["read-tree", "HEAD"]);
    git(["apply", "--cached", "--whitespace=error", "-"], patch);
    checkPaths(
      git(["diff", "--cached", "--no-renames", "--raw", "-z"])
        .trimEnd()
        .split("\0")
        .slice(0, -1)
        .reduce((out, item, i) => {
          if (i % 2) out[out.length - 1] += "\t" + item;
          else out.push(item);
          return out;
        }, []),
    );
    git([
      "-c",
      "user.name=github-actions[bot]",
      "-c",
      "user.email=41898282+github-actions[bot]@users.noreply.github.com",
      "commit",
      "-m",
      result.title,
    ]);
    await recheck(issue);
    git([
      "-c",
      "credential.helper=",
      "-c",
      "credential.helper=!gh auth git-credential",
      "push",
      "origin",
      `HEAD:refs/heads/${branch}`,
    ]);
    const url = ghWithToken(
      token,
      "pr",
      "create",
      "-R",
      repo,
      "--base",
      "main",
      "--head",
      branch,
      "--title",
      result.title,
      "--body",
      `${result.body}\n\nCloses #${number}`,
    );
    ghWithToken(
      token,
      "pr",
      "merge",
      url,
      "--auto",
      "--merge",
      "--match-head-commit",
      git(["rev-parse", "HEAD"]).trim(),
    );
    return url;
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
}
