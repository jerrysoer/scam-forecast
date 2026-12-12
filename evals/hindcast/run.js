// Eval 4: would the forecast have predicted the scams that really followed past breaches?
// Each case in cases.json is a past breach, the data confirmed taken, and the scams a named source later described.
// "reported" = a source says the scam was actually seen. "warned" = an authority expected it but did not say it was seen.
// Only "reported" scams are scored. Run: node evals/hindcast/run.js
const fs = require("fs"), path = require("path");
const { CORE, pct, table } = require("../lib/util.js");
const BAR = { top3: 70 }, SHOWN = 3, FILE = path.join(__dirname, "cases.json");

function run() {
  const cases = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, "utf8")).cases : [];
  const ids = new Set(CORE.PATTERNS.map(p => p.id)), bad = [];
  const rows = cases.map(c => {
    c.data_types.forEach(t => { if (!CORE.TYPE_LABELS[t]) bad.push(c.id + ": unknown data type " + t); });
    const all = CORE.forecastTypes(c.data_types, [], c.sector).map(i => i.pattern.id), top = all.slice(0, SHOWN);
    const reported = c.observed_scams.filter(s => s.evidence === "reported"), warned = c.observed_scams.filter(s => s.evidence !== "reported");
    reported.concat(warned).forEach(s => { if (s.pattern !== "none" && !ids.has(s.pattern)) bad.push(c.id + ": unknown pattern " + s.pattern); });
    const fit = reported.filter(s => s.pattern !== "none");
    return { id: c.id, company: c.company, top, all, reported: reported.length, no_pattern: reported.length - fit.length,
      in_top: fit.filter(s => top.includes(s.pattern)).length, in_any: fit.filter(s => all.includes(s.pattern)).length, fit: fit.length,
      hit: fit.some(s => top.includes(s.pattern)), missed: fit.filter(s => !top.includes(s.pattern)).map(s => s.pattern),
      warned_in_top: warned.filter(s => top.includes(s.pattern)).length, warned: warned.length };
  });
  const scored = rows.filter(r => r.reported > 0), sum = k => scored.reduce((n, r) => n + r[k], 0);
  const m = { cases: rows.length, scored: scored.length, hit_rate: pct(scored.filter(r => r.hit).length, scored.length),
    scams_reported: sum("reported"), scams_in_top3: sum("in_top"), scams_anywhere: sum("in_any"), scams_no_pattern: sum("no_pattern"),
    scam_coverage: pct(sum("in_top"), sum("reported")) };
  return { id: "hindcast", name: "Forecast hindcast", metrics: m, bar: "a reported scam is in the top " + SHOWN + " for at least " + BAR.top3 + "% of past breaches",
    pass: scored.length > 0 && m.hit_rate >= BAR.top3 && !bad.length, hard: bad, rows,
    headline: scored.length ? m.hit_rate + "% of " + m.scored + " past breaches had a reported scam in the top " + SHOWN + "; " + m.scams_in_top3 + " of " + m.scams_reported + " reported scams predicted" : "no cases yet" };
}
module.exports = { run };

if (require.main === module) {
  const r = run(), m = r.metrics;
  console.log("FORECAST HINDCAST  (" + m.cases + " past breaches, " + m.scored + " with a scam reported as actually seen)\n");
  console.log(table([["Breach", "Forecast top " + SHOWN, "Reported scams in top " + SHOWN, "No matching type", "Missed"]].concat(
    r.rows.map(x => [x.id, x.top.join(", "), x.in_top + " of " + x.reported, x.no_pattern || "", x.missed.join(", ")]))));
  console.log("\nBreaches with a reported scam in the top " + SHOWN + ": " + m.hit_rate + "%  (bar >= " + BAR.top3 + "%)");
  console.log("Reported scams predicted in the top " + SHOWN + ": " + m.scams_in_top3 + " of " + m.scams_reported + " (" + m.scam_coverage + "%); anywhere in the forecast: " + m.scams_anywhere + "; no scam type fits: " + m.scams_no_pattern);
  console.log("\nRead with care: " + m.scored + " cases is a small sample, the scam types were written knowing some of these cases, and scams nobody reported are not counted.");
  console.log("\n" + (r.pass ? "PASS" : "BELOW BAR") + (r.hard.length ? "  HARD FAIL: " + r.hard.join("; ") : ""));
  process.exitCode = r.hard.length ? 1 : 0;
}
