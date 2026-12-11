const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1360, height: 900 } });
  const errs = [];
  p.on('pageerror', e => errs.push('PAGEERROR ' + e.message + ' ' + (e.stack||'').split('\n').slice(0,4).join(' | ')));
  p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  await p.goto(require('./lib').url());
  await p.evaluate(()=>localStorage.clear()); await p.reload(); await p.waitForTimeout(300);
  await p.click('#bNew'); await p.click('#steps [data-step="4"]'); await p.waitForTimeout(300);
  await p.click('[data-arch="cause"]'); await p.waitForTimeout(150);
  await p.selectOption('#dCause','climate');
  await p.click('[data-comm="young"]'); await p.click('[data-comm="techw"]'); await p.click('[data-comm="rural"]');
  await p.click('[data-style="radical"]'); await p.click('[data-goal="cause"]');
  await p.click('[data-pkadd="1"]'); await p.fill('[data-pkt="0"]','A Moon base by 2036');
  await p.selectOption('[data-pkf="0"][data-j="1"]','libr'); await p.selectOption('[data-pko="0"]','faith'); await p.selectOption('[data-pkl="0"]','fringe');
  await p.click('[data-pkadd="1"]'); await p.fill('[data-pkt="1"]','Abolish daylight saving time');
  await p.waitForTimeout(400);
  await p.screenshot({ path: require('./lib').shot('d1.png'), fullPage: true });
  console.log('dna', await p.evaluate(()=>JSON.stringify(__LS.D.dna)));
  await p.click('#sNext'); await p.click('#fLaunch'); await p.waitForTimeout(300);
  await p.click('#mbody .choice'); await p.click('#mNext'); await p.waitForTimeout(300);
  console.log('G', await p.evaluate(()=>{const G=__LS.G;return JSON.stringify({dna:G.dna,money:G.money.toFixed(1),vol:G.vol,eth:G.eth.toFixed(2),sal:G.sal.climate})}));
  await p.click('#dtabs [data-tab="camp"]'); await p.waitForTimeout(200);
  console.log('opts', await p.$$eval('#speechIss optgroup option',o=>o.map(x=>x.value+':'+x.textContent)));
  await p.selectOption('#speechIss','pk:0'); await p.click('[data-act="speech"]');
  await p.click('#dtabs [data-tab="plat"]'); await p.waitForTimeout(500);
  await p.screenshot({ path: require('./lib').shot('d2.png') });
  await p.click('#bEnd'); await p.waitForTimeout(500);
  for(let k=0;k<6;k++){const tx=await p.$eval('#mbody',e=>e.innerText).catch(()=>'');if(/Moon/.test(tx))console.log('REP:',tx.split('\n').filter(l=>/Moon/.test(l)).join(' | '));const c=await p.$('#mbody .choice'); if(c){await c.click();await p.waitForTimeout(150)} const n=await p.$('#mNext'); if(n){await n.click();await p.waitForTimeout(250)} else break}
  console.log('pk', await p.evaluate(()=>JSON.stringify(__LS.G.pk)));
  // fast-forward to results
  await p.evaluate(()=>{const L=__LS;L.AUTO=true;while(L.G.turn<18)L.endTurn();L.computeFinal();L.showResults()});
  await p.waitForTimeout(600);
  console.log('goal:', await p.$eval('.goalr',e=>e.innerText.replace(/\n/g,' ')));
  await p.screenshot({ path: require('./lib').shot('d3.png') });
  console.log(errs.length?errs.join('\n'):'NO ERRORS');
  await b.close();
})();
