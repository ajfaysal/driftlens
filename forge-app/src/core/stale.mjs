/**
 * Stale work audit — what has gone quiet, what is stuck, what has no owner?
 *
 * Thresholds (documented, tunable via options):
 *   staleDays     7  — open issue with no update for >7 days
 *   veryStaleDays 14 — open issue with no update for >14 days
 *   blockedDays   1  — any blocked open issue is listed, oldest first
 *
 * "Age" is whole days from updatedAt to asOf. The 7-day boundary is exclusive:
 * exactly 7 days without an update is NOT stale (see sample FAL-113).
 */
import { daysBetween, DONE, openIssues } from "./types.mjs";

export const DEFAULT_STALE_DAYS = 7;
export const DEFAULT_VERY_STALE_DAYS = 14;

export function staleWorkAudit(snapshot, options = {}) {
  const staleDays = options.staleDays ?? DEFAULT_STALE_DAYS;
  const veryStaleDays = options.veryStaleDays ?? DEFAULT_VERY_STALE_DAYS;
  const { issues, asOf } = snapshot;
  const today = asOf || new Date().toISOString().slice(0, 10);
  const open = openIssues(issues);

  const withAge = open.map((i) => ({
    key: i.key,
    summary: i.summary,
    status: i.status,
    assignee: i.assignee,
    ageDays: i.updatedAt ? daysBetween(i.updatedAt, today) : null,
    blockedDays: i.blockedDays || 0,
    blockedBy: i.blockedBy || null,
    priority: i.priority,
  }));

  const stale = withAge
    .filter((i) => i.ageDays !== null && i.ageDays > staleDays)
    .sort((a, b) => b.ageDays - a.ageDays)
    .map((i) => ({ ...i, severity: i.ageDays > veryStaleDays ? "very stale" : "stale" }));
  const blocked = withAge
    .filter((i) => i.status === "Blocked" || i.blockedDays > 0)
    .sort((a, b) => b.blockedDays - a.blockedDays);
  const unassigned = withAge.filter((i) => !i.assignee);

  const worstAge = stale.length ? stale[0].ageDays : 0;
  return {
    tool: "stale_work_audit",
    asOf: today,
    thresholds: { staleDays, veryStaleDays },
    counts: {
      open: open.length,
      stale: stale.length,
      veryStale: stale.filter((i) => i.severity === "very stale").length,
      blocked: blocked.length,
      unassigned: unassigned.length,
    },
    oldestStaleAgeDays: worstAge,
    stale,
    blocked,
    unassigned,
    findings: buildFindings(stale, blocked, unassigned),
  };
}

function buildFindings(stale, blocked, unassigned) {
  const findings = [];
  for (const issue of stale.filter((i) => i.severity === "very stale")) {
    findings.push({
      severity: "high",
      text: `${issue.key} untouched for ${issue.ageDays} days — close it, reassign it, or move it out of the sprint.`,
    });
  }
  for (const issue of blocked) {
    findings.push({
      severity: issue.blockedDays >= 5 ? "high" : "medium",
      text: `${issue.key} blocked ${issue.blockedDays} day(s)${issue.blockedBy ? ` by ${issue.blockedBy}` : ""}. Unblock or descope before it eats the sprint.`,
    });
  }
  if (unassigned.length > 0) {
    findings.push({
      severity: "medium",
      text: `${unassigned.length} open issue(s) have no owner (${unassigned.map((i) => i.key).join(", ")}). Assign or backlog them.`,
    });
  }
  if (findings.length === 0) {
    findings.push({ severity: "info", text: "No stale, blocked or unassigned work found." });
  }
  return findings;
}
