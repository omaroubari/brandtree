import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { gh, repo } from "./github.mjs";
import { validateResult } from "./policy.mjs";

export async function decide({ number, title, body }, runner) {
  const dir = await mkdtemp(join(tmpdir(), "brandtree-"));
  try {
    const prompt = await readFile(
      join(import.meta.dirname, "prompt.md"),
      "utf8",
    );
    await writeFile(
      join(dir, "issue"),
      prompt + "\n" + JSON.stringify({ number, title, body }),
    );
    await writeFile(
      join(dir, "credential"),
      Buffer.from(process.env.CODEX_AUTH_B64, "base64"),
      { mode: 0o600 },
    );
    await writeFile(join(dir, "github-read"), process.env.AGENT_READ_TOKEN, {
      mode: 0o600,
    });
    for (const name of ["sandbox-tools.mjs", "lookup.mjs", "result.json"])
      await runner.upload(join(import.meta.dirname, name), name);
    for (const name of ["issue", "credential", "github-read"])
      await runner.upload(join(dir, name), name);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }

  // Only this trusted process reads the token. All model commands execute
  // through the fixed tool as an unprivileged user in the checkout.
  const result = await runner.agent(`set -eu
cd /root/agent
export CODEX_HOME=/root/agent/codex
mkdir -m 700 "$CODEX_HOME"
install -m 600 credential "$CODEX_HOME/auth.json"
codex login status >login.log 2>&1
codex exec --ephemeral --ignore-user-config --ignore-rules --skip-git-repo-check \\
  --sandbox read-only --disable shell_tool --disable unified_exec --no-subagents \\
  -c 'mcp_servers.runner={command="node",args=["/root/agent/sandbox-tools.mjs"],required=true,default_tools_approval_mode="approve",tool_timeout_sec=600}' \\
  --output-schema result.json -o answer - < issue >codex.log 2>&1
cat answer`);
  return JSON.parse(result);
}

export async function work(
  issue,
  provider,
  agent = decide,
  base = gh("api", `repos/${repo}/commits/main`, "--jq", ".sha"),
) {
  console.info("Provisioning issue sandbox");
  const runner = await provider.create({ number: issue.number, repo, base });
  try {
    console.info("Running Codex");
    const result = await agent(issue, runner);
    console.info("Collecting patch and validating response");
    const patch = await runner.exec(
      "git add -A && git diff --cached --binary " + base,
    );
    validateResult(result, Boolean(patch));
    if (patch) {
      for (const command of [
        "pnpm check",
        "pnpm test",
        "pnpm --filter brandtree exec npm pack --dry-run",
      ]) {
        console.info("Verifying", command);
        await runner.exec(command);
      }
      console.info("Checking for unexpected changes after verification");
      if (
        patch !==
        (await runner.exec("git add -A && git diff --cached --binary " + base))
      )
        throw new Error("Verification changed the patch");
    }
    return { base, result, patch };
  } finally {
    await runner.destroy();
  }
}
