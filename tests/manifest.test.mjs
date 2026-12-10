/**
 * DriftLens manifest + Forge packaging tests.
 * Run: node --test tests/manifest.test.mjs
 */
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { execFileSync } from "node:child_process";

const root = new URL("..", import.meta.url).pathname;
const manifestText = readFileSync(`${root}forge-app/manifest.yml`, "utf8");

test("manifest validates (forge lint authority; known validator lag filtered)", () => {
  const out = execFileSync("node", ["forge-app/scripts/validate-manifest.mjs"], { cwd: root, encoding: "utf8" });
  assert.match(out, /manifest validation: OK/);
});

test("manifest declares the MCP bonus track: rovo:mcp with 4 tools + rovo:skill", () => {
  assert.match(manifestText, /rovo:mcp:/);
  assert.match(manifestText, /key: driftlens-mcp/);
  assert.match(manifestText, /name: DriftLens MCP/);
  for (const tool of ["sprint-drift-report", "stale-work-audit", "focus-overload-check", "ship-readiness-brief"]) {
    assert.ok(manifestText.includes(tool), `manifest lists tool ${tool}`);
  }
  assert.match(manifestText, /rovo:skill:/);
  assert.match(manifestText, /source:\s*\n\s*dir: skills\/driftlens/);
  assert.match(manifestText, /tag: drift/);
});

test("manifest declares Jira UI + read-only actions + scopes", () => {
  assert.match(manifestText, /jira:projectPage:/);
  assert.match(manifestText, /jira:issuePanel:/);
  assert.match(manifestText, /render: native/);
  assert.match(manifestText, /actionVerb: GET/);
  assert.ok(!manifestText.includes("actionVerb: UPDATE") && !manifestText.includes("actionVerb: POST"), "no write actions");
  assert.match(manifestText, /read:jira-work/);
  assert.match(manifestText, /storage:app/);
  assert.ok(!manifestText.includes("write:jira-work"), "no write scope requested");
  // Every action key has a matching function handler.
  for (const tool of ["sprint-drift-report", "stale-work-audit", "focus-overload-check", "ship-readiness-brief"]) {
    assert.match(manifestText, new RegExp(`- key: ${tool}\\s+handler: index\\.`));
  }
});

test("skill.md exists with matching frontmatter name", () => {
  const skill = readFileSync(`${root}forge-app/skills/driftlens/SKILL.md`, "utf8");
  assert.match(skill, /name: driftlens/);
  assert.ok(skill.includes("sprint_drift_report"));
  assert.ok(skill.length > 500, "skill has real procedure content");
});

test("forge-app/src/core is an exact copy of core/", () => {
  for (const file of readdirSync(`${root}core`).filter((f) => f.endsWith(".mjs"))) {
    const a = readFileSync(`${root}core/${file}`, "utf8");
    const b = readFileSync(`${root}forge-app/src/core/${file}`, "utf8");
    assert.equal(b, a, `${file} in sync — run: cd forge-app && npm run sync-core`);
  }
});
