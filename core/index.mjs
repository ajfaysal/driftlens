/**
 * DriftLens core — public entry point.
 * Everything here is deterministic and dependency-free.
 */
export { parseDate, daysBetween, clamp, round1, round0, validateSnapshot } from "./types.mjs";
export { sampleSnapshot, SAMPLE_AS_OF } from "./sampleData.mjs";
export { sprintDrift } from "./drift.mjs";
export { staleWorkAudit, DEFAULT_STALE_DAYS, DEFAULT_VERY_STALE_DAYS } from "./stale.mjs";
export { focusOverloadCheck, DEFAULT_WIP_LIMIT, DEFAULT_PROJECT_LIMIT, DEFAULT_BUS_SHARE } from "./focus.mjs";
export { shipReadinessBrief } from "./brief.mjs";

export const TOOL_NAMES = ["sprint_drift_report", "stale_work_audit", "focus_overload_check", "ship_readiness_brief"];

/**
 * Run one tool by name against a snapshot. Throws on unknown tool or
 * invalid snapshot. Used by the MCP server, the Forge actions and the web UI.
 */
import { sprintDrift } from "./drift.mjs";
import { staleWorkAudit } from "./stale.mjs";
import { focusOverloadCheck } from "./focus.mjs";
import { shipReadinessBrief } from "./brief.mjs";
import { validateSnapshot } from "./types.mjs";

export function runTool(name, snapshot, options = {}) {
  const errors = validateSnapshot(snapshot);
  if (errors.length) throw new Error(`invalid snapshot: ${errors.join("; ")}`);
  switch (name) {
    case "sprint_drift_report":
      return sprintDrift(snapshot);
    case "stale_work_audit":
      return staleWorkAudit(snapshot, options);
    case "focus_overload_check":
      return focusOverloadCheck(snapshot, options);
    case "ship_readiness_brief":
      return shipReadinessBrief(snapshot, options);
    default:
      throw new Error(`unknown tool: ${name}`);
  }
}
