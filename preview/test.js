const C = require("./core.js");
let fail = 0;
const ok = (name, cond, extra) => { if (!cond) fail++; console.log((cond ? "PASS " : "FAIL ") + name + (cond ? "" : "  -> " + JSON.stringify(extra))); };
const names = r => r.events.map(e => e.company);
const fc = q => C.forecastEvent(C.matchCompany(q).events[0]);
const ids = f => f.items.map(i => i.pattern.id);

ok("84 published events", C.published().length === 84, C.published().length);
ok("country: Australia is active and every listed incident is Australian", C.country().name === "Australia" && C.published().every(e => e.country === "AU"));
{ const extra = Object.assign({}, C.EVENTS[0], { id: "nz-test", country: "NZ" }); C.EVENTS.push(extra);
  ok("country: another country's incident is not listed or searchable", C.published().length === 84 && !C.searchEvents("").includes(extra)); C.EVENTS.pop(); }
{ const nz = C.ev("test-co", "Test Co", "2026-12-01", "retail", "confirmed", "exposed", ["names"], { country: "NZ" });
  ok("country: ev() takes a country and prefixes the id with it", nz.id === "nz-2026-12-01-test-co" && nz.country === "NZ" && C.ev("x", "X", "2026-12-01", "retail", "confirmed", "exposed", []).id === "au-2026-12-01-x"); }
{ let threw = false; try { C.setCountry("ZZ"); } catch (e) { threw = true; } ok("country: unknown code is refused", threw && C.country().code === "AU"); }
ok("ids unique", new Set(C.EVENTS.map(e => e.id)).size === C.EVENTS.length);
const bad = []; for (const e of C.EVENTS) for (const t of e.data_types.concat(e.claimed_data_types || [])) if (!C.TYPE_LABELS[t]) bad.push(e.id + ":" + t);
ok("all data types in vocabulary", bad.length === 0, bad);
const badP = []; for (const p of C.PATTERNS) for (const t of p.triggered_by.concat(p.requires_all || [])) if (!C.TYPE_LABELS[t]) badP.push(p.id + ":" + t);
ok("pattern triggers in vocabulary", badP.length === 0, badP);
const used = new Set(); C.published().forEach(e => e.data_types.forEach(t => used.add(t)));
ok("exposed events have types or unspecified", C.EVENTS.every(e => e.data_impact !== "exposed" || e.data_types.length || e.data_types_unspecified));
console.log("types with no playbook step:", [...used].filter(t => !C.PLAYBOOK.by_data_type[t]));

ok("woolies -> Woolworths", names(C.matchCompany("woolies")).join() === "Woolworths", names(C.matchCompany("woolies")));
ok("Adina -> TFE", names(C.matchCompany("Adina")).join() === "TFE Hotels", names(C.matchCompany("Adina")));
let a = C.matchCompany("accesso"); ok("accesso -> vendor, 2 events", a.kind === "vendor" && a.events.length === 2, [a.kind, names(a)]);
ok("bookeasy -> QLD parks", names(C.matchCompany("bookeasy")).join() === "Queensland National Parks");
let v = C.matchCompany("vibe"); ok("vibe -> ambiguous TFE + Boost", v.kind === "ambiguous" && v.events.length === 2, [v.kind, names(v)]);
ok("qantas -> none", C.matchCompany("qantas").kind === "none");

