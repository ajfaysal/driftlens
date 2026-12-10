# DriftLens — Jira sprint drift, stale work & focus guard, as MCP tools

**Codegeist 2026 · Category: Apps for Software Teams · Bonus target: Best app with Atlassian MCP ($1,500, 6 winners)**

DriftLens answers one question for a software team: **is this sprint actually going to ship?**
It is a Forge app that analyses a Jira sprint with four deterministic, read-only
tools — and exposes those same tools as an MCP server (`rovo:mcp`) so any agent
(Rovo, Claude Code, Cursor) can audit a sprint the same way a lead would.

- **No language model, no invented numbers.** Every figure traces to a Jira
  issue. The engine is pure arithmetic over issue fields, with every formula
  documented in `core/`.
- **Read-only.** All four MCP tools are `GET`. DriftLens never creates, updates
  or deletes Jira data. Scopes requested: `read:jira-work`, `storage:app` only.
- **Free.** No Forge LLM calls (Forge LLMs are off by default and unused here),
  no paid Atlassian plan — a free Atlassian Cloud Developer License is enough.

## The four tools

| Tool | What it does |
|---|---|
| `sprint_drift_report` | Scores the sprint 0–100: scope creep (35), pace gap (30), unestimated work (20), churn (15). Verdict: On track / Watch / At risk / Off track. |
| `stale_work_audit` | Open issues quiet >7 days (>14 very stale), blocked issues oldest first, unassigned work. The 7-day boundary is exclusive. |
| `focus_overload_check` | WIP per assignee (limit 4), projects split across (limit 2), bus factor — the fewest people holding ≥80% of in-progress work. |
| `ship_readiness_brief` | One Markdown brief: verdict, drift/stale/focus summary, top-5 action checklist. |

## Demo data — Falcon Sprint 24 (built in, fully deterministic)

The repo ships a realistic 17-issue sample sprint (2026-12-01 → 2026-12-14,
evaluated as of 2026-12-10) so every number below is reproducible:

- **Score 75/100 — Watch.** Scope +19.4% (7 pts added), 44.4% done vs 69.2%
  expected, 17.6% unestimated, 50% churn. Deductions: 6.8 + 7.4 + 3.5 + 7.5.
- **Stale:** FAL-109 untouched 16 days (very stale), FAL-104 8 days; blocked
  FAL-107 (6 days, by PAY-88) and FAL-112 (3 days); unassigned FAL-111, FAL-114.
- **Focus:** Maya holds all 5 in-progress issues across 3 projects (FAL, PAY,
  MOB) — overloaded, context-switching, bus factor 1.

## Layout

```
core/                 zero-dependency engine (shared by everything)
  types.mjs           snapshot model + validation
  sampleData.mjs      Falcon Sprint 24 dataset
  drift.mjs           sprint drift scoring
  stale.mjs           stale / blocked / unassigned audit
  focus.mjs           overload + bus factor
  brief.mjs           Markdown ship-readiness brief
  index.mjs           runTool(name, snapshot, options)
forge-app/            Atlassian Forge app (manifest.yml, rovo:mcp, rovo:skill,
                      jira:projectPage, jira:issuePanel, 4 read-only actions)
  src/index.ts        Forge resolvers + action handlers (live Jira via
                      api.asUser(), sample fallback labelled as sample)
  src/frontend/       UI Kit 2 project page + issue panel
  skills/driftlens/   SKILL.md for third-party MCP clients
  scripts/sync-core.mjs   copies core/ -> src/core/ (run before deploy)
mcp-server/           standalone MCP server (JSON-RPC 2.0, protocol 2024-11-05)
                      stdio + HTTP POST /mcp — no SDK, no keys, no state
web/                  Next.js 14 demo studio (live API + MCP playground)
tests/                node --test: core (8), MCP (5), manifest (5) = 18 tests
```

## Run it

```bash
# Tests (no network, no keys)
node --test tests/core.test.mjs tests/mcp.test.mjs tests/manifest.test.mjs

# MCP server — stdio (Claude Code / Cursor / Rovo)
node mcp-server/server.mjs
# MCP server — HTTP
node mcp-server/server.mjs --http 8787   # POST /mcp, GET /health

# Demo studio
cd web && npm install && npm run dev     # http://localhost:3300
```

## Forge deploy (human step — free Atlassian developer account)

```bash
cd forge-app
npm install --ignore-scripts   # keytar native build fails in some sandboxes; not needed
npm run sync-core
forge login && forge register  # assigns app.id (placeholder in manifest.yml)
forge deploy && forge install  # install on a free Jira developer site
```

Full checklist, including the installation-link steps for judges:
[`docs/FORGE_SETUP.md`](docs/FORGE_SETUP.md). Submission package:
[`SUBMISSION.md`](SUBMISSION.md). Test results: [`docs/TEST_RESULTS.md`](docs/TEST_RESULTS.md).
Prize verification record: [`docs/VERIFICATION.md`](docs/VERIFICATION.md).

## Honest limitations

- The Forge app is **not yet deployed or installed** — deployment needs a free
  Atlassian developer account + `forge login`, which only the owner can do.
  Until then, the Forge UI (project page / issue panel) is code-reviewed and
  type-checked (`tsc --noEmit` clean), not run inside Jira. Everything else —
  core engine, MCP server, demo studio, video — is built, tested and verified
  here, and the demo studio is the same engine the Forge actions call.
- Live Jira mode needs a board ID; without one the tools analyse the built-in
  sample and label it `dataSource: "sample"`. Story points read from
  `customfield_10016` (falls back to `customfield_10005`, then null) because
  the field ID varies by site. `blockedDays` is approximated from status +
  last update when reading live Jira.
- `app.rovo` discovery metadata is required by Atlassian for `rovo:mcp` apps
  deployed on/after 2027-01-05, but Forge CLI 13.5.0's validator rejects it
  today — it is omitted from the manifest and documented in
  `docs/FORGE_SETUP.md` to re-add for later deployments.
