const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const errs = [];
  for (const scheme of ['light','dark']) {
    const p = await b.newPage({ viewport: { width: 375, height: 800 }, deviceScaleFactor: 1, colorScheme: scheme });
    p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type()==='error') errs.push(m.text()); });
    await p.goto('file://' + __dirname + '/index.html'); await p.waitForTimeout(800);
    if (scheme==='light') {
      await p.click('#check-example'); await p.click('#check-form .primary');
      await p.click('text=Regis Healthcare').catch(()=>{});
      const ov = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      console.log('h-overflow px:', ov, 'cards:', await p.locator('.card').count());
    }
    await p.screenshot({ path: `/tmp/claude-0/s/049650463584/scratchpad/shot-${scheme}.png`, fullPage: true });
  }
  console.log('errors:', errs); await b.close();
})();
