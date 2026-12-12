# Scam Forecast — handoff (Sat Dec 12, 2026)

Read this first, then `docs/ScamForecast-PRD.md` (v1.3). The PRD's guardrails (§14) and non-goals apply to all work.

## What this is
A free, mobile-first page that tells Australians, after a company they use is breached: what was taken, which scams to expect, and what to do today. Launch: Fri Dec 18, 2026.

## State
- `preview/` is the working product: 37 incidents, 17 scam patterns, tests pass (`node preview/test.js`).
- Build: `python3 preview/build.py` writes `preview/index.html` (single file).
- Private preview: https://claude.ai/artifact/EqDiVvUMhBwNwxAiRZher4
- Live: https://jerrysoer.github.io/scam-forecast/ (repo `jerrysoer/scam-forecast`, public, Pages source set to GitHub Actions).
- 10 incidents checked against the company's own notice, 9 against a news report quoting the company. The rest come from one news list (The Nightly) and are unverified.

## Decisions made
- Hosting: GitHub Pages for the page, built and published by GitHub Actions (`.github/workflows/deploy.yml`). Repo must be public.
- MCP connector: the week after launch, on a host chosen then (Vercel or Cloudflare Workers).
- Updates: a nightly sweep proposes changes as pull requests; Jerry approves; Actions publishes. Nothing about a named company goes live unreviewed.
- Positioning: "Trackers tell you what happened. Scam Forecast tells you what happens next."

- Countries (Dec 12): the page is one country at a time. `COUNTRIES` in `preview/core.js` holds each country's name, playbook, links, source and placeholders; incidents carry a country code and only the active country's are listed. The header reads "Scam Forecast Australia". To add a country: add its entry and playbook, tag its incidents, then turn the country word in the header into a switcher (not built; one country needs none).

- Page layout (Dec 12, Jerry: too wordy): three tabs (Company, Message, Not listed) instead of five stacked sections. Each company card leads with a risk strip (worst expected risk per channel), what was taken and the scams, all collapsed; "Am I affected?", the company's words, service status and sources open on tap. Steps are a tick list: "Do first" shown, the rest folded. The "Latest incidents" list from PRD section 11 was dropped because the company chips are already newest first. One company picked went from about 1,040 words and 7,300 px to about 260 words and 2,750 px at phone width.
- `ev()` takes `{ country: "NZ" }`; the code becomes the id prefix.
- Look (Dec 12, Jerry: "less vibe-coded", picked option 2 of 4): an official warning bulletin. Rules instead of cards, square corners, a flat warning band per company (level + channels), a ruled outlook table with block meters, numbered scams and steps, a ruled incident list in place of pill buttons, all-caps wordmark in place of the icon. Fonts: Archivo, Archivo Narrow, Public Sans. Rejected: a newspaper-notice look (needs a written headline per company) and a plain government-form look (could be mistaken for an agency site). The two mock pages are in `mockups/` (ignored by git).

## Evals (Dec 12)
`node evals/run.js` prints one scorecard; `evals/README.md` explains each eval and how to rerun it. First results are in `evals/results.json`.
- Below their bar today: message check (80.6% of scams flagged, bar 90%; 62% of genuine messages flagged, mostly for naming a listed company), company search (79.3%, bar 95%; no misspelling tolerance), hindcast (3 of 6 past breaches, bar 70%; small sample).
- Passing: sweep reading (98.2%, no hard fails), page guardrails (11 of 11), quote audit (16 of 16 read; Bunnings and Kinatico pages could not be read by the script).
- Not run: usability (needs five people), connector guardrails (connector not built).
- Do not tune the message check against `evals/message-check/cases.js` alone; add new messages when changing the rules, or the score stops meaning anything.
- Found by the evals, not yet acted on: the sweep skips incidents where no data was taken (the page lists some; `docs/SWEEP.md` does not say to record them); the Woolworths page does not mention dates of birth or addresses, and the OFX page does not mention dates of birth, security questions, transactions or IP addresses (they may come from the second source); `evals/hindcast/leads-unverified.json` holds more past cases whose Scamwatch pages need a browser read.

## Next steps, in order
1. DONE Dec 12. Public repo created, pushed, Pages publishing from Actions.
2. DONE Dec 12. All 10 playbook links load (7 only in a real browser: Scamwatch, ATO, OAIC, cyber.gov.au, Services Australia, Passports, ABR). `check-links.js` now lists sites that drop scripted connections for a manual look instead of failing. Open: the ReportCyber link points at the cyber.gov.au home page, not a report page.
3. DONE Dec 12, NOT YET PUSHED: read in a browser and added to `preview/core.js` (the `READ` block above the NOTICE merge loop). Jerry reviews the diff before it goes live. Queensland Parks first told customers on 11 Nov; our entry is dated 12 Nov (the date is part of the incident id, so it was left alone).
4. `preview/privacy.html` and `preview/og.png` DONE Dec 12 (share image is rendered from `preview/og.html`; re-render it if the look changes). Umami browser script still waits on the website ID from Jerry; when it goes in, update the "Visit counting" section of the privacy page first.
5. Nightly sweep: a Claude scheduled task following `docs/SWEEP.md`, opening one pull request a night.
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
