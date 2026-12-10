---
name: driftlens
description: Audit a Jira sprint for drift, stale work and overload with DriftLens MCP tools, then write a ship-readiness brief.
---

# DriftLens — sprint drift auditor

Use the DriftLens MCP tools (exposed by the DriftLens Forge app via `rovo:mcp`)
to answer one question: **is this sprint actually going to ship?**

## Procedure

1. **Start with the drift report.** Call `sprint_drift_report` first.
   Note the 0–100 score and verdict (On track / Watch / At risk / Off track),
   and which of the four deductions is biggest: scope creep, pace gap,
   unestimated work, or churn.
2. **Drill into stale work.** Call `stale_work_audit`. Very-stale issues
   (>14 days quiet) and blocked issues (5+ days) are the most urgent.
   Exactly 7 days without an update is NOT stale — the threshold is exclusive.
3. **Check focus.** Call `focus_overload_check`. Flag anyone with more than
   4 issues in progress, anyone split across more than 2 projects, and a
   bus factor of 1.
4. **Write the brief.** Call `ship_readiness_brief` last and present its
   Markdown as-is, then list the top 5 actions in plain language.

## Rules

- Never invent numbers. Every figure must come from a tool result.
- If a tool says `dataSource: "sample"`, say so — the numbers are from the
  built-in Falcon Sprint 24 demo, not live Jira.
- Read-only tools only: these tools never create, update or delete Jira data.
- If the user gives a `boardId`, pass it to the tools to analyse live Jira
  data instead of the sample.
