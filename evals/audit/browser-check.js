// Opens each sampled page in a real Chrome window and runs the audit snippet on it. Many of these sites refuse
// headless or scripted clients, so this needs Chrome installed and Playwright available:
//   PLAYWRIGHT=/path/to/node_modules/playwright node evals/audit/browser-check.js [--quotes]
// Prints one JSON line per incident. A page that cannot be read (a PDF, a block page) is reported, never guessed.
const { execFileSync } = require("child_process"), path = require("path");
const { chromium } = require(process.env.PLAYWRIGHT || "playwright");
(async () => {
  const args = ["--json"].concat(process.argv.includes("--quotes") ? ["--quotes"] : []);
  const { round, items } = JSON.parse(execFileSync("node", [path.join(__dirname, "sample.js")].concat(args), { maxBuffer: 1e7 }));
  const b = await chromium.launch({ channel: "chrome", headless: false });
  const ctx = await b.newContext({ viewport: { width: 1200, height: 900 } });
  for (const x of items) {
    const p = await ctx.newPage(); let out;
    try {
      const resp = await p.goto(x.open, { waitUntil: "domcontentloaded", timeout: 45000 });
      await p.waitForTimeout(3500);
      const r = JSON.parse(await p.evaluate(x.snippet));
      out = { id: x.id, open: x.open, http: resp && resp.status(), title: (await p.title()).slice(0, 70), chars: r.chars, quotes: r.quotes, not_mentioned: r.not_mentioned };
    } catch (e) { out = { id: x.id, open: x.open, error: String(e).split("\n")[0].slice(0, 140) }; }
    console.log(JSON.stringify(out)); await p.close();
  }
  await b.close();
})();