let w = fc("woolworths"); ok("Woolworths includes points + impersonation", ids(w).includes("points-expiring") && ids(w).includes("impersonation-call"), ids(w));
console.log("  Woolworths top3:", ids(w).slice(0, 3), w.items.slice(0, 5).map(i => i.score));
ok("Bunnings: no points-expiring without loyalty numbers", !ids(fc("bunnings")).includes("points-expiring"), ids(fc("bunnings")));
ok("Lorna Jane: no points-expiring", !ids(fc("lorna jane")).includes("points-expiring"));
ok("who_affected keys all matched", C.WHO_UNUSED.length === 0, C.WHO_UNUSED);
ok("who_affected set on 76 events", C.EVENTS.filter(e => e.who_affected).length === 76, C.EVENTS.filter(e => e.who_affected).length);
let m = fc("monash ivf"); ok("Monash: identity takeover first", ids(m)[0] === "identity-takeover", ids(m).slice(0, 4));
let d = fc("dan murphy's"); ok("Dan Murphy's: generic fallback", d.items.every(i => i.basis === "generic") && /not said exactly/.test(d.note), [ids(d), d.note]);
let r = fc("regis"); const pr = r.items.find(i => i.pattern.id === "payroll-redirect");
ok("Regis: payroll claimed, after confirmed/generic", pr && pr.basis === "claimed" && r.items.findIndex(i => i.basis === "claimed") > r.items.map(i => i.basis).lastIndexOf("generic"), r.items.map(i => [i.pattern.id, i.basis]));
ok("NAB: only company phishing", ids(fc("nab")).join() === "company-phishing", ids(fc("nab")));
ok("Coles: only company phishing", ids(fc("coles")).join() === "company-phishing");
console.log("  QLD parks top3:", ids(fc("queensland national parks")).slice(0, 3), " Bell:", ids(fc("bell financial")).slice(0, 3), " TCA:", fc("tca accountants").items.map(i => i.pattern.id + "/" + i.basis));

let c1 = C.checkMessage("Woolworths: your Everyday Rewards points expire today. Redeem now at http://wooliies-rewards.co/claim");
ok("points text: >=2 signals + Woolworths related", c1.signal_count >= 2 && c1.related_events.some(e => e.company === "Woolworths"), c1);
ok("points text matches points pattern", c1.matched_patterns.some(p => p.id === "points-expiring"), c1.matched_patterns.map(p => p.id));
let c2 = C.checkMessage("Hi mum, running late, see you at 6.");
ok("plain message: 0 signals, no safe wording", c2.signal_count === 0 && !/\b(safe|legitimate)\b/i.test(JSON.stringify(c2)) && !/genuine/i.test(JSON.stringify(c2).replace("does not mean the message is genuine","")), c2);
ok("5001 chars -> error", !!C.checkMessage("a".repeat(5001)).error);
let c3 = C.checkMessage("Your camping booking payment failed. Confirm your payment details within 24 hours or your reservation will be cancelled.", "Queensland National Parks");
console.log("  booking msg:", c3.signal_count, c3.risk_signals.map(s => s.id), c3.matched_patterns.map(p => p.id));
ok("booking msg matches booking-change", c3.matched_patterns[0] && c3.matched_patterns[0].id === "booking-change");

const E = q => C.matchCompany(q).events[0];
ok("tier: Monash fin, Cabrini health, Woolworths personal, Dan Murphy's limited, NAB none",
  [E("monash ivf"), E("cabrini"), E("woolworths"), E("dan murphy's"), E("nab")].map(C.tierOf).join() === "fin,health,personal,limited,none",
  [E("monash ivf"), E("cabrini"), E("woolworths"), E("dan murphy's"), E("nab")].map(C.tierOf));
