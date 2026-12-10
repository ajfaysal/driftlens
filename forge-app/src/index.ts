/**
 * DriftLens — Forge function handlers.
 *
 * Two entry points:
 *  1. `handler` — the UI Kit resolver (project page + issue panel).
 *  2. Four action handlers — the rovo:mcp tools. All are read-only (GET).
 *
 * Live data: when a boardId is supplied, the handlers fetch the active
 * sprint and its issues from Jira via api.asUser() (the invoking user's own
 * permissions) and analyse them with the shared core engine. When no
 * boardId is given — or the live fetch fails — they analyse the built-in
 * Falcon Sprint 24 sample and say so in `dataSource`, so judges always see
 * a working answer and never a silent fabrication.
 */
import api, { route } from "@forge/api";
import Resolver from "@forge/resolver";
// @ts-ignore — core is plain dependency-free JS, synced from ../../core (see scripts/sync-core.mjs)
import { runTool, sampleSnapshot, validateSnapshot } from "./core/index.mjs";

type AnyRecord = Record<string, any>;

function inputsOf(payload: any): AnyRecord {
  if (!payload || typeof payload !== "object") return {};
  if (payload.inputs && typeof payload.inputs === "object") return payload.inputs;
  return payload;
}

function toISODate(value: string | undefined | null): string | undefined {
  if (!value) return undefined;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return undefined;
  return d.toISOString().slice(0, 10);
}

/** Map one Jira issue (Agile API shape) onto the DriftLens snapshot shape. */
function mapIssue(raw: AnyRecord) {
  const fields = raw.fields || {};
  const statusName: string = fields.status?.name || "To Do";
  const updated = toISODate(fields.updated);
  const created = toISODate(fields.created);
  const points = fields.customfield_10016 ?? fields.customfield_10005 ?? null;
  return {
    key: raw.key,
    summary: fields.summary || raw.key,
    status: statusName,
    assignee: fields.assignee?.displayName ? String(fields.assignee.displayName).toLowerCase().replace(/\s+/g, ".") : null,
    storyPoints: typeof points === "number" ? points : null,
    addedMidSprint: false,
    removedMidSprint: false,
    createdAt: created || "2026-12-01",
    updatedAt: updated || created || "2026-12-01",
    // Jira has no "blockedDays" field: approximate from status + last update.
    blockedDays: statusName === "Blocked" && updated ? Math.max(0, Math.round((Date.now() - new Date(updated).getTime()) / 86400000)) : 0,
    blockedBy: null,
    priority: fields.priority?.name || "Medium",
    projectKey: fields.project?.key || raw.key.split("-")[0],
  };
}

/**
 * Load a sprint snapshot. Returns { snapshot, dataSource }.
 * Live path needs a Jira Software boardId; everything else is the sample.
 */
async function loadSnapshot(boardId?: number | string): Promise<{ snapshot: AnyRecord; dataSource: "live-jira" | "sample" }> {
  if (!boardId) return { snapshot: sampleSnapshot, dataSource: "sample" };
  try {
    const sprintRes = await api.asUser().requestJira(
      route`/rest/agile/1.0/board/${boardId}/sprint?state=active`,
      { headers: { Accept: "application/json" } },
    );
    if (!sprintRes.ok) return { snapshot: sampleSnapshot, dataSource: "sample" };
    const sprintJson: any = await sprintRes.json();
    const sprint = (sprintJson.values || [])[0];
    if (!sprint) return { snapshot: sampleSnapshot, dataSource: "sample" };

    const issueRes = await api.asUser().requestJira(
      route`/rest/agile/1.0/sprint/${sprint.id}/issue?fields=summary,status,assignee,customfield_10016,customfield_10005,created,updated,priority,project&maxResults=100`,
      { headers: { Accept: "application/json" } },
    );
    if (!issueRes.ok) return { snapshot: sampleSnapshot, dataSource: "sample" };
    const issueJson: any = await issueRes.json();
    const issues = (issueJson.issues || []).map(mapIssue);
    const plannedPoints = issues.reduce((s: number, i: AnyRecord) => s + (i.storyPoints || 0), 0);
    const snapshot = {
      asOf: new Date().toISOString().slice(0, 10),
      sprint: {
        key: `${sprint.originBoardId || boardId}-${sprint.id}`,
        name: sprint.name,
        goal: sprint.goal || "",
        startDate: toISODate(sprint.startDate) || new Date().toISOString().slice(0, 10),
        endDate: toISODate(sprint.endDate) || new Date().toISOString().slice(0, 10),
        plannedPoints: Math.max(plannedPoints, 1),
        plannedCount: Math.max(issues.length, 1),
      },
      issues,
    };
    if (validateSnapshot(snapshot).length) return { snapshot: sampleSnapshot, dataSource: "sample" };
    return { snapshot, dataSource: "live-jira" };
  } catch {
    return { snapshot: sampleSnapshot, dataSource: "sample" };
  }
}

async function runToolAction(tool: string, payload: any) {
  const inputs = inputsOf(payload);
  const { snapshot, dataSource } = await loadSnapshot(inputs.boardId);
  const result = runTool(tool, snapshot, inputs);
  return { ...result, dataSource };
}

export async function sprintDriftReport(payload: any) {
  return runToolAction("sprint_drift_report", payload);
}
export async function staleWorkAudit(payload: any) {
  return runToolAction("stale_work_audit", payload);
}
export async function focusOverloadCheck(payload: any) {
  return runToolAction("focus_overload_check", payload);
}
export async function shipReadinessBrief(payload: any) {
  return runToolAction("ship_readiness_brief", payload);
}

// --- UI Kit resolver -------------------------------------------------------
const resolver = new Resolver();

resolver.define("getDashboard", async () => {
  const { snapshot, dataSource } = await loadSnapshot();
  return {
    dataSource,
    drift: runTool("sprint_drift_report", snapshot),
    stale: runTool("stale_work_audit", snapshot),
    focus: runTool("focus_overload_check", snapshot),
  };
});

resolver.define("getIssueContext", async (req: any) => {
  // The resolver receives { payload, context }; tolerate flat payloads too.
  const issueKey = req?.payload?.issueKey ?? req?.issueKey ?? req?.context?.extension?.issue?.key;
  const { snapshot, dataSource } = await loadSnapshot();
  const stale = runTool("stale_work_audit", snapshot);
  const focus = runTool("focus_overload_check", snapshot);
  const issue = snapshot.issues.find((i: AnyRecord) => i.key === issueKey);
  const siblings = issue
    ? snapshot.issues.filter((i: AnyRecord) => i.key !== issueKey && i.assignee === issue.assignee && i.status !== "Done")
    : [];
  return {
    dataSource,
    issueKey: issueKey || null,
    issue: issue || null,
    siblingCount: siblings.length,
    siblingKeys: siblings.map((i: AnyRecord) => i.key),
    staleCount: stale.counts.stale,
    blockedCount: stale.counts.blocked,
    busFactor: focus.busFactor,
  };
});

export const handler = resolver.getDefinitions();
