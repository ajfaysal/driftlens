"use client";
import { useEffect, useState } from "react";

type AnyObj = Record<string, any>;
const TOOLS = ["sprint_drift_report", "stale_work_audit", "focus_overload_check", "ship_readiness_brief"] as const;
const TABS = ["Sprint health", "Stale work", "Focus", "MCP tools", "Brief"] as const;

function verdictColor(v: string) {
  if (v === "On track") return "bg-green-100 text-green-800 border-green-300";
  if (v === "Watch") return "bg-amber-100 text-amber-800 border-amber-300";
  if (v === "At risk") return "bg-orange-100 text-orange-800 border-orange-300";
  return "bg-red-100 text-red-800 border-red-300";
}

function Bar({ pct, color }: { pct: number; color: string }) {
  return (
    <div className="h-2.5 w-full rounded bg-slate-200">
      <div className={`h-2.5 rounded ${color}`} style={{ width: `${Math.min(100, Math.max(0, pct))}%` }} />
    </div>
  );
}

export default function Page() {
  const [tab, setTab] = useState<(typeof TABS)[number]>("Sprint health");
  const [data, setData] = useState<Record<string, AnyObj> | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [mcpTool, setMcpTool] = useState<string>("sprint_drift_report");
  const [mcpOut, setMcpOut] = useState<string>("");

  useEffect(() => {
    (async () => {
      try {
        const results: Record<string, AnyObj> = {};
        for (const tool of TOOLS) {
          const res = await fetch("/api/tools", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ tool }) });
          results[tool] = await res.json();
        }
        setData(results);
      } catch (e: any) {
        setError(String(e?.message || e));
      }
    })();
  }, []);

  async function runMcp(tool: string) {
    setMcpTool(tool);
    setMcpOut("Calling tools/call …");
    const res = await fetch("/api/mcp", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: tool, arguments: {} } }),
    });
    const json = await res.json();
    // The MCP result is a text block containing JSON — unwrap it for display.
    const inner = json?.result?.content?.[0]?.text;
    if (typeof inner === "string") {
      try {
        setMcpOut(JSON.stringify(JSON.parse(inner), null, 2));
        return;
      } catch {
        setMcpOut(inner);
        return;
      }
    }
    setMcpOut(JSON.stringify(json, null, 2));
  }

  const drift = data?.sprint_drift_report;
  const stale = data?.stale_work_audit;
  const focus = data?.focus_overload_check;
  const brief = data?.ship_readiness_brief;

  return (
    <main className="mx-auto max-w-6xl px-6 py-8">
      <header className="mb-6">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-3xl font-bold text-slate-900">DriftLens</h1>
          <span className="rounded-full border border-blue-300 bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-800">Forge app · rovo:mcp</span>
          <span className="rounded-full border border-slate-300 bg-white px-3 py-1 text-xs font-semibold text-slate-600">Codegeist 2026 · Apps for Software Teams</span>
        </div>
        <p className="mt-2 text-slate-600">
          Sprint drift, stale work &amp; focus guard for Jira — exposed as MCP tools any agent can call. Demo data: Falcon
          Sprint 24 (2026-12-01 → 2026-12-14, as of 2026-12-10).
        </p>
      </header>

      {error && <div className="mb-4 rounded border border-red-300 bg-red-50 p-4 text-red-800">{error}</div>}
      {!data && !error && <p className="text-slate-500">Loading sprint analysis…</p>}

      {drift && (
        <>
          <section className="mb-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center gap-4">
              <div>
                <div className="text-5xl font-bold text-slate-900">{drift.score}<span className="text-2xl text-slate-400">/100</span></div>
                <div className="mt-1 text-sm text-slate-500">Sprint health · {drift.sprint.name}</div>
              </div>
              <span className={`rounded-full border px-4 py-1.5 text-sm font-bold ${verdictColor(drift.verdict)}`}>{drift.verdict}</span>
              <div className="ml-auto w-full max-w-md">
                <Bar pct={drift.score} color={drift.score >= 80 ? "bg-green-500" : drift.score >= 60 ? "bg-amber-500" : "bg-red-500"} />
                <div className="mt-1 text-xs text-slate-500">0 = off track · 100 = on track</div>
              </div>
            </div>
            <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
              {[
                { label: "Scope growth", value: `${drift.rates.scopeCreepPct}%`, sub: `${drift.points.added} pts added mid-sprint` },
                { label: "Done vs expected", value: `${drift.rates.donePct}%`, sub: `${drift.rates.expectedDonePct}% expected by now` },
                { label: "Unestimated", value: `${drift.rates.unestimatedPct}%`, sub: "of issues have no estimate" },
                { label: "Churn", value: `${drift.rates.churnPct}%`, sub: `${drift.counts.added} added · ${drift.counts.removed} removed` },
              ].map((c) => (
                <div key={c.label} className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                  <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">{c.label}</div>
                  <div className="mt-1 text-2xl font-bold">{c.value}</div>
                  <div className="text-xs text-slate-500">{c.sub}</div>
                </div>
              ))}
            </div>
          </section>

          <nav className="mb-6 flex flex-wrap gap-2">
            {TABS.map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`rounded-full border px-4 py-2 text-sm font-semibold ${tab === t ? "border-blue-600 bg-blue-600 text-white" : "border-slate-300 bg-white text-slate-700"}`}
              >
                {t}
              </button>
            ))}
          </nav>

          {tab === "Sprint health" && (
            <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="mb-4 text-xl font-bold">What is dragging the score down</h2>
              {Object.entries(drift.deductions as Record<string, number>).map(([k, v]) => (
                <div key={k} className="mb-3">
                  <div className="mb-1 flex justify-between text-sm"><span className="font-medium capitalize">{k.replace(/([A-Z])/g, " $1")}</span><span>−{v} pts</span></div>
                  <Bar pct={(v / 35) * 100} color="bg-amber-500" />
                </div>
              ))}
              <h3 className="mb-2 mt-6 font-bold">Findings</h3>
              <ul className="list-disc space-y-1 pl-5 text-slate-700">
                {drift.findings.map((f: AnyObj, i: number) => (
                  <li key={i}><span className="font-semibold">[{f.severity}]</span> {f.text}</li>
                ))}
              </ul>
            </section>
          )}

          {tab === "Stale work" && stale && (
            <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="mb-4 text-xl font-bold">Stale work audit — {stale.counts.stale} stale ({stale.counts.veryStale} very stale) · {stale.counts.blocked} blocked · {stale.counts.unassigned} unassigned</h2>
              <h3 className="mb-2 font-bold">Stale issues</h3>
              <table className="mb-6 w-full text-left text-sm">
                <thead><tr className="border-b text-slate-500"><th className="py-2">Issue</th><th>Summary</th><th>Status</th><th>Quiet for</th><th>Severity</th></tr></thead>
                <tbody>
                  {stale.stale.map((i: AnyObj) => (
                    <tr key={i.key} className="border-b"><td className="py-2 font-mono font-semibold">{i.key}</td><td>{i.summary}</td><td>{i.status}</td><td>{i.ageDays} days</td><td>{i.severity}</td></tr>
                  ))}
                </tbody>
              </table>
              <h3 className="mb-2 font-bold">Blocked</h3>
              <ul className="mb-4 list-disc space-y-1 pl-5 text-slate-700">
                {stale.blocked.map((i: AnyObj) => (
                  <li key={i.key}>{i.key} — blocked {i.blockedDays} day(s){i.blockedBy ? ` by ${i.blockedBy}` : ""}</li>
                ))}
              </ul>
              <h3 className="mb-2 font-bold">Unassigned</h3>
              <p className="text-slate-700">{stale.unassigned.map((i: AnyObj) => i.key).join(", ") || "None"}</p>
            </section>
          )}

          {tab === "Focus" && focus && (
            <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="mb-4 text-xl font-bold">Focus &amp; overload — {focus.counts.inProgress} issues in progress · bus factor {focus.busFactor}</h2>
              <table className="mb-6 w-full text-left text-sm">
                <thead><tr className="border-b text-slate-500"><th className="py-2">Person</th><th>WIP</th><th>Points</th><th>Projects</th><th>Issues</th></tr></thead>
                <tbody>
                  {focus.assignees.map((a: AnyObj) => (
                    <tr key={a.assignee} className="border-b"><td className="py-2 font-semibold">{a.assignee}</td><td>{a.wip}</td><td>{a.points}</td><td>{a.projects.join(", ")}</td><td className="font-mono text-xs">{a.issues.join(", ")}</td></tr>
                  ))}
                </tbody>
              </table>
              <h3 className="mb-2 font-bold">Flags</h3>
              <ul className="list-disc space-y-1 pl-5 text-slate-700">
                {focus.flags.map((f: AnyObj, i: number) => (
                  <li key={i}><span className="font-semibold">[{f.severity}]</span> {f.text}</li>
                ))}
              </ul>
            </section>
          )}

          {tab === "MCP tools" && (
            <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="mb-2 text-xl font-bold">MCP tools — live JSON-RPC</h2>
              <p className="mb-4 text-sm text-slate-600">
                These are the same four tools the Forge app exposes via <code className="rounded bg-slate-100 px-1">rovo:mcp</code>.
                Run one below (real JSON-RPC 2.0 call to <code className="rounded bg-slate-100 px-1">/api/mcp</code>), or connect any MCP client to the stdio server: <code className="rounded bg-slate-100 px-1">node mcp-server/server.mjs</code>.
              </p>
              <div className="mb-4 flex flex-wrap gap-2">
                {TOOLS.map((t) => (
                  <button key={t} onClick={() => runMcp(t)} className={`rounded-full border px-4 py-2 font-mono text-sm ${mcpTool === t && mcpOut ? "border-blue-600 bg-blue-600 text-white" : "border-slate-300 bg-white"}`}>
                    {t}
                  </button>
                ))}
              </div>
              <pre className="max-h-96 overflow-auto rounded-lg bg-slate-900 p-4 text-xs text-green-200">{mcpOut || "Pick a tool to call it."}</pre>
            </section>
          )}

          {tab === "Brief" && brief && (
            <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="mb-4 text-xl font-bold">Ship-readiness brief — {brief.score}/100 · {brief.verdict}</h2>
              <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-slate-700">{brief.markdown}</pre>
            </section>
          )}
        </>
      )}
      <footer className="mt-8 text-xs text-slate-400">
        DriftLens · Codegeist 2026 · All numbers come from the deterministic engine in core/ — nothing is invented. Sample sprint: Falcon Sprint 24.
      </footer>
    </main>
  );
}
