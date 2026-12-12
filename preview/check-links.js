// Checks every source and official link in the data. Exit 1 if any link is broken.
// A 401/403/429 means the site refuses automated checks; those are listed for a manual look, not failed.
// So does a connection the site drops or stalls (several .gov.au sites do this to scripts but load in a browser).
// A name that does not resolve, a refused connection or a certificate error still fails.
const C = require("./core.js");
const urls = new Map();
const add = (l, where) => { if (l && l.url) urls.set(l.url, (urls.get(l.url) || []).concat(where)); };
for (const e of C.EVENTS) { add(e.notice_link, e.company); add(e.quote_source, e.company); (e.sources || []).forEach(s => add(s, e.company)); }
for (const [k, l] of Object.entries(C.LINKS || {})) add(l, "playbook:" + k);
const UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36";
(async () => {
  const broken = [], manual = [];
  for (const [url, where] of urls) {
    let status = 0;
    try { const r = await fetch(url, { headers: { "user-agent": UA }, redirect: "follow", signal: AbortSignal.timeout(30000) }); status = r.status; }
    catch (err) { status = String(err.cause && err.cause.code || err.name); }
    const who = Array.from(new Set(where)).slice(0, 3).join(", ");
    if (status === 200) continue;
    const refused = [401, 403, 429, "ERR_HTTP2_STREAM_ERROR", "ECONNRESET", "UND_ERR_SOCKET", "TimeoutError"].includes(status);
    (refused ? manual : broken).push(status + "  " + url + "  (" + who + ")");
  }
  console.log(urls.size + " links checked, " + broken.length + " broken, " + manual.length + " need a manual look");
  if (manual.length) console.log("\nManual look (site refuses automated checks):\n" + manual.join("\n"));
  if (broken.length) console.log("\nBROKEN:\n" + broken.join("\n"));
  process.exit(broken.length ? 1 : 0);
})();
