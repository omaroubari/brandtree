import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { setTimeout as delay } from "node:timers/promises";

const execute = promisify(execFile);
const snapshot = "snap_f29dcd6288d3ebf7b6ae4548"; // public runner, Node 24
const root = "/work/brandtree";

export async function cli(...args) {
  const separator = args.indexOf("--");
  args.splice(separator < 0 ? args.length : separator, 0, "--json");
  const { stdout } = await execute(
    "pnpm",
    ["dlx", "promigence@0.1.0-beta.27", ...args],
    {
      timeout: 120000,
      maxBuffer: 40 * 1024 * 1024,
      cwd: process.env.HOME,
    },
  ).catch((error) => {
    if (!error.stdout) throw error;
    return error;
  });
  const response = JSON.parse(stdout);
  if (!response.ok || (response.exit_code != null && response.exit_code !== 0))
    throw Object.assign(
      new Error(response.error?.message || "Promigence failed"),
      { code: response.error?.code, response },
    );
  return response;
}

export async function remote(id, script, call = cli, minutes = 9) {
  const { exec_id } = await call(
    "exec",
    "--sandbox",
    id,
    "--background",
    "--timeout",
    `${minutes}m`,
    "--",
    "bash",
    "-c",
    `cd ${root} && ( ${script}\n) 2>&1`,
  );
  const deadline = Date.now() + minutes * 60000 + 20000;
  while (Date.now() < deadline) {
    const out = await call("exec", "output", exec_id, "--sandbox", id);
    if (out.state === "running") {
      await delay(minutes > 9 ? 10000 : 2500);
      continue;
    }
    const output = out.stdout ?? "";
    if (
      out.state !== "exited" ||
      out.exit?.exit_code !== 0 ||
      out.exit.truncated ||
      Buffer.byteLength(output) !== (out.total_bytes ?? out.bytes)
    )
      throw Object.assign(
        new Error("Remote command failed or output incomplete"),
        { code: out.exit?.exit_code, output: out.stdout?.slice(-8000) },
      );
    return output;
  }
  throw new Error("Sandbox command timed out");
}

export async function create({ number, repo, base }, call = cli) {
  if (
    repo !== "omaroubari/brandtree" ||
    !Number.isSafeInteger(number) ||
    !/^[0-9a-f]{40}$/.test(base)
  )
    throw new Error("Invalid checkout");
  let id;
  try {
    const run = await call(
      "fork",
      "--snapshot",
      snapshot,
      "--count",
      "1",
      "--cap",
      "1",
      "--timeout",
      "60m",
      "--label",
      "issue=" + number,
    );
    id = run.sandboxes[0].sandbox_id;
    await call("exec", "--sandbox", id, "--", "mkdir", "-p", root);
    await remote(
      id,
      `set -eu
if ! command -v gh >/dev/null; then apt-get update -qq && apt-get install -y -qq gh; fi
gh --version
# The MDX consumer tests launch Playwright with channel "chrome".
(
if ! test -x /opt/google/chrome/chrome; then
  cd /root
  curl -fsSL --retry 2 https://dl.google.com/linux/direct/google-chrome-stable_current_amd64.deb -o chrome.deb
  apt-get update -qq
  DEBIAN_FRONTEND=noninteractive apt-get install -y -qq ./chrome.deb
fi
/opt/google/chrome/chrome --version
) > /dev/null
useradd -m -s /bin/bash worker
chown worker:worker ${root}
mkdir -m 700 /root/agent
npm install -g pnpm@11.18.0 @openai/codex@0.179.0 --no-fund`,
      call,
    );
    const exec = (script) =>
      remote(
        id,
        `runuser -u worker -- bash -se <<'BRANDTREE_SCRIPT'
${script}
BRANDTREE_SCRIPT`,
        call,
      );
    await exec(`git init -q
git remote add origin https://github.com/${repo}.git
git fetch -q --depth=1 origin ${base}
git checkout -q --detach FETCH_HEAD
pnpm install --frozen-lockfile > /home/worker/install.log 2>&1`);
    return {
      exec,
      upload: (src, name) =>
        call("files", "put", "--sandbox", id, src, "/root/agent/" + name),
      agent: (script) => remote(id, script, call, 38),
      destroy: () => call("sandbox", "kill", id),
    };
  } catch (error) {
    id ??= error.response?.sandboxes?.[0]?.sandbox_id;
    if (id) await call("sandbox", "kill", id);
    throw error;
  }
}
