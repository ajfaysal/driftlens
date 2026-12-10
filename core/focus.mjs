/**
 * Focus & overload check — who is carrying too much, and where is the risk?
 *
 * Signals (documented thresholds, tunable via options):
 *   wipLimit        4  — more than 4 "In Progress" issues = overloaded
 *   projectLimit    2  — active work in more than 2 projects = context-switching
 *   busShare        0.5 — one person holding >50% of in-progress work
 *
 * Bus factor = the smallest number of assignees who together hold >=80% of
 * all in-progress work. 1 means a single person is a single point of failure.
 */
import { IN_PROGRESS } from "./types.mjs";

export const DEFAULT_WIP_LIMIT = 4;
export const DEFAULT_PROJECT_LIMIT = 2;
export const DEFAULT_BUS_SHARE = 0.5;

export function focusOverloadCheck(snapshot, options = {}) {
  const wipLimit = options.wipLimit ?? DEFAULT_WIP_LIMIT;
  const projectLimit = options.projectLimit ?? DEFAULT_PROJECT_LIMIT;
  const busShare = options.busShare ?? DEFAULT_BUS_SHARE;
  const { issues } = snapshot;

  const inProgress = issues.filter((i) => i.status === IN_PROGRESS && !i.removedMidSprint);
  const byAssignee = new Map();
  for (const issue of inProgress) {
    const name = issue.assignee || "(unassigned)";
    if (!byAssignee.has(name)) byAssignee.set(name, { assignee: name, wip: 0, points: 0, projects: new Set(), issues: [] });
    const row = byAssignee.get(name);
    row.wip += 1;
    row.points += issue.storyPoints || 0;
    row.projects.add(issue.projectKey || "?");
    row.issues.push(issue.key);
  }
  const assignees = [...byAssignee.values()]
    .map((r) => ({ assignee: r.assignee, wip: r.wip, points: r.points, projects: [...r.projects].sort(), projectCount: r.projects.size, issues: r.issues }))
    .sort((a, b) => b.wip - a.wip);

  const total = inProgress.length;
  const top = assignees[0] || null;
  const topShare = total && top ? top.wip / total : 0;

  // Bus factor: fewest assignees covering >=80% of in-progress work.
  let covered = 0;
  let busFactor = 0;
  for (const row of assignees) {
    covered += row.wip;
    busFactor += 1;
    if (covered / Math.max(total, 1) >= 0.8) break;
  }

  const flags = [];
  for (const row of assignees) {
    if (row.wip > wipLimit) {
      flags.push({ severity: "high", assignee: row.assignee, text: `${row.assignee} has ${row.wip} issues in progress (limit ${wipLimit}). Move work or pair up.` });
    }
    if (row.projectCount > projectLimit) {
      flags.push({
        severity: "medium",
        assignee: row.assignee,
        text: `${row.assignee} is split across ${row.projectCount} projects (${row.projects.join(", ")}). Context-switching is eating focus.`,
      });
    }
  }
  if (top && topShare > busShare) {
    flags.push({
      severity: "high",
      assignee: top.assignee,
      text: `${top.assignee} holds ${Math.round(topShare * 100)}% of all in-progress work. Bus factor is ${busFactor} — if they are out, the sprint stalls.`,
    });
  }
  if (flags.length === 0) {
    flags.push({ severity: "info", assignee: null, text: "Workload is balanced: nobody is overloaded or split across too many projects." });
  }

  return {
    tool: "focus_overload_check",
    thresholds: { wipLimit, projectLimit, busShare },
    counts: { inProgress: total, assignees: assignees.length },
    busFactor,
    topSharePct: Math.round(topShare * 100),
    assignees,
    flags,
  };
}
