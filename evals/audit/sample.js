// Eval 5: is every published fact supported by its source? This picks the week's sample and prints, for each incident,
// the page to open and a snippet to paste into the browser console on that page. The snippet reports whether each quote
// is on the page word for word, and which of the listed data types the page does not seem to mention (those need a read).
// Word for word means every word and mark inside the quote; the closing full stop or comma is ignored, because a news report
// ends a quoted sentence with a comma. Text inside collapsed sections of a page counts.
// Run: node evals/audit/sample.js            this week's 10 (the same 10 all week)
//      node evals/audit/sample.js --quotes   every incident that carries a quote
//      node evals/audit/sample.js --json     machine-readable
// Record what you find in evals/audit/log.json, then run node evals/audit/run.js.
const { CORE } = require("../lib/util.js");
const WORDS = { names: "name", email_addresses: "e-?mail", phone_numbers: "phone|mobile|contact number", physical_addresses: "address", dates_of_birth: "birth|\\bDOB\\b",
  genders: "gender|\\bsex\\b", passwords: "password", usernames: "username|user name|login", credit_cards: "card", bank_account_numbers: "bank|BSB|account number", financial_transactions: "transaction|payment history",
  government_ids: "identity document|identification|\\bID\\b|licen[cs]e|passport", passport_numbers: "passport", drivers_licences: "licen[cs]e", medicare_numbers: "medicare", tax_file_numbers: "tax file|\\bTFN",
  health_information: "health|medical|clinical|patient", booking_details: "booking|reservation|itinerar", loyalty_numbers: "loyalty|rewards|member", purchase_history: "purchase|order", employment_details: "employ|staff|work",
  salary_details: "salary|payroll|\\bpay\\b", ticket_barcodes: "barcode|ticket|pass", trading_account_numbers: "trading|account number|HIN", superannuation_details: "super", security_questions: "security question",
  geographic_locations: "location|suburb|postcode|store", places_of_birth: "place of birth|birth", ip_addresses: "IP address", device_information: "device", social_media_profiles: "social media", abns: "ABN|business number" };
const week = d => { const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); const day = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - day); return t.getUTCFullYear() + "-W" + String(Math.ceil(((t - Date.UTC(t.getUTCFullYear(), 0, 1)) / 864e5 + 1) / 7)).padStart(2, "0"); };
function rng(seed) { let h = 2166136261; for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)) >>> 0) / 4294967296; }
function snippet(e) {
  const types = e.data_types.concat(e.not_exposed || [], e.claimed_data_types || []).filter((t, i, a) => a.indexOf(t) === i);
  return "(()=>{const n=s=>s.replace(/[\\u2018\\u2019]/g,\"'\").replace(/[\\u201c\\u201d]/g,'\"').replace(/[\\u2013\\u2014]/g,'-').replace(/\\s+/g,' ').trim();" +
    "const t=n(document.body.innerText)+' '+n(document.body.textContent);const Q=" + JSON.stringify(e.quotes || []) + ";const W=" + JSON.stringify(Object.fromEntries(types.map(t => [t, WORDS[t] || t.replace(/_/g, " ")]))) + ";" +
    "return JSON.stringify({chars:t.length,quotes:Q.map(q=>t.includes(n(q).replace(/[.,;]$/,''))),not_mentioned:Object.keys(W).filter(k=>!new RegExp(W[k],'i').test(t))})})()";
}
function pick() {
  const evs = CORE.published();
  if (process.argv.includes("--quotes")) return { round: "all quotes", list: evs.filter(e => (e.quotes || []).length) };
  const w = week(new Date()), r = rng(w), pool = evs.slice();
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  return { round: w, list: pool.slice(0, 10) };
}
const { round, list } = pick();
const items = list.map(e => ({ id: e.id, company: e.company, open: (e.quote_source || e.notice_link || e.sources[0]).url, source: (e.quote_source || e.notice_link || e.sources[0]).label,
  status: e.status, data_types: e.data_types, not_exposed: e.not_exposed || [], claimed_data_types: e.claimed_data_types || [], count: e.affected_count_text || null, quotes: e.quotes || [], snippet: snippet(e) }));
if (process.argv.includes("--json")) console.log(JSON.stringify({ round, items }, null, 1));
else { console.log("AUDIT SAMPLE  round " + round + "  (" + items.length + " incidents)\n");
  items.forEach((x, i) => console.log((i + 1) + ". " + x.company + "  [" + x.id + "]\n   Open: " + x.open + "\n   Check: taken = " + (x.data_types.join(", ") || "none listed") + (x.not_exposed.length ? "; not taken = " + x.not_exposed.join(", ") : "") + (x.claimed_data_types.length ? "; claimed only = " + x.claimed_data_types.join(", ") : "") + (x.count ? "; count = " + x.count : "") + "\n   Quotes: " + x.quotes.length + "\n   Console snippet:\n   " + x.snippet + "\n")); }
