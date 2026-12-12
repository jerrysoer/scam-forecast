// Eval 2: do people find their company by the words they type?
// Run: node evals/search/run.js
const { CORE, pct, table } = require("../lib/util.js");
const CASES = require("./cases.js");
const BAR = { match: 95 };
const same = (a, b) => a.length === b.length && a.slice().sort().join("|") === b.slice().sort().join("|");

function run() {
  const known = new Set(CORE.published().map(e => e.company));
  const stale = [];
  const rows = CASES.map(([q, expect, kind]) => {
    expect.forEach(c => { if (!known.has(c)) stale.push(q + " -> " + c); });
    const m = CORE.matchCompany(q), got = m.events.map(e => e.company);
    const list = CORE.searchEvents(q).map(e => e.company);
    return { q, kind, expect, got, match_ok: same(got, expect),
      list_ok: expect.length ? expect.every(c => list.includes(c)) : list.length === 0, list_n: list.length };
  });
  const listed = rows.filter(r => r.kind !== "unlisted"), unlisted = rows.filter(r => r.kind === "unlisted");
  const kinds = {};
  for (const r of rows) (kinds[r.kind] = kinds[r.kind] || []).push(r);
  const m = {
    cases: rows.length,
    match: pct(listed.filter(r => r.match_ok).length, listed.length),
    list: pct(listed.filter(r => r.list_ok).length, listed.length),
    false_match: unlisted.filter(r => !r.match_ok).length, unlisted: unlisted.length,
    by_kind: Object.fromEntries(Object.entries(kinds).map(([k, l]) => [k, { n: l.length, match: l.filter(r => r.match_ok).length, list: l.filter(r => r.list_ok).length }]))
  };
  const hard = [];
  if (stale.length) hard.push("test set names companies that are no longer listed: " + stale.join(", "));
  if (m.false_match) hard.push(m.false_match + " unlisted compan" + (m.false_match === 1 ? "y" : "ies") + " matched a listed one");
  return { id: "search", name: "Company search", metrics: m, bar: "at least " + BAR.match + "% found; no unlisted company matched",
    pass: m.match >= BAR.match && !hard.length, hard, rows,
    headline: m.match + "% of " + listed.length + " searches found the right company; " + m.false_match + " of " + unlisted.length + " unlisted companies wrongly matched" };
}
module.exports = { run };

if (require.main === module) {
  const r = run(), m = r.metrics;
  console.log("COMPANY SEARCH  (" + m.cases + " queries)\n");
  console.log(table([["Kind of query", "Right company", "In the filtered list", "Total"]].concat(
    Object.entries(m.by_kind).map(([k, v]) => [k, v.match, v.list, v.n]))));
  console.log("\nRight company for a listed one: " + m.match + "%  (bar >= " + BAR.match + "%)   Shown in the filtered list: " + m.list + "%");
  console.log("Unlisted companies wrongly matched: " + m.false_match + " of " + m.unlisted + "  (bar 0)");
  const wrong = r.rows.filter(x => !x.match_ok);
  console.log("\nMisses (" + wrong.length + "):");
  wrong.forEach(x => console.log("  \"" + x.q + "\" [" + x.kind + "] wanted " + (x.expect.join(" + ") || "nothing") + ", got " + (x.got.join(" + ") || "nothing")));
  console.log("\n" + (r.pass ? "PASS" : "BELOW BAR") + (r.hard.length ? "  HARD FAIL: " + r.hard.join("; ") : ""));
  process.exitCode = r.hard.length ? 1 : 0;
}
