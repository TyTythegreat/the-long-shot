const { chromium } = require('playwright');
const S=require('./lib').shot('');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1360, height: 900 } });
  const errs = [];
  p.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
  p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  await p.goto(require('./lib').url());
  await p.click('#bNew');
  await p.evaluate(()=>{const D=window.__LS.D;D.diff='easy';D.cand.bg='celeb';});
  for (let i=0;i<5;i++) await p.click('#sNext');
  await p.click('#fLaunch'); await p.click('#mbody .choice'); await p.click('#mNext');
  // fast-forward with auto player to turn 14
  await p.evaluate(() => {
    const L = window.__LS; L.AUTO = true; const G = L.G, S = L.STATES;
    const step = t => {
      if (t === 0) G.staff.mgr = true; if (t===1) G.staff.dig = true;
      for (const s of S.filter(s => G.st[s.ab].status === 'pending' && L.dlTurn(s) <= t + 2 && !L.qualified(G.st[s.ab], s))) {
        if (s.ab === 'CO' || s.ab === 'LA') { L.enqueue({ a: 'fee', s: s.ab, cost: .001 }); continue; }
        const n = Math.ceil(s.sig * 1.25 - G.st[s.ab].sig); const c = n * L.cps(s); if (n > 0 && c < G.money - .5) L.enqueue({ a: 'pet', s: s.ab, n, cost: c });
      }
      const tg = S.filter(s => G.st[s.ab].status !== 'off').sort((a, b) => G.st[b.ab].poll.t * (1 + b.ev / 20) - G.st[a.ab].poll.t * (1 + a.ev / 20));
      for (let i = 0; i < L.slotMax('c'); i++) L.enqueue(G.money < 4 ? { a: 'fund', s: 'CA', slot: 'c' } : (t>=11&&i===0&&G.prep<3)?{a:'prep',slot:'c'}:{ a: 'rally', s: tg[i].ab, slot: 'c' });
      L.enqueue({ a: 'rally', s: tg[3].ab, slot: 'v' });
      L.endTurn();
    };
    for (let t = 0; t < 14; t++) step(t);
    L.AUTO = false;
  });
  await p.evaluate(()=>{document.querySelector('#bEnd').click();});
  await p.waitForTimeout(300);
  await p.screenshot({ path: S+'20-afterend.png' });
  // walk through modals, screenshot debate ones
  for (let i=0;i<14;i++){
    await p.waitForTimeout(120);
    if (await p.$eval('#modal', m=>m.hidden)) break;
    await p.screenshot({ path: S+`21-m${i}.png` });
    const c = await p.$('#mbody .choice'); if (c) { await c.click(); await p.waitForTimeout(80); await p.screenshot({ path: S+`21-m${i}b.png` }); }
    const n = await p.$('#mNext'); if (n) await n.click();
  }
  await p.screenshot({ path: S+'22-game15.png', fullPage: true });
  // phone view of game
  await p.setViewportSize({ width: 400, height: 860 });
  await p.waitForTimeout(200);
  await p.screenshot({ path: S+'23-phone-game.png', fullPage: true });
  await p.setViewportSize({ width: 1360, height: 900 });
  // fast forward to end
  await p.evaluate(() => { const L = window.__LS; L.AUTO = true; while (L.G.turn < 18) L.endTurn(); L.AUTO=false; L.startNight(); });
  await p.waitForTimeout(9000);
  await p.screenshot({ path: S+'24-night-mid.png' });
  await p.click('#nSkip'); await p.waitForTimeout(300);
  await p.screenshot({ path: S+'25-night-end.png' });
  await p.click('#nRes'); await p.waitForTimeout(300);
  await p.screenshot({ path: S+'26-results.png', fullPage: true });
  await p.setViewportSize({ width: 400, height: 860 });
  await p.waitForTimeout(200);
  await p.screenshot({ path: S+'27-phone-results.png' });
  const r = await p.evaluate(()=>({ev:window.__LS.G.res.ev, pv:window.__LS.G.res.pv}));
  console.log(JSON.stringify(r));
  console.log(errs.join('\n') || 'NO ERRORS');
  await b.close();
})();
