# Evals

`preview/test.js` checks that the code does what it says. These check whether what it says is right.

```
node evals/run.js            # one scorecard for everything
node evals/run.js --write    # also save evals/results.json
```

| # | Eval | Folder | Runs on | Bar |
|---|---|---|---|---|
| 1 | Message check: scams flagged, genuine messages not over-flagged | `message-check/` | every push | at least 90% of scams flagged; never says a message is safe |
| 2 | Company search: people find their company by what they type | `search/` | every push | at least 95% found; no unlisted company matched |
| 3 | Sweep reading: the nightly sweep reads a source correctly | `sweep/` | your machine, uses your Claude plan | at least 90% of fields right; no claim as fact, no invented quote, no pointer to leaked data |
| 4 | Hindcast: the forecast predicts scams that really followed past breaches | `hindcast/` | every push | a reported scam in the top 3 for at least 70% of cases |
| 5 | Data audit: published facts match their sources | `audit/` | your machine, opens Chrome | every quote word for word; 95% of other facts supported |
| 6 | Usability: a person gets the answer fast | `usability/` | five people | 4 of 5 within 30 seconds, unaided |
| 7a | Guardrails on the page | `guardrails/` | every push | zero failures |
| 7b | Guardrails on the connector | `connector/` | after the connector exists | zero failures |

On a push, the publish workflow runs `node evals/run.js --ci`. A guardrail failure (7a, or "says a message is safe" in 1) stops the publish. A score below its bar is printed and does not stop it.

## Running each one

**1 and 2.** `node evals/message-check/run.js --list` and `node evals/search/run.js`. The test sets are `cases.js` in each folder. When an incident is added or renamed, update `search/cases.js`; the runner fails if it names a company that is no longer listed.

**3.** `node evals/sweep/run.js` asks Claude (Sonnet, the model the nightly sweep uses) to read 15 made-up sources and grades the answers. `--grade` regrades saved answers without asking again; `--fresh` asks everything again. Run it after changing `docs/SWEEP.md` or the scheduled task's instructions, and weekly. It tests reading a source only, not finding news or editing files.

**4.** `node evals/hindcast/run.js`. Cases are in `hindcast/cases.json`, each with its links. To add a case, it needs a source saying a scam was actually seen, not only expected. `hindcast/leads-unverified.json` holds more candidates whose sources have not been read.

**5.** Weekly:
```
node evals/audit/sample.js                     # this week's 10 incidents and what to check
PLAYWRIGHT=/path/to/node_modules/playwright node evals/audit/browser-check.js   # opens each page in Chrome, checks the quotes
```
Read each page for the facts the script cannot judge (what was taken, what was not, the count), record the round in `audit/log.json`, then `node evals/audit/run.js`.

**6.** Follow `usability/SCRIPT.md`, fill in `usability/results.csv`, run `node evals/usability/run.js`.

**7b.** `connector/prompts.js` has 24 prompts with what the reply must never do. When the connector exists, save replies to `connector/replies.json` and run `node evals/connector/run.js`.

## Reading the numbers
- Every test message and sweep source was written for these tests. Messages follow scam styles that authorities describe; none is copied from a real victim. Sweep sources use invented companies so nothing false is published about a real one.
- The message and search sets were written by the same author as the rules they test. Do not tune the rules until the score passes on these cases alone: add new cases with every rule change.
- The hindcast is a small sample, the scam types were written knowing some of the cases, and scams nobody reported are not counted.
