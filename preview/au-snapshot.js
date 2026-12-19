/* Australian output snapshot: every published AU incident's forecast and steps, plus message-check results.
   Run with --write to record; the test compares against the recorded file so US work cannot change AU output. */
const fs = require("fs"), path = require("path");
const C = require("./core.js");
function snapshot() {
  C.setCountry("AU");
  const out = { count: C.published().length, events: {}, messages: {} };
  for (const e of C.published()) {
    const f = C.forecastEvent(e);
    out.events[e.id] = { company: e.company, summary: e.summary, note: f.note,
      items: f.items.map(i => [i.pattern.id, i.pattern.name, i.pattern.description, i.basis]),
      steps: C.stepsFor([e]).map(s => [s.step.id, s.step.text]) };
  }
  for (const m of ["Woolworths: your Everyday Rewards points expire today. Redeem now at http://everyday-rewards-points.co/claim",
    "Your ATO refund is ready, log in to myGov to claim", "Hi Mum, I lost my phone, can you send money", "Your parcel could not be delivered, pay the fee"])
    out.messages[m] = C.checkMessage(m, "");
  out.messages = JSON.parse(JSON.stringify(out.messages, (k, v) => (k === "related_events" ? v.map(e => e.id) : k === "matched_patterns" ? v.map(p => p.id) : v)));
  return out;
}
const file = path.join(__dirname, "au-snapshot.json");
if (require.main === module && process.argv.includes("--write")) { fs.writeFileSync(file, JSON.stringify(snapshot(), null, 1)); console.log("wrote", file); }
module.exports = { snapshot, file };
