/**
 * DriftLens MCP server tests — real JSON-RPC over stdio and HTTP.
 * Run: node --test tests/mcp.test.mjs
 */
import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { handleRequest, startHttp, PROTOCOL_VERSION } from "../mcp-server/server.mjs";

test("handleRequest: initialize / ping / tools/list", () => {
  const init = handleRequest({ jsonrpc: "2.0", id: 1, method: "initialize", params: {} });
  assert.equal(init.result.protocolVersion, PROTOCOL_VERSION);
  assert.equal(init.result.serverInfo.name, "driftlens");
  assert.equal(handleRequest({ jsonrpc: "2.0", id: 2, method: "ping" }).result !== undefined, true);
  const list = handleRequest({ jsonrpc: "2.0", id: 3, method: "tools/list" });
  assert.deepEqual(
    list.result.tools.map((t) => t.name),
    ["sprint_drift_report", "stale_work_audit", "focus_overload_check", "ship_readiness_brief"],
  );
  for (const tool of list.result.tools) {
    assert.equal(tool.inputSchema.type, "object");
  }
});

test("handleRequest: tools/call returns real analysis; unknown tool is a JSON-RPC error", () => {
  const call = handleRequest({
    jsonrpc: "2.0",
    id: 4,
    method: "tools/call",
    params: { name: "sprint_drift_report", arguments: {} },
  });
  const payload = JSON.parse(call.result.content[0].text);
  assert.equal(payload.score, 75);
  assert.equal(payload.verdict, "Watch");

  const bad = handleRequest({ jsonrpc: "2.0", id: 5, method: "tools/call", params: { name: "nope", arguments: {} } });
  assert.equal(bad.error.code, -32602);

  const unknownMethod = handleRequest({ jsonrpc: "2.0", id: 6, method: "resources/list" });
  assert.equal(unknownMethod.error.code, -32601);

  const badJson = handleRequest({ jsonrpc: "1.0", id: 7, method: "ping" });
  assert.equal(badJson.error.code, -32600);

  // Notifications get no response.
  assert.equal(handleRequest({ jsonrpc: "2.0", method: "notifications/initialized" }), null);
});

test("handleRequest: tools/call with caller snapshot + invalid snapshot", () => {
  const snap = {
    asOf: "2026-12-10",
    sprint: { key: "T-1", name: "T", goal: "g", startDate: "2026-12-01", endDate: "2026-12-14", plannedPoints: 10, plannedCount: 2 },
    issues: [
      { key: "T-1", summary: "a", status: "Done", assignee: "a", storyPoints: 5, addedMidSprint: false, removedMidSprint: false, createdAt: "2026-12-01", updatedAt: "2026-12-09", blockedDays: 0, blockedBy: null, priority: "High", projectKey: "T" },
      { key: "T-2", summary: "b", status: "Done", assignee: "a", storyPoints: 5, addedMidSprint: false, removedMidSprint: false, createdAt: "2026-12-01", updatedAt: "2026-12-09", blockedDays: 0, blockedBy: null, priority: "High", projectKey: "T" },
    ],
  };
  const call = handleRequest({ jsonrpc: "2.0", id: 8, method: "tools/call", params: { name: "sprint_drift_report", arguments: { snapshot: snap } } });
  assert.equal(JSON.parse(call.result.content[0].text).score, 100);

  const invalid = handleRequest({
    jsonrpc: "2.0",
    id: 9,
    method: "tools/call",
    params: { name: "sprint_drift_report", arguments: { snapshot: { sprint: {}, issues: [] } } },
  });
  assert.equal(invalid.result.isError, true);
  assert.match(invalid.result.content[0].text, /invalid snapshot/);
});

test("stdio server: real process answers initialize + tools/call", async () => {
  const proc = spawn(process.execPath, ["mcp-server/server.mjs"], { cwd: new URL("..", import.meta.url).pathname });
  const lines = [];
  let buf = "";
  proc.stdout.setEncoding("utf8");
  proc.stdout.on("data", (c) => {
    buf += c;
    let i;
    while ((i = buf.indexOf("\n")) >= 0) {
      lines.push(buf.slice(0, i));
      buf = buf.slice(i + 1);
    }
  });
  const send = (obj) => proc.stdin.write(JSON.stringify(obj) + "\n");
  send({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: PROTOCOL_VERSION, capabilities: {}, clientInfo: { name: "test", version: "0" } } });
  send({ jsonrpc: "2.0", method: "notifications/initialized" });
  send({ jsonrpc: "2.0", id: 2, method: "tools/call", params: { name: "stale_work_audit", arguments: {} } });
  const got = await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("stdio timeout")), 10000);
    const check = () => {
      if (lines.length >= 2) {
        clearTimeout(timer);
        resolve(lines.map((l) => JSON.parse(l)));
      } else setTimeout(check, 100);
    };
    check();
  });
  proc.kill();
  assert.equal(got[0].result.serverInfo.name, "driftlens");
  assert.equal(JSON.parse(got[1].result.content[0].text).counts.stale, 2);
});

test("HTTP server: /health, POST /mcp tools/list, bad JSON 400", async () => {
  const server = await startHttp(0);
  const port = server.address().port;
  try {
    const health = await fetch(`http://127.0.0.1:${port}/health`);
    assert.equal(health.status, 200);
    assert.equal((await health.json()).server, "driftlens");

    const list = await fetch(`http://127.0.0.1:${port}/mcp`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list" }),
    });
    assert.equal(list.status, 200);
    assert.equal((await list.json()).result.tools.length, 4);

    const bad = await fetch(`http://127.0.0.1:${port}/mcp`, { method: "POST", body: "{not json" });
    assert.equal(bad.status, 400);

    const wrongPath = await fetch(`http://127.0.0.1:${port}/nope`);
    assert.equal(wrongPath.status, 404);
  } finally {
    server.close();
  }
});
