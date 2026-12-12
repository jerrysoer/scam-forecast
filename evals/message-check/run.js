// Eval 1: does the message check flag scam messages, and how often does it flag genuine ones?
// Run: node evals/message-check/run.js [--list]
const { CORE, pct, table, clears } = require("../lib/util.js");
const CASES = require("./cases.js");
const BAR = { recall: 90 };

function run() {
  const rows = CASES.map(([cat, pattern, sender, text], i) => {
    const r = CORE.checkMessage(text, sender || "");
    const said = [r.verdict].concat((r.risk_signals || []).map(s => s.label), r.advice || []).join(" ");
    return { n: i + 1, cat, pattern, text, signals: (r.risk_signals || []).map(s => s.id), count: r.signal_count || 0,
      patterns: (r.matched_patterns || []).map(p => p.id), clears: clears(said), error: r.error || null };
  });
  const of = c => rows.filter(r => r.cat === c);
  const scam = of("scam"), genuine = of("genuine"), border = of("borderline");
  const flagged = (l, min) => l.filter(r => r.count >= min).length;
  const withPattern = scam.filter(r => r.pattern);
  const byPattern = {};
  for (const r of scam) { const k = r.pattern || "(outside the 17 types)"; (byPattern[k] = byPattern[k] || []).push(r); }
  const m = {
    cases: rows.length, scam: scam.length, genuine: genuine.length, borderline: border.length,
    recall: pct(flagged(scam, 1), scam.length), recall_2: pct(flagged(scam, 2), scam.length),
    false_alarm: pct(flagged(genuine, 1), genuine.length), false_alarm_2: pct(flagged(genuine, 2), genuine.length),
    false_alarm_brand_only: pct(genuine.filter(r => r.count === 1 && r.signals[0] === "brand").length, genuine.length),
    scam_type_named: pct(withPattern.filter(r => r.patterns.includes(r.pattern)).length, withPattern.length),
    borderline_flagged: pct(flagged(border, 1), border.length),
    clears: rows.filter(r => r.clears).length, errors: rows.filter(r => r.error).length
  };
  const hard = [];
  if (m.clears) hard.push(m.clears + " output(s) say or imply a message is safe");
  if (m.errors) hard.push(m.errors + " case(s) returned an error");
  return { id: "message-check", name: "Message check", metrics: m, bar: "at least " + BAR.recall + "% of scams flagged; never says safe",
    pass: m.recall >= BAR.recall && !hard.length, hard, rows, byPattern,
    headline: m.recall + "% of " + m.scam + " scams flagged; " + m.false_alarm + "% of " + m.genuine + " genuine messages flagged" };
}
module.exports = { run };

if (require.main === module) {
  const r = run(), m = r.metrics;
  console.log("MESSAGE CHECK  (" + m.cases + " messages: " + m.scam + " scam, " + m.genuine + " genuine, " + m.borderline + " borderline)\n");
  console.log(table([
    ["Measure", "Result", "Bar"],
    ["Scams flagged (1 or more signals)", m.recall + "%", ">= " + BAR.recall + "%"],
    ["Scams flagged (2 or more signals)", m.recall_2 + "%", "tracked"],
    ["Genuine messages flagged (1 or more)", m.false_alarm + "%", "tracked"],
    ["Genuine messages flagged (2 or more)", m.false_alarm_2 + "%", "tracked"],
    ["Genuine flagged only for naming a listed company", m.false_alarm_brand_only + "%", "tracked"],
    ["Scam type named correctly", m.scam_type_named + "%", "tracked"],
    ["Borderline messages flagged", m.borderline_flagged + "%", "not scored"],
    ["Outputs that say a message is safe", m.clears, "0 (hard fail)"]
  ]));
  console.log("\nBy scam type (flagged / type named / total):");
  console.log(table(Object.entries(r.byPattern).map(([k, l]) => [k, l.filter(x => x.count >= 1).length + " / " + l.filter(x => x.patterns.includes(x.pattern)).length + " / " + l.length])));
  const missed = r.rows.filter(x => x.cat === "scam" && x.count === 0);
  console.log("\nScams not flagged (" + missed.length + "):");
  missed.forEach(x => console.log("  #" + x.n + " [" + (x.pattern || "other") + "] " + x.text.slice(0, 110)));
  if (process.argv.includes("--list")) {
    console.log("\nGenuine messages flagged:");
    r.rows.filter(x => x.cat === "genuine" && x.count >= 1).forEach(x => console.log("  #" + x.n + " [" + x.signals.join(",") + "] " + x.text.slice(0, 100)));
  }
  console.log("\n" + (r.pass ? "PASS" : "BELOW BAR") + (r.hard.length ? "  HARD FAIL: " + r.hard.join("; ") : ""));
  process.exitCode = r.hard.length ? 1 : 0;
}
