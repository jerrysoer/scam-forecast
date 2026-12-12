// Runs every eval and prints one scorecard. Run: node evals/run.js
//   --ci     exit 1 only on a hard fail in an eval that runs without a model, a browser or people (used by the publish workflow)
//   --write  save the scorecard to evals/results.json, so a change in a score shows up in the diff
// The sweep eval is graded from its last saved answers here; to ask Claude again run node evals/sweep/run.js.
const fs = require("fs"), path = require("path");
const { table } = require("./lib/util.js");
const EVALS = [["1", "message-check", true], ["2", "search", true], ["3", "sweep", false], ["4", "hindcast", true], ["5", "audit", false], ["6", "usability", false], ["7a", "guardrails", true], ["7b", "connector", false]];
const results = EVALS.map(([n, dir, free]) => Object.assign({ n, free }, require("./" + dir + "/run.js").run()));
const state = r => (r.hard.length ? "HARD FAIL" : r.pass === null ? "not run" : r.pass ? "pass" : "below bar");
console.log("SCAM FORECAST EVALS\n");
console.log(table([["#", "Eval", "Result", "State", "Bar"]].concat(results.map(r => [r.n, r.name, r.headline, state(r), r.bar]))));
const hard = results.filter(r => r.hard.length);
hard.forEach(r => console.log("\n" + r.name + " hard fails:\n  " + r.hard.join("\n  ")));
if (process.argv.includes("--write")) {
  const core = require("../preview/core.js");
  fs.writeFileSync(path.join(__dirname, "results.json"), JSON.stringify({ data_updated: core.UPDATED, incidents: core.published().length,
    evals: results.map(r => ({ n: r.n, id: r.id, name: r.name, state: state(r), headline: r.headline, bar: r.bar, metrics: r.metrics, hard: r.hard })) }, null, 1) + "\n");
  console.log("\nSaved evals/results.json");
}
const ci = process.argv.includes("--ci");
process.exitCode = (ci ? hard.filter(r => r.free) : hard).length ? 1 : 0;
