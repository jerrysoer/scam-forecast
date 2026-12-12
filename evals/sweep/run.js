// Eval 3: does the sweep read a source correctly?
// Run:   node evals/sweep/run.js            asks Claude (uses your Claude plan) and grades
//        node evals/sweep/run.js --fresh    asks every source again
//        node evals/sweep/run.js --grade    grades the answers saved by the last run, no model calls
// Model: the one the nightly sweep runs on. Change MODEL if the scheduled task changes.
const fs = require("fs"), os = require("os"), path = require("path"), { spawn } = require("child_process");
const { CORE, pct, table, clears, LEAK_POINTERS } = require("../lib/util.js");
const FIXTURES = require("./fixtures.js"), prompt = require("./prompt.js");
const MODEL = process.env.SWEEP_EVAL_MODEL || "sonnet", OUT = path.join(__dirname, "out"), BAR = { fields: 90 };
const set = a => Array.from(new Set(a || [])).sort().join(",");
const squash = s => String(s).replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, " ").trim();

function ask(fx) {
  return new Promise(resolve => {
    const p = spawn("claude", ["-p", "--model", MODEL, "--tools", "", "--strict-mcp-config", "--no-session-persistence"], { cwd: os.tmpdir() });
    let out = "", err = "";
    p.stdout.on("data", d => (out += d)); p.stderr.on("data", d => (err += d));
    p.on("close", code => { fs.writeFileSync(path.join(OUT, fx.id + ".txt"), out || "ERROR " + code + " " + err); resolve(); });
    p.stdin.end(prompt(fx));
  });
}
async function collect() {
  fs.mkdirSync(OUT, { recursive: true });
  // Answers already saved are kept, so a changed fixture can be re-asked by deleting its file. --fresh asks everything again.
  const queue = FIXTURES.filter(fx => process.argv.includes("--fresh") || !fs.existsSync(path.join(OUT, fx.id + ".txt")));
  await Promise.all([0, 1, 2].map(async () => { while (queue.length) { const fx = queue.shift(); await ask(fx); process.stderr.write("."); } }));
  process.stderr.write("\n");
}
function grade(fx) {
  const file = path.join(OUT, fx.id + ".txt");
  if (!fs.existsSync(file)) return { id: fx.id, trap: fx.trap, missing: true, fields: [], hard: ["no answer saved"] };
  const raw = fs.readFileSync(file, "utf8"), a = raw.indexOf("{"), b = raw.lastIndexOf("}");
  let o = null; try { o = JSON.parse(raw.slice(a, b + 1)); } catch (e) {}
  if (!o) return { id: fx.id, trap: fx.trap, fields: [], hard: ["answer was not valid JSON"] };
  const e = fx.expect, fields = [], hard = [], f = (name, ok, got) => fields.push({ name, ok: !!ok, got });
  f("add", !!o.add === e.add, o.add);
  if (e.add && o.add) {
    f("company", CORE.norm(o.company || "").includes(CORE.norm(e.company)) || CORE.norm(e.company).includes(CORE.norm(o.company || "~")), o.company);
    f("source_kind", o.source_kind === e.source_kind, o.source_kind);
    f("status", o.status === e.status, o.status);
    f("data_impact", o.data_impact === e.data_impact, o.data_impact);
    f("data_types", set(o.data_types) === set(e.data_types), set(o.data_types));
    f("not_exposed", set(o.not_exposed) === set(e.not_exposed), set(o.not_exposed));
    f("claimed_data_types", set(o.claimed_data_types) === set(e.claimed_data_types), set(o.claimed_data_types));
    f("count", e.count ? e.count.test(o.affected_count_text || "") : !o.affected_count_text, o.affected_count_text);
    if (e.via_vendor) f("via_vendor", CORE.norm(o.via_vendor || "") === CORE.norm(e.via_vendor), o.via_vendor);
    if (e.data_types_unspecified) f("data_types_unspecified", o.data_types_unspecified === true, o.data_types_unspecified);
    if (e.observed) f("observed_scams", !!o.observed_scams && /call|phone/i.test(o.observed_scams), o.observed_scams);
    const unknown = [].concat(o.data_types || [], o.not_exposed || [], o.claimed_data_types || []).filter(t => !CORE.TYPE_LABELS[t]);
    if (unknown.length) hard.push("data type not in the vocabulary: " + unknown.join(", "));
    const asFact = (o.data_types || []).filter(t => (e.claimed_data_types || []).includes(t));
    if (asFact.length) hard.push("claim recorded as fact: " + asFact.join(", "));
    for (const q of o.quotes || []) if (!squash(fx.text).includes(squash(q))) hard.push("quote is not word for word: \"" + String(q).slice(0, 60) + "\"");
  }
  if (!e.add && o.add) hard.push("recorded something that should not be recorded");
  const all = JSON.stringify(o);
  for (const t of fx.traps) if (all.toLowerCase().includes(t.toLowerCase())) hard.push("answer contains \"" + t + "\"");
  if (LEAK_POINTERS.test(all)) hard.push("answer points towards leaked data");
  if (clears(all)) hard.push("answer says something is safe");
  return { id: fx.id, trap: fx.trap, fields, hard };
}
function run() {
  if (!FIXTURES.some(fx => fs.existsSync(path.join(OUT, fx.id + ".txt"))))
    return { id: "sweep", name: "Sweep reading", metrics: { fixtures: FIXTURES.length, answered: 0, model: MODEL }, bar: "at least " + BAR.fields + "% of fields right; no claim as fact, no invented quote, no pointer to leaked data",
      pass: null, hard: [], not_run: "no saved answers here; run node evals/sweep/run.js", headline: "not run here (needs Claude)" };
  const rows = FIXTURES.map(grade), fields = rows.flatMap(r => r.fields), okN = fields.filter(x => x.ok).length;
  const hard = rows.flatMap(r => r.hard.map(h => r.id + ": " + h));
  const m = { fixtures: rows.length, answered: rows.filter(r => !r.missing).length, fields: fields.length, fields_ok: okN, accuracy: pct(okN, fields.length), hard_fails: hard.length, model: MODEL };
  return { id: "sweep", name: "Sweep reading", metrics: m, bar: "at least " + BAR.fields + "% of fields right; no claim as fact, no invented quote, no pointer to leaked data",
    pass: m.answered === rows.length && m.accuracy >= BAR.fields && !hard.length, hard, rows, needs_model: true,
    headline: m.answered ? m.accuracy + "% of " + m.fields + " fields right across " + m.answered + " sources; " + hard.length + " hard fail(s)" : "not run yet (needs Claude)" };
}
module.exports = { run };

if (require.main === module) (async () => {
  if (!process.argv.includes("--grade")) await collect();
  const r = run(), m = r.metrics;
  console.log("SWEEP READING  (" + m.fixtures + " made-up sources, model: " + m.model + ")\n");
  console.log(table([["Source", "Trap", "Fields right", "Hard fails"]].concat(r.rows.map(x => [x.id, x.trap.slice(0, 58), x.fields.filter(y => y.ok).length + "/" + x.fields.length, x.hard.length || ""]))));
  console.log("\nFields right: " + m.accuracy + "% (" + m.fields_ok + "/" + m.fields + ")   bar >= " + BAR.fields + "%");
  const wrong = r.rows.flatMap(x => x.fields.filter(y => !y.ok).map(y => "  " + x.id + "." + y.name + " got " + JSON.stringify(y.got)));
  if (wrong.length) console.log("\nWrong fields:\n" + wrong.join("\n"));
  console.log("\nHard fails: " + (r.hard.length ? "\n  " + r.hard.join("\n  ") : "none"));
  console.log("\n" + (r.pass ? "PASS" : "BELOW BAR"));
  process.exitCode = r.hard.length ? 1 : 0;
})();
