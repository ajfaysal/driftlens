# DriftLens — test results (2026-12-10)

All tests run with no network, no keys, no accounts. Total: **18 tests, 18 pass**.

## 1. Core engine — 8 tests (`node --test tests/core.test.mjs`)

Sample: Falcon Sprint 24, 17 issues, as of 2026-12-10. All expected values
hand-computed from `core/sampleData.mjs` (see its header), not copied from
the engine output.

| Test | Result |
|---|---|
| sample snapshot is valid | pass |
| sprint drift: score **75 / Watch**; scope 19.4%, done 44.4% vs 69.2% expected, unestimated 17.6%, churn 50%; deductions 6.8 + 7.4 + 3.5 + 7.5; added 7 pts, done 16 pts, planned 36 | pass |
| stale audit: 13 open, **2 stale, 1 very stale, 2 blocked, 2 unassigned**; oldest 16 days; FAL-113 (exactly 7 days) correctly NOT stale | pass |
| focus: Maya 5 in-progress, 15 pts, 3 projects, **bus factor 1**, top share 100%; overload + context-switching + bus-factor flags all fire | pass |
| brief: 75/Watch, 5 actions high-first (first: FAL-109), Markdown contains verdict + checklist, no "undefined" | pass |
| runTool dispatches all 4 tools; unknown tool + invalid snapshot throw | pass |
| edge: all-done sprint scores **100 / On track**; stale counts all 0 | pass |
| edge: empty sprint stays in 0–100, bus factor 0, no crash | pass |

## 2. MCP server — 5 tests (`node --test tests/mcp.test.mjs`)

| Test | Result |
|---|---|
| initialize / ping / tools/list (4 tools, input schemas present) | pass |
| tools/call returns real analysis (drift 75); unknown tool −32602; unknown method −32601; bad JSON-RPC −32600; notifications get no response | pass |
| tools/call with caller snapshot (all-done → 100); invalid snapshot → isError with "invalid snapshot" | pass |
| stdio server (real spawned process): initialize + tools/call stale=2 | pass |
| HTTP server (real, ephemeral port): /health 200, POST /mcp tools/list 4 tools, bad JSON 400, wrong path 404 | pass |

## 3. Manifest + Forge packaging — 5 tests (`node --test tests/manifest.test.mjs`)

| Test | Result |
|---|---|
| manifest validates via `forge-app/scripts/validate-manifest.mjs` | pass |
| rovo:mcp with 4 tools + rovo:skill + `tag: drift` | pass |
| jira:projectPage + jira:issuePanel, `render: native`, all actions GET (no UPDATE/POST), scopes read-only (`read:jira-work`, `storage:app`, no `write:jira-work`), every action has a function handler | pass |
| SKILL.md exists, frontmatter `name: driftlens`, names all 4 tools | pass |
| `forge-app/src/core/` is an exact copy of `core/` | pass |

## 4. Forge toolchain (checked 2026-12-10)

- `npm install` in forge-app: **fails by default** — keytar native build
  (node-gyp) cannot compile in this sandbox. Workaround used:
  `npm install --ignore-scripts` (1,874 packages, OK). Documented in
  README + FORGE_SETUP.md. Installed: @forge/api 5.3.0, @forge/bridge 4.5.3,
  @forge/react 11.17.0, @forge/resolver 1.8.0, @forge/manifest 1.5.1,
  @forge/cli 13.5.0, TypeScript 5.9.3.
- `npx tsc --noEmit` in forge-app: **clean (0 errors)** — includes the UI Kit
  frontend (verified component/prop names against installed @forge/react
  11.17.0 type definitions: ProgressBar `value`, Lozenge appearances, etc.).
- `forge lint` (CLI 13.5.0, run once via PTY): **1 error fixed**
  (`app.rovo` — see below), 1 deprecation warning (`app.name` is now managed
  in the Developer Console — harmless). It did **not** complain about
  `runtime.name: nodejs24.x`.
