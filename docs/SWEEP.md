# Nightly sweep

A Claude scheduled task runs this once a night. It proposes changes as one pull request. Jerry reviews and merges; merging publishes. Nothing about a named company goes live unreviewed.

## What the sweep does
1. Read `HANDOFF.md`, then the guardrails in `docs/ScamForecast-PRD.md` (section 14). They apply to everything below.
2. Look for news from the last 48 hours about data breaches and cyber incidents affecting people in Australia: new incidents, and updates to incidents already in `preview/core.js` (new data types, new counts, a company notice that now exists, scams already being seen).
3. For each finding, prefer the company's own notice. If only a news report quotes the company, say so in the source label. If a site refuses automated access, do not guess: list it under "Needs a browser read" in the pull request.
4. Edit `preview/core.js` only. Follow the existing shapes: `ev(...)` for a new incident, a `NOTICE` entry for what the notice says, short quotes copied exactly, `verified_at` set to the date the page was read (Sydney date). Update `UPDATED`.
5. Update the "37 published events" count checks in `preview/test.js` only if an incident was added. Run `node preview/test.js` and `python3 preview/build.py`. Do not open a pull request with failing tests.
6. Open one pull request against `main` from a branch named `sweep/YYYY-MM-DD`. If nothing changed, open nothing.

## The pull request must say
- Each change in one line, with the link it came from and whether that is the company's own notice or a news report.
- Anything uncertain or conflicting between sources.
- "Needs a browser read": pages that refused automated access.

## Never
- Merge the pull request, or push to `main`.
- Host, link to or describe where to find leaked data.
- State an attacker's claim as fact. Claims are labelled as claims.
- Say a message or a company is safe.
- Add a company on the strength of a single unsourced post.
