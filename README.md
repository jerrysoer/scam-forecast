# Scam Forecast

After an Australian company is breached: what was taken, which scams to expect, and what to do today.

## Layout

| Path | What it is |
|---|---|
| `preview/core.js` | Incident data, scam patterns, playbook and all matching and forecast logic |
| `preview/ui.js` | Page rendering |
| `preview/template.html` | Page shell and styles |
| `preview/build.py` | Inlines the two scripts into `preview/index.html` |
| `preview/test.js` | Tests: `node preview/test.js` |
| `preview/privacy.html` | Privacy page, published beside the main page |
| `preview/og.html`, `preview/og.png` | Share image and the page it is rendered from |
| `docs/SWEEP.md` | What the nightly sweep does and must never do |
| `docs/ScamForecast-PRD.md` | Product spec |
| `research/notices-notes.md` | Notes on each company's notice |

## Run locally

```
node preview/test.js && python3 preview/build.py
```

Then open `preview/index.html`.

## Publish

Pushing to `main` runs the tests, builds the page and publishes it to GitHub Pages. A failing test blocks the publish. In the repo settings, set Pages → Source to "GitHub Actions" once.

## Rules

- Never host, link to or describe where to find leaked data.
- Every incident shows its status and source. Claims are labelled as claims.
- The message check flags risk. It never says a message is safe.
- No personal data is collected or stored.
