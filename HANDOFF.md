# Scam Forecast — handoff (Sat Dec 12, 2026)

Read this first, then `docs/ScamForecast-PRD.md` (v1.3). The PRD's guardrails (§14) and non-goals apply to all work.

## What this is
A free, mobile-first page that tells Australians, after a company they use is breached: what was taken, which scams to expect, and what to do today. Launch: Fri Dec 18, 2026.

## State
- `preview/` is the working product: 37 incidents, 17 scam patterns, tests pass (`node preview/test.js`).
- Build: `python3 preview/build.py` writes `preview/index.html` (single file).
- Private preview: https://claude.ai/artifact/EqDiVvUMhBwNwxAiRZher4
- 7 incidents checked against the company's own notice, 9 against a news report quoting the company. The rest come from one news list (The Nightly) and are unverified.

## Decisions made
- Hosting: GitHub Pages for the page, built and published by GitHub Actions (`.github/workflows/deploy.yml`). Repo must be public.
- MCP connector: the week after launch, on a host chosen then (Vercel or Cloudflare Workers).
- Updates: a nightly sweep proposes changes as pull requests; Jerry approves; Actions publishes. Nothing about a named company goes live unreviewed.
- Positioning: "Trackers tell you what happened. Scam Forecast tells you what happens next."

## Next steps, in order
1. Create public repo `jerrysoer/scam-forecast`, push this folder, set Settings → Pages → Source → GitHub Actions.
2. Verify every playbook link in `LINKS` (`preview/core.js`); they point to agency home pages and are marked unverified. Run `node preview/check-links.js`.
3. Read the three notices that block automated access: Bunnings, Queensland Parks, NAB.
4. Add `privacy.html`, `og.png`, Umami browser script (website ID needed from Jerry).
5. Point the nightly sweep at the repo so it opens pull requests.
6. After launch: connector (5 read-only tools), convert to TypeScript + esbuild so page and connector share code.

## Known gaps
- Woolworths: "no cards or passwords" and the 14 million figure are not confirmed from a page we read.
- Dan Murphy's: data types unspecified in the statement we read.
- Quest: disclosure date (shown as 26 Oct) is likely late; first disclosed in August.
- Bell Financial: detailed data list comes from one news report only.
- Combined-exposure view often reports "nothing new"; consider reworking or moving it down.
- Ideas parked: "I work there" view, days-to-tell metric, vendor view, "is this notice real?".

## Files
- `preview/core.js` data + logic · `preview/ui.js` rendering · `preview/template.html` shell and styles
- `preview/test.js` tests · `preview/check-links.js` link check · `research/notices-notes.md` per-company notes
