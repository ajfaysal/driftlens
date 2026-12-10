/**
 * DriftLens core — shared types and helpers.
 *
 * Zero dependencies. The same files power:
 *  - the Forge app (copied into forge-app/src/core/ by forge-app/scripts/sync-core.mjs)
 *  - the standalone MCP server (mcp-server/)
 *  - the demo web studio (web/)
 *
 * Input model (a "sprint snapshot"):
 *   sprint: { key, name, goal, startDate, endDate, plannedPoints, plannedCount }
 *   issues: [{ key, summary, status, assignee, storyPoints, addedMidSprint,
 *              removedMidSprint, createdAt, updatedAt, blockedDays, blockedBy,
 *              priority, projectKey }]
 *   asOf:   ISO date string used as "today" (defaults to the real current date).
 *
 * Statuses: "To Do" | "In Progress" | "In Review" | "Blocked" | "Done"
 * storyPoints may be null (unestimated). blockedDays is 0 when not blocked.
 */

/** Parse an ISO date (YYYY-MM-DD) as UTC midnight. Throws on bad input. */
export function parseDate(iso) {
  if (typeof iso !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) {
    throw new Error(`parseDate: expected YYYY-MM-DD, got ${JSON.stringify(iso)}`);
  }
  const d = new Date(`${iso}T00:00:00.000Z`);
  if (Number.isNaN(d.getTime())) throw new Error(`parseDate: invalid date ${iso}`);
  return d;
}

/** Whole days from `from` to `to` (to - from), both YYYY-MM-DD. */
export function daysBetween(fromIso, toIso) {
  const ms = parseDate(toIso).getTime() - parseDate(fromIso).getTime();
  return Math.round(ms / 86_400_000);
}

/** Clamp a number into [min, max]. */
export function clamp(n, min, max) {
  return Math.min(max, Math.max(min, n));
}

/** Round to 1 decimal place. */
export function round1(n) {
  return Math.round(n * 10) / 10;
}

/** Round to a whole number. */
export function round0(n) {
  return Math.round(n);
}

export const DONE = "Done";
export const IN_PROGRESS = "In Progress";

/** Issues that still count as open work (not Done, not removed mid-sprint). */
export function openIssues(issues) {
  return issues.filter((i) => i.status !== DONE && !i.removedMidSprint);
}

/** Validate a sprint snapshot; returns an array of error strings (empty = valid). */
export function validateSnapshot(snapshot) {
  const errors = [];
  if (!snapshot || typeof snapshot !== "object") return ["snapshot must be an object"];
  const { sprint, issues, asOf } = snapshot;
  if (!sprint || typeof sprint !== "object") errors.push("snapshot.sprint is required");
  else {
    if (!sprint.key) errors.push("sprint.key is required");
    if (!sprint.startDate || !sprint.endDate) errors.push("sprint.startDate and sprint.endDate are required");
    else if (parseDateSafe(sprint.startDate) > parseDateSafe(sprint.endDate)) {
      errors.push("sprint.startDate must be on or before sprint.endDate");
    }
    if (!(sprint.plannedPoints > 0)) errors.push("sprint.plannedPoints must be a positive number");
    if (!(sprint.plannedCount > 0)) errors.push("sprint.plannedCount must be a positive number");
  }
  if (!Array.isArray(issues)) errors.push("snapshot.issues must be an array");
  else {
    for (const [idx, issue] of issues.entries()) {
      if (!issue.key) errors.push(`issues[${idx}].key is required`);
      if (issue.storyPoints !== null && issue.storyPoints !== undefined && !(issue.storyPoints >= 0)) {
        errors.push(`issues[${idx}].storyPoints must be null or >= 0`);
      }
      for (const field of ["createdAt", "updatedAt"]) {
        if (issue[field] && !/^\d{4}-\d{2}-\d{2}$/.test(issue[field])) {
          errors.push(`issues[${idx}].${field} must be YYYY-MM-DD`);
        }
      }
    }
  }
  if (asOf && !/^\d{4}-\d{2}-\d{2}$/.test(asOf)) errors.push("snapshot.asOf must be YYYY-MM-DD");
  return errors;
}

function parseDateSafe(iso) {
  try {
    return parseDate(iso);
  } catch {
    return new Date(NaN);
  }
}
