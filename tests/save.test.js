const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1200, height: 850 } });
  const p = await ctx.newPage();
  const errs=[]; p.on('pageerror', e => errs.push(e.message));
  await p.goto(require('./lib').url());
  await p.click('#bNew'); for (let i=0;i<5;i++) await p.click('#sNext'); await p.click('#fLaunch');
  await p.click('#mbody .choice'); await p.click('#mNext');
  await p.click('#dbody [data-act="rally"][data-slot="c"]');
  await p.click('#bEnd');
  for (let i=0;i<8;i++){ await p.waitForTimeout(100); if (await p.$eval('#modal', m=>m.hidden)) break; const c=await p.$('#mbody .choice'); if(c) await c.click(); const n=await p.$('#mNext'); if(n) await n.click(); }
  const before = await p.evaluate(()=>({turn:window.__LS.G.turn,money:window.__LS.G.money.toFixed(2)}));
  await p.reload(); await p.waitForTimeout(300);
  const contVisible = await p.$eval('#bCont', b=>!b.hidden);
  await p.click('#bCont'); await p.waitForTimeout(200);
  const after = await p.evaluate(()=>({turn:window.__LS.G.turn,money:window.__LS.G.money.toFixed(2),screen:document.querySelector('.screen.on').id}));
  await p.selectOption('#jump','VT'); await p.waitForTimeout(100);
  const sel = await p.$eval('#dbody h3', h=>h.textContent);
  console.log(JSON.stringify({before,contVisible,after,sel}), errs.join(';')||'no errors');
  await b.close();
})();
