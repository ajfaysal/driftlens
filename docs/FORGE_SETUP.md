# DriftLens — Forge deploy checklist (human steps)

Deployment needs a **free Atlassian developer account** and a free Jira
Cloud developer site. Only the owner can create these — no money, no paid
plan, no interview.

## 1. Accounts (free)

1. Sign up for a free Atlassian Cloud Developer License:
   https://developer.atlassian.com/cloud/ — this gives you a free Jira +
   Confluence + Rovo developer site.
2. Create a free Devpost account and click "Join Hackathon" on
   https://codegeist2026.devpost.com/ (needed to submit, not to build).

## 2. Deploy the app

```bash
cd ~/workspace/hackathons/codegeist/forge-app
npm install --ignore-scripts   # --ignore-scripts: keytar's native build
                               # fails in some sandboxes; the CLI works without it
npm run sync-core              # copy core/*.mjs -> src/core/ (already in sync)
npm run validate               # manifest check (see note below)
forge login                    # Atlassian account from step 1
forge register                 # assigns a real app.id, replacing the
                               # placeholder ari:cloud:ecosystem::app/0000... in manifest.yml
forge deploy
forge install                  # pick your free Jira developer site
```

## 3. Create the installation link for judges

Follow https://developer.atlassian.com/platform/forge/distribute-your-apps/#start-sharing-your-app
— this produces the share/installation link Devpost asks for. Paste it into
the Devpost submission form, with the setup notes in SUBMISSION.md §1.

## 4. External MCP exposure (optional, for the bonus demo)

The `rovo:mcp` tools are available in Rovo Studio once installed. To expose
them to third-party MCP clients (Claude Code, Cursor), a site/org admin must
enable it: **Apps > Sites > your site > Connected apps** → select DriftLens
→ turn on the tools. Endpoint after install:
`https://mcp.atlassian.com/forge/<appId>` (appId = UUID part of `app.id`).

## 5. Known validator notes (read before worrying)

- **`forge lint` (CLI 13.5.0) is the deployment authority.** It passes this
  manifest (one deprecation warning: `app.name` is now managed in the
  Developer Console — harmless).
- **`@forge/manifest` 1.5.1 flags `runtime.name: nodejs24.x`.** Its bundled
  schema predates the current CLI; `forge lint` accepts `runtime.name` and
  the Nov 2026 Forge docs use it. `scripts/validate-manifest.mjs` filters
  this one known item and fails on anything else.
- **`app.rovo` metadata is NOT in the manifest.** The official rovo:mcp docs
  require it for deployments on/after **2027-01-05**, but Forge CLI 13.5.0's
  validator rejects the property today. Codegeist deployment happens before
  2026-12-22, so omitting it is correct now. If you deploy on/after
  2027-01-05, add this block under `app:` (and expect `forge lint` to need
  a newer CLI then):
  ```yaml
  rovo:
    tag: drift
    description: Catch sprint drift, stale work and overload in Jira — as MCP tools for any agent.
    keywords:
      - sprint-drift
      - stale-work
      - focus
  ```
  Constraints from the docs: tag ≤8 chars, description ≤100 chars, keywords
  combined ≤50 chars, MCP server name ≤30 chars ("DriftLens MCP" = 13).
- **`forge lint` needs a TTY on first run** (analytics consent prompt). If it
  fails with "Prompts can not be meaningfully rendered", run it once in a
  terminal, or use `script -qec "npx forge lint" /dev/null` with
  `XDG_CONFIG_HOME` pointed at a writable directory (the default
  `~/.config/@forge` may be root-owned in sandboxes).
- **`forge` commands may try the network** (analytics/update checks). A
  "Client network socket disconnected" error after lint output is a network
  hiccup, not a manifest problem — the lint result above it is what counts.
