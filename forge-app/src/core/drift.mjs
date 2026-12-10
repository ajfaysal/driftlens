/**
 * Sprint drift — is the sprint still on track?
 *
 * Score (0–100) = 100 minus four documented deductions:
 *   scope creep   35 × min(addedPoints / plannedPoints, 1)
 *   pace gap      30 × max(0, expectedDoneRate − actualDoneRate)
 *                 expectedDoneRate = elapsedDays / totalDays (clamped 0..1)
 *                 actualDoneRate   = donePoints / plannedPoints
 *   unestimated   20 × (unestimatedIssues / totalIssues)
 *   churn         15 × min((added + removed) / plannedCount, 1)
 *
 * Verdict bands: >=80 On track · 60–79 Watch · 40–59 At risk · <40 Off track.
 * Every input is derived from the snapshot only — no LLM, no network, no
 * hidden state. Removed-mid-sprint issues never count as done or open.
 */
import { clamp, daysBetween, parseDate, round0, round1, DONE } from "./types.mjs";

export function sprintDrift(snapshot) {
  const { sprint, issues, asOf } = snapshot;
  const today = asOf || new Date().toISOString().slice(0, 10);
  const totalDays = Math.max(1, daysBetween(sprint.startDate, sprint.endDate));
  const elapsedDays = clamp(daysBetween(sprint.startDate, today), 0, totalDays);
  const expectedDoneRate = elapsedDays / totalDays;

  const planned = issues.filter((i) => !i.addedMidSprint);
  const added = issues.filter((i) => i.addedMidSprint);
  const removed = issues.filter((i) => i.removedMidSprint);
  const done = issues.filter((i) => i.status === DONE && !i.removedMidSprint);

  const addedPoints = added.reduce((s, i) => s + (i.storyPoints || 0), 0);
  const donePoints = done.reduce((s, i) => s + (i.storyPoints || 0), 0);
  const unestimated = issues.filter(
    (i) => (i.storyPoints === null || i.storyPoints === undefined) && !i.removedMidSprint,
  ).length;

  const scopeCreep = addedPoints / sprint.plannedPoints;
  const actualDoneRate = donePoints / sprint.plannedPoints;
  const paceGap = Math.max(0, expectedDoneRate - actualDoneRate);
  const unestimatedRate = issues.length ? unestimated / issues.length : 0;
  const churn = (added.length + removed.length) / sprint.plannedCount;

  const deductions = {
    scopeCreep: round1(35 * Math.min(scopeCreep, 1)),
    paceGap: round1(30 * paceGap),
    unestimated: round1(20 * unestimatedRate),
    churn: round1(15 * Math.min(churn, 1)),
  };
  const score = clamp(round0(100 - deductions.scopeCreep - deductions.paceGap - deductions.unestimated - deductions.churn), 0, 100);
  const verdict = score >= 80 ? "On track" : score >= 60 ? "Watch" : score >= 40 ? "At risk" : "Off track";

  return {
    tool: "sprint_drift_report",
    sprint: { key: sprint.key, name: sprint.name, goal: sprint.goal },
    asOf: today,
    elapsedDays,
    totalDays,
    score,
    verdict,
    rates: {
      scopeCreepPct: round1(scopeCreep * 100),
      donePct: round1(actualDoneRate * 100),
      expectedDonePct: round1(expectedDoneRate * 100),
      unestimatedPct: round1(unestimatedRate * 100),
      churnPct: round1(Math.min(churn, 1) * 100),
    },
    counts: {
      planned: planned.length,
      added: added.length,
      removed: removed.length,
      done: done.length,
      total: issues.length,
    },
    points: { planned: sprint.plannedPoints, added: addedPoints, done: donePoints },
    deductions,
    findings: buildFindings({ scopeCreep, paceGap, unestimatedRate, churn, added, removed, donePoints }),
  };
}

function buildFindings({ scopeCreep, paceGap, unestimatedRate, churn, added, removed, donePoints }) {
  const findings = [];
  if (scopeCreep >= 0.15) {
    findings.push({
      severity: scopeCreep >= 0.3 ? "high" : "medium",
      text: `${added.length} issue(s) added mid-sprint (${Math.round(scopeCreep * 100)}% scope growth). Consider moving ${added
        .map((i) => i.key)
        .join(", ")} to the next sprint or cutting scope elsewhere.`,
    });
  }
  if (paceGap >= 0.1) {
    findings.push({
      severity: "high",
      text: `Pace gap: ${Math.round(paceGap * 100)}% of planned work behind the expected burn-down — only ${donePoints} pts done at this point in the sprint.`,
    });
  }
  if (unestimatedRate >= 0.15) {
    findings.push({
      severity: "medium",
      text: `${Math.round(unestimatedRate * 100)}% of issues have no estimate, so the burn-down understates remaining work. Estimate them in the next refinement.`,
    });
  }
  if (churn >= 0.4) {
    findings.push({
      severity: "medium",
      text: `High churn: ${added.length + removed.length} issues added or removed mid-sprint. Freeze scope or the sprint goal will keep moving.`,
    });
  }
  if (findings.length === 0) {
    findings.push({ severity: "info", text: "No drift signals: scope, pace, estimation and churn are all within healthy bands." });
  }
  return findings;
}

// Re-exported for the brief builder.
export { parseDate };
