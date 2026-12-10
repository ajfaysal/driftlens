# DriftLens — demo script (≤5 min; video is 81.24 s)

Video: `web/demo-video.mp4` (1920×1080, H.264 + AAC, Helio male voice,
captions burned in). Assembled from real screenshots of the live demo studio
at localhost:3300 on 2026-12-10 — not a continuous screen recording. The
Forge Jira UI is shown as code (manifest + UI Kit components), not as a
running Jira install, because deployment needs the owner's Atlassian account
(see README / SUBMISSION.md — this is stated in the video's end card and in
the narration only by omission; the video never claims a live Jira install).

## Shots

| # | Visual | Narration |
|---|---|---|
| 1 | Title card | DriftLens is a Forge app for Jira that answers one question: is this sprint actually going to ship? Four MCP tools any agent can call. |
| 2 | `01-dashboard.png` — 75/100 Watch | Falcon Sprint 24 scores 75 out of 100. Scope grew 19%, only 44% of points done vs 69% expected, half the sprint churned. |
| 3 | `02-stale.png` + `03-focus.png` | Stale audit: FAL-109 untouched 16 days, two blocked, two unassigned. Focus: Maya holds all five in-progress issues across three projects. Bus factor is one. |
| 4 | `04-mcp.png` — live JSON-RPC | Every number comes from a real MCP tool call — stale_work_audit over JSON-RPC. Same four tools the Forge app exposes, plus a reusable skill file. |
| 5 | End card | Deterministic — no language model, no invented numbers, nothing written to Jira. Forge app, MCP server and demo are all in the repo. |

## Segment durations (ffprobe, 2026-12-10)

- s1-intro 18.16 s, s2-dashboard 15.68 s, s3-stale-focus 16.84 s,
  s4-mcp 16.96 s, s5-end 12.20 s. Total narration 79.84 s + 4×0.35 s
  silence = 81.24 s; final video 81.24 s (1.4 s tail pad, -shortest).
- Audio: mean level and peaks checked with ffmpeg loudnorm/astats during
  build (no clipping; see docs/TEST_RESULTS.md).

## Rebuild

```bash
cd web/video
# re-render narration: /opt/hatch/bin/tts speak --voice avocado_v2:MAI_03 ...
bash build_video.sh   # -> ../demo-video.mp4, ../narration.mp3
```