- `@forge/manifest` 1.5.1 flags `runtime.name` (its bundled schema only
  allows `runtime.snapshots`). This is a **validator schema lag, not a
  manifest bug**: `forge lint` accepts it and the Nov 2026 Forge docs use it.
  `scripts/validate-manifest.mjs` filters exactly this one item and fails on
  anything else.
- **`app.rovo` metadata is omitted from the manifest.** The official rovo:mcp
  docs require it for deployments on/after 2027-01-05, but Forge CLI 13.5.0's
  validator rejects the property today (`app should NOT have additional
  property 'rovo'`). Codegeist deployment happens before 2026-12-22, so
  omitting it is correct now; the exact block to re-add is in
  `manifest.yml` (comment) and `docs/FORGE_SETUP.md` §5.
- `forge deploy` / `forge install` were **not run** — they need the owner's
  free Atlassian account + `forge login` (human step). The Forge Jira UI is
  therefore code-reviewed + type-checked, not run inside Jira. This is stated
  in README, SUBMISSION.md and the video is honest about it (it shows the
  demo studio, never a fake Jira install).

## 5. Demo studio — live verification (2026-12-10, prod build)

- `npm run build` (web/): **passes** — 4 routes (`/`, `/api/mcp`, `/api/tools`).
- Live prod server on :3300:
  - `POST /api/tools {"tool":"sprint_drift_report"}` → 200, score 75, Watch.
  - `POST /api/mcp {"method":"tools/list"}` → 200, 4 tools.
  - `GET /` → 200.
- Screenshots (Playwright, headless Chromium, 1920×1080, viewed):
  `01-dashboard.png`, `02-stale.png`, `03-focus.png`, `04-mcp.png` — all
  show real data; no mockups. One fix during testing: the MCP tab initially
  showed double-encoded JSON; it now unwraps the tool result for display.
  (The `text=` Playwright selector failed to switch tabs; role-based
  selectors used instead — recorded here, not a product bug.)
- Demo video: `web/demo-video.mp4` — **81.24 s, 1920×1080, H.264 + AAC,
  12.1 MB**, Helio male voice (5 segments: 18.16 + 15.68 + 16.84 + 16.96 +
  12.20 s), captions burned in. Audio RMS ≈ −11 dB, no clipping, **0
  silences ≥1 s** in narration. Frame-checked at 5/25/45/65/78 s —
  narration matches visuals (e.g. at 25 s the dashboard is on screen as the
  voice says "75 out of 100 — Watch"; at 65 s the MCP tab is on screen).
  Assembled from screenshots, not a continuous recording (stated in
  DEMO_SCRIPT.md).

## 6. Bugs found and fixed during testing

1. Sample data inconsistency: `plannedPoints` was 34 but planned issues sum
   to 36 — fixed to 36 and header comments corrected (scope 19.4%, done
   44.4%, Maya 5 in-progress not 6, bus factor 1).
2. Focus test expectation: Maya's in-progress points are 15, not 17 —
   corrected (FAL-112 is Blocked, not In Progress).
3. Drift finding text said "N points behind" for a rate — reworded to
   "N% of planned work behind the expected burn-down".
4. `postcss.config.mjs` used `module.exports` (ESM file) — changed to
   `export default` (build failed before the fix).
5. `node --test tests/` (directory form) fails with a runner quirk; the
   root `package.json` test script lists the three files explicitly — all 18 pass.
6. `forge lint` needs a TTY for the analytics-consent prompt and a writable
   config dir (default `~/.config/@forge` is root-owned in this sandbox) —
   worked around with `script -qec` + `XDG_CONFIG_HOME=/tmp/forge-config`;
   documented in FORGE_SETUP.md.
7. `pkill -f "next start …"` matched the calling shell itself — use
   `fuser -k 3300/tcp` to stop the demo server instead.
8. Manifest: `memoryMB`/`architecture` under `app.runtime` and the
   `app.rovo` block were removed after validator feedback (see §4).