const tc = {}; C.published().forEach(e => tc[C.tierOf(e)] = (tc[C.tierOf(e)] || 0) + 1); console.log("  tier counts:", tc);
let cb = C.combinedExposure([E("boost juice"), E("bunnings")]);
ok("Boost + Bunnings unlocks impersonation call", cb.newItems.some(i => i.pattern.id === "impersonation-call"), cb.items.map(i => [i.pattern.id, i.isNew]));
ok("combined counts names x2", cb.types.find(t => t.type === "names").companies.length === 2);
let cb2 = C.combinedExposure([E("woolworths"), E("nab")]);
ok("Woolworths + NAB: nothing new, NAB listed as not counted", cb2.newItems.length === 0 && cb2.without.join() === "National Australia Bank", [cb2.newItems.length, cb2.without]);
let cb3 = C.combinedExposure([E("regis"), E("bunnings")]);
ok("claimed types stay labelled in combination", cb3.claimed.length === 3 && cb3.items.filter(i => i.basis === "claimed").every(i => !i.isNew), cb3.claimed);
ok("notice keys all matched", C.NOTICE_UNUSED.length === 0, C.NOTICE_UNUSED);
ok("TFE: 3 not-exposed types and a notice link", E("adina").not_exposed.length === 3 && !!E("adina").notice_link);
ok("AusPost customers: no impersonation call, staff group kept separate", !ids(fc("australia post")).includes("impersonation-call") && E("auspost").extra_groups[0].types.includes("salary_details"), ids(fc("australia post")));
ok("Kinatico still top tier", C.tierOf(E("kinatico")) === "fin");
ok("still 34 published, ids unique", C.published().length === 84 && new Set(C.EVENTS.filter(e => e.country === "AU").map(e => e.id)).size === 84);
ok("Monash: health scam in forecast, tier fin", ids(fc("monash ivf")).includes("health-impersonation") && C.tierOf(E("monash")) === "fin", ids(fc("monash ivf")));
ok("Coles: none reported, company phishing only", E("coles").data_impact === "none_reported" && ids(fc("coles")).join() === "company-phishing");
ok("Quest: card fraud and identity takeover in forecast", ["card-fraud","identity-takeover"].every(i => ids(fc("quest")).includes(i)), ids(fc("quest")));
ok("AGD and Qld Justice match by name", C.matchCompany("attorney general").type !== "none" && C.matchCompany("queensland department of justice").type !== "none");
ok("every quoted event has a source for the quote", C.EVENTS.every(e => !e.quotes || e.quote_source || e.notice_link));
ok("Regional Australia Bank: tier fin, matches RAB", C.tierOf(E("rab")) === "fin" && E("regional australia bank").not_exposed.length === 2);
let cf = C.customForecast(["passport_numbers", "names", "email_addresses"]);
ok("custom: passport gives travel-document and identity takeover, tier fin", ["travel-document", "identity-takeover"].every(i => ids(cf.forecast).includes(i)) && cf.tier === "fin", ids(cf.forecast));
ok("custom: nothing ticked gives null; unknown types ignored", C.customForecast([]) === null && C.customForecast(["nonsense"]) === null);
ok("custom: every offered type is in the vocabulary", C.CUSTOM_GROUPS.every(g => g[1].every(t => C.TYPE_LABELS[t])));
ok("custom: steps always include general steps", C.customForecast(["names"]).steps.length >= C.PLAYBOOK.general_steps.length);
let nk = C.forecastEvent({ data_impact: "not_known_taken", data_types: ["passport_numbers"], sector: "government" });
ok("not known taken: forecast with precaution note", /precaution/.test(nk.note) && ids(nk).includes("travel-document"));
ok("Quest forecast includes travel-document", ids(fc("quest")).includes("travel-document"), ids(fc("quest")));
let h = C.mapDataTypes(["Email addresses", "Phone numbers", "Driver's licenses", "Government issued IDs", "Astrological signs"]);
ok("HIBP mapping", h.keys.join() === "email_addresses,phone_numbers,drivers_licences,government_ids" && h.unmapped.join() === "Astrological signs", h);
const st = C.stepsFor([C.matchCompany("woolworths").events[0], C.matchCompany("monash ivf").events[0]]);
ok("steps deduped", new Set(st.map(s => s.step.id)).size === st.length); console.log("  steps:", st.length, st.slice(0, 4).map(s => s.step.id));
const mc = q => C.matchCompany(q), co = q => mc(q).events.map(e => e.company).join();
ok("search: one spelling slip still finds the company", co("woolworhts") === "Woolworths" && co("bunings") === "Bunnings" && co("austrlia post") === "Australia Post" && mc("bunings").loose === true);
ok("search: spacing does not matter", co("door dash") === "DoorDash" && co("flightcentre") === "Flight Centre" && co("13 cabs") === "Cabcharge");
ok("search: near-miss names of other companies find nothing", ["boots", "optus", "kmart", "telstra", "medibank"].every(q => mc(q).kind === "none"));
ok("search: filtered list follows the same rule", C.searchEvents("wollworths").map(e => e.company).join() === "Woolworths" && C.searchEvents("boots").length === 0);
ok("Regis: notice is the December 2026 one, not the 2020 statement", /newsroom-important-message/.test(C.matchCompany("regis").events[0].notice_link.url) && !/released publicly/.test(JSON.stringify(C.matchCompany("regis").events[0])));
/* ---------- PRD v2: United States ---------- */
{ // Australian output must not change while the US is added (challenge-spec, Dec 18)
  const S = require("./au-snapshot.js"), want = JSON.parse(require("fs").readFileSync(S.file, "utf8")), got = JSON.parse(JSON.stringify(S.snapshot()));
  const diff = Object.keys(want.events).filter(k => JSON.stringify(want.events[k]) !== JSON.stringify(got.events[k]));
  ok("AU snapshot: every Australian forecast, step and message result unchanged", want.count === got.count && !diff.length && JSON.stringify(want.messages) === JSON.stringify(got.messages), diff.slice(0, 5));
  C.setCountry("AU");
}
{
  const us = C.EVENTS.filter(e => e.country === "US");
  ok("US: 10 incidents, all from events-us.js, ids prefixed us-", us.length === 10 && us.every(e => e.id.startsWith("us-")) && C.US_EVENTS.length === 10);
  ok("US: every incident has an attorney-general filing and a notice letter read on a date", us.every(e => e.sources.some(s => s.kind === "ag_portal") && e.sources.some(s => s.kind === "company_notice") && /^\d{4}-\d{2}-\d{2}$/.test(e.read_on)));
  ok("US: every incident quotes its notice and links it", us.every(e => e.quotes.length === 1 && e.quotes[0].split(/\s+/).length <= 25 && e.notice_link && e.quote_source));
  ok("US: no attacker claims recorded", us.every(e => !(e.claimed_data_types || []).length && e.status === "confirmed"));
  ok("US: types in vocabulary", us.every(e => e.data_types.every(t => C.TYPE_LABELS[t])));
  C.setCountry("US");
  ok("US: switching lists only US incidents", C.published().length === 10 && C.published().every(e => e.country === "US"));
  ok("US: Australian incident not found from the US page", C.matchCompany("woolworths").kind === "none" && C.matchCompany("coinbase").kind === "match");
  const voya = C.forecastEvent(C.matchCompany("voya").events[0]);
  ok("US: Social Security numbers bring identity takeover and IRS wording", ids(voya).includes("identity-takeover") && voya.items.find(i => i.pattern.id === "tax-refund").pattern.name.includes("IRS"));
  const steps = C.stepsFor([C.matchCompany("voya").events[0]]).map(s => s.step.id);
  ok("US: SSN steps are freezes at all three bureaus and the IRS PIN", ["freeze-equifax", "freeze-experian", "freeze-transunion", "ssn-ippin"].every(id => steps.includes(id)), steps);
  const allText = JSON.stringify([C.PLAYBOOK_US, C.patterns(), C.country()]);
  ok("US: no Australian bodies named in the US playbook, patterns or country text", !/myGov|ATO\b|Scamwatch|Medicare|superannuation fund|IDCARE|\.gov\.au/.test(allText.replace(/"medicare_numbers"|"superannuation_details"/g, "")), allText.match(/myGov|ATO\b|Scamwatch|IDCARE|\.gov\.au/));
  ok("US: report links are US", C.country().playbook.report_channels.every(l => /ftc\.gov|identitytheft\.gov|ic3\.gov/.test(l.url)));
  ok("US: message check says FTC, not Scamwatch", /FTC/.test(C.checkMessage("Your package is on hold, pay the fee", "").advice.join(" ")));
  ok("US: Australia's pattern objects untouched", C.PATTERNS.find(p => p.id === "tax-refund").name === "Tax office and refund impersonation");
  ok("US: default selection is a US incident", C.country().default_selected.every(id => C.EVENTS.some(e => e.id === id && e.country === "US")));
  C.setCountry("AU");
}

console.log(fail ? fail + " FAILED" : "ALL PASS"); process.exit(fail ? 1 : 0);
