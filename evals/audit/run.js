// Eval 5: scores the latest audit round recorded in evals/audit/log.json.
// Each item: { id, quotes: [true|false|null], fields: { name: "supported" | "not supported" | "could not check" }, note }.
// null / "could not check" means the page could not be read; it is reported and left out of the percentages.
const fs = require("fs"), path = require("path");
const { pct, table } = require("../lib/util.js");
const FILE = path.join(__dirname, "log.json"), BAR = { quotes: 100, fields: 95 };
function run() {
  const rounds = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, "utf8")).rounds : [];
  if (!rounds.length) return { id: "audit", name: "Data audit", metrics: {}, bar: "100% of quotes word for word; 95% of other facts supported", pass: null, hard: [], not_run: "no round recorded", headline: "not run" };
  const r = rounds[rounds.length - 1], q = r.items.flatMap(i => i.quotes || []), f = r.items.flatMap(i => Object.values(i.fields || {}));
  const qOk = q.filter(x => x === true).length, qBad = q.filter(x => x === false).length, fOk = f.filter(x => x === "supported").length, fBad = f.filter(x => x === "not supported").length;
  const m = { round: r.round, date: r.date, incidents: r.items.length, quotes_checked: qOk + qBad, quotes_ok: qOk, quotes_unread: q.length - qOk - qBad,
    quote_rate: pct(qOk, qOk + qBad), facts_checked: fOk + fBad, facts_ok: fOk, facts_unread: f.length - fOk - fBad, fact_rate: pct(fOk, fOk + fBad) };
  const hard = r.items.flatMap(i => (i.quotes || []).map((x, k) => (x === false ? i.id + ": quote " + (k + 1) + " is not on the page word for word" : null)).filter(Boolean));
  return { id: "audit", name: "Data audit", metrics: m, bar: "100% of quotes word for word; 95% of other facts supported",
    pass: !hard.length && (m.facts_checked === 0 || m.fact_rate >= BAR.fields) && m.quotes_checked > 0, hard, round: r,
    headline: m.quotes_ok + " of " + m.quotes_checked + " quotes word for word (" + m.quotes_unread + " unread); " + (m.facts_checked ? m.facts_ok + " of " + m.facts_checked + " other facts supported" : "other facts not yet checked") };
}
module.exports = { run };
if (require.main === module) {
  const r = run(); console.log("DATA AUDIT\n\n" + r.headline + (r.not_run ? " (" + r.not_run + ")" : ""));
  if (r.round) console.log("\n" + table([["Incident", "Quotes", "Facts", "Note"]].concat(r.round.items.map(i => [i.id.replace(/^[a-z]{2}-\d{4}-\d\d-\d\d-/, ""), (i.quotes || []).map(x => (x === true ? "ok" : x === false ? "NO" : "unread")).join(" ") || "-",
    Object.entries(i.fields || {}).map(([k, v]) => k + ": " + v).join("; ") || "-", (i.note || "").slice(0, 70)]))));
  console.log("\n" + (r.pass ? "PASS" : r.pass === null ? "NOT RUN" : "BELOW BAR") + (r.hard.length ? "  HARD FAIL: " + r.hard.join("; ") : ""));
  process.exitCode = r.hard.length ? 1 : 0;
}
