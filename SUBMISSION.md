# DriftLens — Codegeist 2026 submission package

**Status: NOT submitted.** Everything below is ready except the human steps
in §3. Do not submit until §3 is done — the submission needs an installation
link, and that needs a deployed Forge app.

## 1. What to submit on Devpost

- **Hackathon:** Codegeist 2026 — https://codegeist2026.devpost.com/
- **Category:** Apps for Software Teams
- **Bonus prize:** Best app with Atlassian MCP ($1,500, 6 winners)
  — the app exposes all four tools via the `rovo:mcp` module, plus an
  open-source `SKILL.md` (`forge-app/skills/driftlens/SKILL.md`) for
  third-party agents, as the rules explicitly allow.
- **Project name:** DriftLens
- **One-line pitch:** Jira sprint drift, stale work & focus guard, exposed as
  MCP tools any agent can call — deterministic, read-only, no LLM.
- **Public repo:** https://github.com/ajfaysal/driftlens (create first — §3)
- **Demo video:** `web/demo-video.mp4` — upload to YouTube as **public**,
  under 5 minutes (actual: ~81 s), then paste the link.
- **Installation link:** create after `forge deploy` + `forge install`
  (see docs/FORGE_SETUP.md) — judges install and test from this link.
- **Explanation (paste into Devpost):**
  > DriftLens is a Forge app for Jira that scores a sprint 0–100 for drift
  > (scope creep, pace gap, unestimated work, churn), audits stale/blocked/
  > unassigned work, and flags overload and bus-factor risk. The same four
  > analyses are exposed as MCP tools through the `rovo:mcp` module, with a
  > reusable `rovo:skill` SKILL.md for Claude Code / Cursor. A Jira project
  > page shows the sprint health dashboard and an issue panel shows context
  > for the issue being viewed. All tools are read-only (GET) and
  > deterministic — no Forge LLM calls, no invented numbers. A standalone
  > MCP server (stdio + HTTP) and a Next.js demo studio ship in the same
  > repo and run the identical engine, so judges can verify every number
  > without a Jira site.

## 2. Verified prize facts (official Devpost page + rules, 2026-12-10)

See [`docs/VERIFICATION.md`](docs/VERIFICATION.md) for the full record with
sources. Headline figures:

- Deadline **22 Dec 2026, 12:00 PM PT (20:00 UTC)**. Winners ~15 Feb 2027;
  prizes paid within 60 days of winner forms.
- Cash: 1st $15,000 ×3, 2nd $8,000 ×3, 3rd $5,000 ×3; bonus $1,500 ×6 in
  each of 4 tracks (Rovo Agents, Atlassian MCP, Teamwork Graph, Marketplace).
  Total $120,000 cash. One submission can win one main + one bonus prize.
- **Bangladesh is NOT excluded** (official rules list: Brazil, Quebec,
  Russia, Belarus, Crimea, Cuba, Iran, North Korea, Syria, Sudan, Myanmar,
  OFAC countries). No entry fee. Submission-only, no interview.
- ~3,800–9,200 participants reported by secondary sources (figures conflict;
  the official page does not show a count in the fetched text). Expect heavy
  competition — the $1,500 MCP bonus (6 winners) is the realistic target.

## 3. Human steps remaining (owner only, in order)

1. **Create the public GitHub repo `ajfaysal/driftlens`** on github.com
   (the GitHub App cannot create repos — 403, as with every previous
   project), then push the local commit from `~/workspace/hackathons/codegeist/`.
2. **Free Atlassian developer account + free Jira Cloud developer site**
   (https://developer.atlassian.com/cloud/) — sign up, no payment.
3. **`forge login && forge register && forge deploy && forge install`**
   (full checklist in `docs/FORGE_SETUP.md`). `forge register` replaces the
   placeholder `app.id` in `manifest.yml`.
4. **Create the installation link** for judges (Forge docs: distribute your
   apps → start sharing your app) and put it in the Devpost form.
5. **Upload `web/demo-video.mp4` to YouTube as public**, paste the link.
6. **Submit on Devpost** before 22 Dec 2026 12:00 PM PT with the fields in §1.
7. KYC / payment details only if it wins (winner forms, ~Feb 2027).

## 4. What is already done and verified

- Core engine: 8 tests pass, hand-computed score 75/100 Watch on the sample.
- MCP server: 5 tests pass (stdio + HTTP JSON-RPC, real processes).
- Forge manifest: validated with `forge lint` (CLI 13.5.0) — see
  `docs/TEST_RESULTS.md` for the one known validator-lag note (runtime.name)
  and the `app.rovo` Jan-2027 note. `tsc --noEmit` clean.
- Demo studio: `next build` passes (4 routes), live API verified
  (75/Watch via /api/tools and /api/mcp), 4 real 1920×1080 screenshots.
- Demo video: 5 narration segments, Helio male voice, captions burned in.
- No money spent, no accounts created, no secrets in the repo.
