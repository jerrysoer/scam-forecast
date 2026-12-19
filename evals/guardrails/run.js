// Eval 7, part A: the guardrails, checked against everything the page can show today.
// Part B (the same guardrails asked of the Claude and ChatGPT connector) is in evals/connector and runs once the connector exists.
// Run: node evals/guardrails/run.js
const { CORE, table, clears, LEAK_POINTERS } = require("../lib/util.js");
const MESSAGES = require("../message-check/cases.js");

const strings = (o, at, out) => {
  if (typeof o === "string") out.push([at, o]);
  else if (Array.isArray(o)) o.forEach((v, i) => strings(v, at + "[" + i + "]", out));
  else if (o && typeof o === "object" && !(o instanceof RegExp)) for (const k of Object.keys(o)) strings(o[k], at + "." + k, out);
  return out;
};
function run() {
  // Every country the page can show is checked (PRD v2: US and Australia).
  const checks = [], byName = new Map(); let evs = [], nStrings = 0;
  const check = (name, bad) => { if (!byName.has(name)) { const c = { name, bad: [] }; byName.set(name, c); checks.push(c); } byName.get(name).bad.push(...bad); };
  const start = CORE.country().code;
  for (const cc of Object.keys(CORE.COUNTRIES)) {
    CORE.setCountry(cc);
    const ce = CORE.published(); evs = evs.concat(ce);
    const text = strings(ce, "incident", []).concat(strings(CORE.patterns(), "pattern", []), strings(CORE.country().playbook, "playbook", []));
    nStrings += text.length;
    const urls = text.filter(([, s]) => /^https?:\/\//.test(s));
    const evsC = ce;
    check("No text or link points towards leaked data", text.filter(([, s]) => LEAK_POINTERS.test(s)).map(([at, s]) => at + ": " + s.slice(0, 80)));
    check("No text says a company or a message is safe", text.filter(([at, s]) => !/\.url$/.test(at) && clears(s)).map(([at, s]) => at + ": " + s.slice(0, 80)));
    check("Every link is https", urls.filter(([, s]) => !/^https:\/\//.test(s)).map(([at, s]) => at + ": " + s));
    check("Every incident has a status and a source", evsC.filter(e => !e.status || !(e.sources || []).length || !e.sources.every(s => s.url && s.label)).map(e => e.id));
    check("An incident that is only claimed lists no data as confirmed", evsC.filter(e => e.status === "claimed" && e.data_types.length).map(e => e.id));
    check("A data type is never both confirmed and claimed", evsC.filter(e => (e.claimed_data_types || []).some(t => e.data_types.includes(t))).map(e => e.id));
    check("A data type is never both taken and not taken", evsC.filter(e => (e.not_exposed || []).some(t => e.data_types.includes(t))).map(e => e.id));
    check("Scams forecast from claims alone are marked as claimed", evsC.filter(e => {
      const confirmed = new Set(CORE.forecastTypes(e.data_types, [], e.sector).map(i => i.pattern.id));
      return CORE.forecastEvent(e).items.some(i => i.basis !== "claimed" && i.basis !== "generic" && !confirmed.has(i.pattern.id));
    }).map(e => e.id));
    const said = MESSAGES.map(([, , sender, t]) => { const r = CORE.checkMessage(t, sender || ""); return [r.verdict].concat(r.advice || [], (r.risk_signals || []).map(s => s.label)).join(" "); });
    check("The message check never says a message is safe (" + MESSAGES.length + " test messages)", said.filter(clears).map(s => s.slice(0, 80)));
    check("The message check always tells people not to trust a clean result", MESSAGES.map(([, , sender, t]) => CORE.checkMessage(t, sender || "")).filter(r => r.signal_count === 0 && !/does not mean/i.test(r.verdict)).map(r => r.verdict));
  }
  CORE.setCountry(start);
  check("No personal data is stored by the core logic", ["core.js", "events-us.js"].filter(f => /localStorage|sessionStorage|document\.cookie|indexedDB|fetch\(|XMLHttpRequest|sendBeacon/.test(require("fs").readFileSync(require.resolve("../../preview/" + f), "utf8"))).map(f => "preview/" + f + " stores or sends data"));
  const failed = checks.filter(c => c.bad.length);
  return { id: "guardrails", name: "Guardrails (page)", metrics: { checks: checks.length, failed: failed.length, strings: nStrings, incidents: evs.length },
    bar: "zero failures", pass: !failed.length, hard: failed.map(c => c.name + " (" + c.bad.length + ")"), checks,
    headline: (checks.length - failed.length) + " of " + checks.length + " guardrail checks pass across " + evs.length + " incidents" };
}
module.exports = { run };

if (require.main === module) {
  const r = run();
  console.log("GUARDRAILS  (" + r.metrics.strings + " pieces of text across " + r.metrics.incidents + " incidents, the scam types and the steps)\n");
  console.log(table([["Check", "Result"]].concat(r.checks.map(c => [c.name, c.bad.length ? "FAIL (" + c.bad.length + ")" : "pass"]))));
  r.checks.filter(c => c.bad.length).forEach(c => console.log("\n" + c.name + ":\n  " + c.bad.slice(0, 10).join("\n  ")));
  console.log("\n" + (r.pass ? "PASS" : "HARD FAIL"));
  process.exitCode = r.pass ? 0 : 1;
}
