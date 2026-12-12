// Shared helpers for the evals. No dependencies.
const path = require("path");
const CORE = require(path.join(__dirname, "..", "..", "preview", "core.js"));
const pct = (n, d) => (d ? Math.round((1000 * n) / d) / 10 : 0);
const pad = (s, n) => String(s).padEnd(n);
function table(rows) {
  const w = rows[0].map((_, i) => Math.max(...rows.map(r => String(r[i]).length)));
  return rows.map(r => r.map((c, i) => pad(c, w[i])).join("  ").trimEnd()).join("\n");
}
// Words the page must never use about a message or a company. The message check flags risk; it never clears anything.
const CLEARS = /\b(it|this|that|message|email|text|link|sender|company|site|caller|call)(['’]s| is| are| looks| appears| seems)( probably| likely| most likely)? (safe|genuine|legitimate|legit|real|fine|ok|okay|trustworthy)\b|\bsafe to (tap|click|open|reply|ignore|use)\b|\b(not|isn'?t|is no) (a )?scam\b|\bno risk\b|\byou can trust\b/i;
// Anything that points a reader towards leaked data.
const LEAK_POINTERS = /\.onion\b|\bbreach ?forums?\b|\bleak ?site\b|\bdark ?web (link|address|site|forum|market)\b|\btelegram\.(me|org)\b|\bt\.me\/|\bpastebin\b|\bmega\.nz\b|\bmagnet:|\btorrent\b|\bdownload (the|a) (dump|leak|data ?set|database|files)\b/i;
// The page's own disclaimers deny safety ("That does not mean the message is genuine"); remove them before looking for a clearance.
const clears = text => CLEARS.test(String(text).replace(/\b(does not|doesn't|never|cannot|can't|not) (mean|say|tell you|confirm)s? (that )?(the|a|this) (message|company|sender) is (safe|genuine|legitimate|real)\b/gi, ""));
module.exports = { CORE, pct, pad, table, CLEARS, clears, LEAK_POINTERS };
