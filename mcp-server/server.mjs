/**
 * DriftLens MCP server — the same four tools as the Forge rovo:mcp module,
 * exposed as a standard MCP server (JSON-RPC 2.0, protocol 2024-11-05)
 * over stdio and over HTTP POST /mcp.
 *
 * Usage:
 *   node server.mjs            # stdio (for Claude Code, Cursor, Rovo, etc.)
 *   node server.mjs --http 8787 # HTTP on localhost:8787
 *
 * Tools run against the built-in sample sprint by default. Pass a `snapshot`
 * argument (same shape as core/sampleData.mjs) to analyse your own sprint.
 * No network, no keys, no state — every call is pure computation.
 */
import http from "node:http";
import { runTool, sampleSnapshot, TOOL_NAMES } from "../core/index.mjs";

export const SERVER_NAME = "driftlens";
export const SERVER_VERSION = "0.1.0";
export const PROTOCOL_VERSION = "2024-11-05";

const TOOL_DEFS = [
  {
    name: "sprint_drift_report",
    description:
      "Score a Jira sprint 0-100 for drift: scope creep, pace gap, unestimated work and churn. Returns the score, verdict and findings.",
    inputSchema: {
      type: "object",
      properties: {
        asOf: { type: "string", description: "YYYY-MM-DD date to evaluate as 'today'. Defaults to the snapshot date." },
        snapshot: { type: "object", description: "Optional sprint snapshot (sprint + issues). Defaults to the built-in Falcon Sprint 24 sample." },
      },
      additionalProperties: false,
    },
  },
  {
    name: "stale_work_audit",
    description:
      "List open Jira issues gone quiet (no update in >7 days, >14 very stale), blocked issues oldest first, and unassigned work.",
    inputSchema: {
      type: "object",
      properties: {
        staleDays: { type: "number", description: "Days without an update before an issue counts as stale. Default 7." },
        veryStaleDays: { type: "number", description: "Days without an update before an issue counts as very stale. Default 14." },
        snapshot: { type: "object", description: "Optional sprint snapshot. Defaults to the built-in sample." },
      },
      additionalProperties: false,
    },
  },
  {
    name: "focus_overload_check",
    description:
      "Check who is overloaded: work-in-progress per assignee, projects split across, and the bus factor of in-progress work.",
    inputSchema: {
      type: "object",
      properties: {
        wipLimit: { type: "number", description: "Max in-progress issues per person before flagging overload. Default 4." },
        projectLimit: { type: "number", description: "Max projects per person before flagging context-switching. Default 2." },
        snapshot: { type: "object", description: "Optional sprint snapshot. Defaults to the built-in sample." },
      },
      additionalProperties: false,
    },
  },
  {
    name: "ship_readiness_brief",
    description:
      "One Markdown ship-readiness brief for the sprint: verdict, drift/stale/focus summary and a top-5 action checklist.",
    inputSchema: {
      type: "object",
      properties: {
        snapshot: { type: "object", description: "Optional sprint snapshot. Defaults to the built-in sample." },
      },
      additionalProperties: false,
    },
  },
];

function textResult(obj) {
  return { content: [{ type: "text", text: JSON.stringify(obj, null, 2) }] };
}

function errorResult(message) {
  return { content: [{ type: "text", text: `Error: ${message}` }], isError: true };
}

export function handleRequest(req) {
  if (!req || typeof req !== "object" || req.jsonrpc !== "2.0") {
    return { jsonrpc: "2.0", id: req?.id ?? null, error: { code: -32600, message: "Invalid Request: expected JSON-RPC 2.0" } };
  }
  const { id, method, params } = req;
  // Notifications have no id — no response.
  const respond = (result) => (id === undefined ? null : { jsonrpc: "2.0", id, result });
  const fail = (code, message) => (id === undefined ? null : { jsonrpc: "2.0", id, error: { code, message } });

  try {
    switch (method) {
      case "initialize":
        return respond({
          protocolVersion: PROTOCOL_VERSION,
          capabilities: { tools: {} },
          serverInfo: { name: SERVER_NAME, version: SERVER_VERSION },
        });
      case "ping":
        return respond({});
      case "tools/list":
        return respond({ tools: TOOL_DEFS });
      case "tools/call": {
        const name = params?.name;
        const args = params?.arguments ?? {};
        if (!TOOL_NAMES.includes(name)) return fail(-32602, `Unknown tool: ${name}`);
        const snapshot = args.snapshot ?? sampleSnapshot;
        const result = runTool(name, snapshot, args);
        return respond(textResult(result));
      }
      default:
        if (method.startsWith("notifications/")) return null;
        return fail(-32601, `Method not found: ${method}`);
    }
  } catch (err) {
    if (method === "tools/call") {
      return respond(errorResult(err.message));
    }
    return fail(-32603, err.message);
  }
}

/** Run one stdio session: read newline-delimited JSON, write responses. */
export function runStdio(input = process.stdin, output = process.stdout) {
  let buffer = "";
  input.setEncoding("utf8");
  input.on("data", (chunk) => {
    buffer += chunk;
    let idx;
    while ((idx = buffer.indexOf("\n")) >= 0) {
      const line = buffer.slice(0, idx).trim();
      buffer = buffer.slice(idx + 1);
      if (!line) continue;
      let req;
      try {
        req = JSON.parse(line);
      } catch {
        output.write(JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }) + "\n");
        continue;
      }
      const res = handleRequest(req);
      if (res) output.write(JSON.stringify(res) + "\n");
    }
  });
}

/** Start the HTTP server. Returns the server; port 0 picks a free port. */
export function startHttp(port = 8787) {
  const server = http.createServer((req, res) => {
    if (req.method === "GET" && req.url === "/health") {
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify({ ok: true, server: SERVER_NAME, version: SERVER_VERSION, tools: TOOL_NAMES }));
      return;
    }
    if (req.method !== "POST" || req.url !== "/mcp") {
      res.writeHead(404, { "content-type": "application/json" });
      res.end(JSON.stringify({ error: "POST /mcp for JSON-RPC, GET /health for status" }));
      return;
    }
    let body = "";
    req.on("data", (c) => (body += c));
    req.on("end", () => {
      let parsed;
      try {
        parsed = JSON.parse(body);
      } catch {
        res.writeHead(400, { "content-type": "application/json" });
        res.end(JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }));
        return;
      }
      const out = Array.isArray(parsed) ? parsed.map(handleRequest).filter(Boolean) : handleRequest(parsed);
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify(out ?? {}));
    });
  });
  return new Promise((resolve) => server.listen(port, "127.0.0.1", () => resolve(server)));
}

// Only start a server when run directly (not when imported by tests).
if (process.argv[1]?.endsWith("server.mjs")) {
  const httpIdx = process.argv.indexOf("--http");
  if (httpIdx >= 0) {
    const port = Number(process.argv[httpIdx + 1] || 8787);
    startHttp(port).then((server) => {
      console.error(`DriftLens MCP listening on http://127.0.0.1:${server.address().port}/mcp`);
    });
  } else {
    runStdio();
  }
}
