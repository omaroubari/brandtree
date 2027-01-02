import { createInterface } from "node:readline";
import { execFile } from "node:child_process";
import { promisify } from "node:util";

import { lookup, lookupTool } from "./lookup.mjs";

const execute = promisify(execFile);
const tool = {
  name: "sandbox_exec",
  description:
    "Run Bash in the disposable Brandtree checkout. Each call starts in /work/brandtree. Use for all file reads, edits and checks. Limit output to 24k characters.",
  inputSchema: {
    type: "object",
    properties: { script: { type: "string" } },
    required: ["script"],
    additionalProperties: false,
  },
};
for await (const line of createInterface({ input: process.stdin })) {
  const { id, method, params } = JSON.parse(line);
  if (id === undefined) continue;
  const send = (data) =>
    console.log(JSON.stringify({ jsonrpc: "2.0", id, ...data }));
  if (method === "initialize")
    send({
      result: {
        protocolVersion: params.protocolVersion,
        capabilities: { tools: {} },
        serverInfo: { name: "brandtree", version: "1" },
      },
    });
  else if (method === "tools/list")
    send({ result: { tools: [tool, lookupTool] } });
  else if (method === "tools/call" && params.name === lookupTool.name) {
    try {
      const text = await lookup(params.arguments);
      send({ result: { content: [{ type: "text", text }] } });
    } catch {
      send({
        result: {
          isError: true,
          content: [
            {
              type: "text",
              text: "GitHub lookup failed. Check operation and arguments.",
            },
          ],
        },
      });
    }
  } else if (method === "ping") send({ result: {} });
  else if (
    method === "tools/call" &&
    params.name === tool.name &&
    typeof params.arguments?.script === "string"
  ) {
    try {
      const { stdout, stderr } = await execute(
        "runuser",
        // MCP requests have no interactive stdin. A live pipe makes rg wait for input.
        [
          "-u",
          "worker",
          "--",
          "bash",
          "-c",
          "exec </dev/null\n" + params.arguments.script,
        ],
        {
          cwd: "/work/brandtree",
          env: { PATH: process.env.PATH, HOME: "/home/worker" },
          timeout: 540000,
          maxBuffer: 4000000,
        },
      );
      const output = stdout + stderr;
      send({
        result: {
          content: [{ type: "text", text: output.slice(-24000) || "Success" }],
        },
      });
    } catch (error) {
      send({
        result: {
          isError: true,
          content: [
            {
              type: "text",
              text:
                (error.stdout + error.stderr).slice(-12000) ||
                "Remote command failed: " + error.code,
            },
          ],
        },
      });
    }
  } else send({ error: { code: -32601, message: "Unsupported method" } });
}
