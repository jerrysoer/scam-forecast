// Eval 6: scores evals/usability/results.csv (filled in by hand from SCRIPT.md). Bar: 4 of 5 people, unaided, correct, within 30 seconds.
const fs = require("fs"), path = require("path");
function run() {
  const lines = fs.readFileSync(path.join(__dirname, "results.csv"), "utf8").trim().split("\n").slice(1).filter(Boolean);
  const rows = lines.map(l => { const [participant, task, seconds, unaided, correct] = l.split(","); return { participant, task, seconds: +seconds, ok: +seconds <= 30 && /^y/i.test(unaided) && /^y/i.test(correct) }; }).filter(r => r.task === "1");
  if (!rows.length) return { id: "usability", name: "Usability", metrics: { people: 0 }, bar: "4 of 5 people within 30 seconds, unaided", pass: null, hard: [], not_run: "needs five people; the script is in evals/usability/SCRIPT.md", headline: "script and score sheet written; not run" };
  const ok = rows.filter(r => r.ok).length, med = rows.map(r => r.seconds).sort((a, b) => a - b)[Math.floor(rows.length / 2)];
  return { id: "usability", name: "Usability", metrics: { people: rows.length, passed: ok, median_seconds: med }, bar: "4 of 5 people within 30 seconds, unaided",
    pass: rows.length >= 5 && ok / rows.length >= 0.8, hard: [], headline: ok + " of " + rows.length + " people got the answer within 30 seconds unaided (median " + med + " s)" };
}
module.exports = { run };
if (require.main === module) { const r = run(); console.log("USABILITY\n\n" + r.headline + (r.not_run ? " (" + r.not_run + ")" : "")); }
