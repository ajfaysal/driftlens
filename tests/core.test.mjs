/**
 * DriftLens core tests — deterministic, no network.
 * Expected numbers are hand-computed from core/sampleData.mjs (see its header).
 * Run: node --test tests/core.test.mjs
 */
import test from "node:test";
import assert from "node:assert/strict";
import {
  sampleSnapshot,
  sprintDrift,
  staleWorkAudit,
  focusOverloadCheck,
  shipReadinessBrief,
  runTool,
  validateSnapshot,
  TOOL_NAMES,
} from "../core/index.mjs";

test("sample snapshot is valid", () => {
  assert.deepEqual(validateSnapshot(sampleSnapshot), []);
});

test("sprint drift: hand-computed score 75 / Watch", () => {
  const d = sprintDrift(sampleSnapshot);
  assert.equal(d.score, 75);
  assert.equal(d.verdict, "Watch");
  assert.equal(d.elapsedDays, 9);
  assert.equal(d.totalDays, 13);
  assert.equal(d.rates.scopeCreepPct, 19.4);
  assert.equal(d.rates.donePct, 44.4);
  assert.equal(d.rates.expectedDonePct, 69.2);
  assert.equal(d.rates.unestimatedPct, 17.6);
  assert.equal(d.rates.churnPct, 50);
  assert.equal(d.points.added, 7);
  assert.equal(d.points.done, 16);
  assert.equal(d.points.planned, 36);
  assert.deepEqual(d.deductions, { scopeCreep: 6.8, paceGap: 7.4, unestimated: 3.5, churn: 7.5 });
  assert.equal(d.counts.added, 4);
  assert.equal(d.counts.removed, 1);
  assert.equal(d.counts.done, 3);
  assert.ok(d.findings.length >= 3, "drift findings exist");
  assert.ok(d.findings.some((f) => f.severity === "high" && f.text.includes("Pace gap")));
});

test("stale audit: 2 stale, 1 very stale, 7-day boundary excluded", () => {
  const s = staleWorkAudit(sampleSnapshot);
  assert.equal(s.counts.open, 13);
  assert.equal(s.counts.stale, 2);
  assert.equal(s.counts.veryStale, 1);
  assert.equal(s.counts.blocked, 2);
  assert.equal(s.counts.unassigned, 2);
  assert.equal(s.oldestStaleAgeDays, 16);
  assert.deepEqual(
    s.stale.map((i) => i.key),
    ["FAL-109", "FAL-104"],
  );
  assert.ok(!s.stale.some((i) => i.key === "FAL-113"), "exactly 7 days is NOT stale");
  assert.deepEqual(
    s.blocked.map((i) => i.key),
    ["FAL-107", "FAL-112"],
  );
  assert.deepEqual(
    s.unassigned.map((i) => i.key).sort(),
    ["FAL-111", "FAL-114"],
  );
});

test("focus check: Maya overloaded, split across 3 projects, bus factor 1", () => {
  const f = focusOverloadCheck(sampleSnapshot);
  assert.equal(f.counts.inProgress, 5);
  assert.equal(f.counts.assignees, 1);
  assert.equal(f.busFactor, 1);
  assert.equal(f.topSharePct, 100);
  assert.deepEqual(f.assignees[0], {
    assignee: "maya",
    wip: 5,
    points: 15,
    projects: ["FAL", "MOB", "PAY"],
    projectCount: 3,
    issues: ["FAL-105", "FAL-106", "PAY-91", "MOB-42", "FAL-115"],
  });
  assert.ok(f.flags.some((x) => x.severity === "high" && x.text.includes("5 issues in progress")));
  assert.ok(f.flags.some((x) => x.severity === "medium" && x.text.includes("3 projects")));
  assert.ok(f.flags.some((x) => x.text.includes("Bus factor is 1")));
});

test("brief: verdict, markdown, top 5 actions ordered high-first", () => {
  const b = shipReadinessBrief(sampleSnapshot);
  assert.equal(b.score, 75);
  assert.equal(b.verdict, "Watch");
  assert.equal(b.actions.length, 5);
  assert.ok(b.actions[0].includes("FAL-109"), "first action is the very-stale issue");
  assert.ok(b.markdown.includes("# Ship-readiness brief — Falcon Sprint 24"));
  assert.ok(b.markdown.includes("Verdict: Watch — 75/100"));
  assert.ok(b.markdown.includes("## Do this first"));
  assert.ok(!b.markdown.includes("undefined"), "no undefined in brief");
});

test("runTool dispatches all four tools and rejects unknown ones", () => {
  assert.deepEqual(TOOL_NAMES, ["sprint_drift_report", "stale_work_audit", "focus_overload_check", "ship_readiness_brief"]);
  for (const name of TOOL_NAMES) {
    const out = runTool(name, sampleSnapshot);
    assert.equal(out.tool, name);
  }
  assert.throws(() => runTool("nope", sampleSnapshot), /unknown tool/);
  assert.throws(() => runTool("sprint_drift_report", { sprint: {}, issues: [] }), /invalid snapshot/);
});

test("edge: all-done sprint scores 100 / On track", () => {
  const snap = {
    asOf: "2026-12-10",
    sprint: { key: "T-1", name: "T", goal: "g", startDate: "2026-12-01", endDate: "2026-12-14", plannedPoints: 10, plannedCount: 2 },
    issues: [
      { key: "T-1", summary: "a", status: "Done", assignee: "a", storyPoints: 5, addedMidSprint: false, removedMidSprint: false, createdAt: "2026-12-01", updatedAt: "2026-12-09", blockedDays: 0, blockedBy: null, priority: "High", projectKey: "T" },
      { key: "T-2", summary: "b", status: "Done", assignee: "a", storyPoints: 5, addedMidSprint: false, removedMidSprint: false, createdAt: "2026-12-01", updatedAt: "2026-12-09", blockedDays: 0, blockedBy: null, priority: "High", projectKey: "T" },
    ],
  };
  const d = sprintDrift(snap);
  assert.equal(d.score, 100);
  assert.equal(d.verdict, "On track");
  assert.deepEqual(staleWorkAudit(snap).counts, { open: 0, stale: 0, veryStale: 0, blocked: 0, unassigned: 0 });
});

test("edge: empty sprint does not crash and stays in range", () => {
  const snap = {
    asOf: "2026-12-10",
    sprint: { key: "E-1", name: "E", goal: "g", startDate: "2026-12-01", endDate: "2026-12-14", plannedPoints: 10, plannedCount: 1 },
    issues: [],
  };
  const d = sprintDrift(snap);
  assert.ok(d.score >= 0 && d.score <= 100);
  assert.equal(focusOverloadCheck(snap).counts.inProgress, 0);
  assert.equal(focusOverloadCheck(snap).busFactor, 0);
});
