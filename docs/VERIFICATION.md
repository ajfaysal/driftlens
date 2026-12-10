# DriftLens — prize verification record

Verified **2026-12-10** against the official Devpost page and official rules
(https://codegeist2026.devpost.com/ and /rules, crawled 12:16 UTC). Per the
prize-verification skill: per-place payouts, winner counts, deadline,
payout timing, cost, eligibility and rules are recorded here, not as a
headline total.

## Verified figures

| Item | Verified value | Source |
|---|---|---|
| Hackathon | Codegeist 2026 — "Build with context. Ship with confidence." | official Devpost overview |
| Deadline | **22 Dec 2026, 12:00 PM PT (20:00 UTC)** | official rules §1 + overview event window (27 Oct–22 Dec) |
| Judging | 5 Jan – 3 Feb 2027 | official rules §1 |
| Winners announced | ~15 Feb 2027, 9:00 AM PT | official rules §1 |
| Payout timing | Within 60 days of receipt of completed winner forms | secondary rules summary (launchpanda/reconscribe); official page states prizes delivered per rules |
| 1st place | **$15,000 cash × 3** (one per category) + 2 Team 2027 tickets (travel excluded) + blog + swag | official overview prizes |
| 2nd place | **$8,000 cash × 3** | official overview prizes |
| 3rd place | **$5,000 cash × 3** | official overview prizes |
| Best Agents (Rovo) | **$1,500 × 6** | official overview prizes |
| Best app with Atlassian MCP | **$1,500 × 6** — Forge app exposing tools via the Atlassian MCP server using the `rovo:mcp` module; may combine with open-source skill.md files | official overview + official rules §4 |
| Best Teamwork Graph | **$1,500 × 6** | official overview prizes |
| Best Marketplace app | **$1,500 × 6** — must be published or submitted for listing | official overview prizes |
| Participation | Swag pack × 300 (non-cash, first-come first-served, max 4 per submission) | official overview prizes |
| Total cash | **$120,000** (9 category + 24 bonus awards) | official overview |
| Stacking | One submission: max one main + one bonus prize | rules summary |
| Entry cost | **$0 — no purchase or payment necessary** | official rules header |
| Eligibility | Age of majority where resident. **NOT open to:** Brazil, Quebec, Russia, Belarus, Crimea, Cuba, Iran, North Korea, Syria, Sudan, Myanmar, OFAC countries. **Bangladesh is NOT excluded.** | official rules §3 (verbatim list) |
| Interview / call | None found. Submission-only: installation link + video + form. | official rules §4 |
| AI rules | No ban on AI-written code or agent-built work found in the rules. Entry must be the entrant's original work, solely owned. Forge LLM use is optional; Codegeist provides no LLM credits. | official rules §4 + overview note |
| What to build | Forge app integrating ≥1 of Jira, Confluence, JSM, Bitbucket, Teamwork Graph, Rovo; new or rebuilt on Forge after 27 Oct 2026 with a manifest + ≥1 Forge module | official rules §4 |
| What to submit | Installation link + instructions, demo video **under 5 minutes, public on YouTube**, category + bonus selection, explanation of how it meets the Forge requirement | official rules §4 |
| Judging | Technical implementation 20%, design 20%, potential impact 20%, innovation 20%, presentation 20% | official overview |
| Accounts needed (human) | Free Devpost account (register), free Atlassian Cloud Developer License for Forge, free Jira developer site for install/test | official rules §4 |

## Figures NOT verified / conflicting

- **Participant count:** one secondary source says 3,788 (17 Nov), another
  says 9,209 registered. The official page text fetched on 2026-12-10 shows
  no count. Treat as "thousands"; do not quote a precise number.
- **Payout timing:** the "within 60 days" figure comes from secondary rules
  summaries, not from the fetched rules text (which continues past line 226
  and was not fully read). Re-verify on the full rules page at submission.
- **Forge `app.rovo` metadata:** the rovo:mcp docs require it for deployments
  from 2027-01-05, but Forge CLI 13.5.0's validator rejects it today. See
  docs/TEST_RESULTS.md.

## Comparison (why the MCP bonus is the target)

The $15,000 category wins go to 3 projects across ~thousands of entrants in
a new stack (Forge). The MCP bonus pays $1,500 to **6** projects for a
narrowly-scoped, checkable requirement (a Forge app exposing tools via
`rovo:mcp`). DriftLens is built exactly to that requirement, plus a
`rovo:skill` SKILL.md, which the rules explicitly allow combining.
No win is guaranteed.
