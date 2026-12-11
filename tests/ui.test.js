const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1360, height: 900 } });
  const errs = [];
  p.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
  p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  await p.goto(require('./lib').url());
  await p.waitForTimeout(600);
  const S=require('./lib').shot('');
  await p.screenshot({ path: S+'1-title.png' });
  await p.click('#bNew');
  await p.screenshot({ path: S+'2-party.png' });
  await p.click('#sNext'); await p.screenshot({ path: S+'3-cand.png' });
  await p.click('#sNext'); await p.click('#sNext');
  await p.screenshot({ path: S+'4-plat.png', fullPage: false });
  await p.click('#sNext'); await p.click('#sNext'); await p.click('#fLaunch');
  await p.waitForTimeout(300);
  await p.screenshot({ path: S+'5-launch.png' });
  await p.click('#mbody .choice');
  await p.click('#mNext');
  await p.waitForTimeout(300);
  await p.screenshot({ path: S+'6-game.png' });
  // queue some actions
  await p.click('#dbody [data-act="rally"][data-slot="c"]');
  await p.click('#dbody [data-act="town"][data-slot="c"]');
  await p.click('#dbody [data-act="fund"][data-slot="v"]');
  await p.click('#dbody [data-ads="1"]');
  await p.click('#dtabs [data-tab="ballot"]');
  await p.screenshot({ path: S+'7-ballot.png' });
  await p.click('#bEnd');
  for (let i=0;i<6;i++){ await p.waitForTimeout(150); const c = await p.$('#mbody .choice'); if (c) { await c.click(); } const n = await p.$('#mNext'); if (n) { await p.screenshot({ path: S+`8-modal${i}.png` }); await n.click(); } if (await p.$eval('#modal', m=>m.hidden)) break; }
  await p.waitForTimeout(300);
  await p.screenshot({ path: S+'9-turn2.png', fullPage: true });
  console.log(errs.join('\n') || 'NO ERRORS');
  await b.close();
})();
