const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(require('./lib').url());
await p.evaluate(()=>{const L=__LS;L.AUTO=true;L.newDraft();L.newGame();const G=L.G;delete G.pv;delete G.dodge;G.plat={econ:2,health:2,trade:0,reform:2};delete G.party.ideo;localStorage.setItem('longshot2028.save.v1',JSON.stringify(G))});
await p.reload();await p.waitForTimeout(300);await p.click('#bCont');await p.waitForTimeout(600);
console.log(await p.evaluate(()=>JSON.stringify({pv:__LS.G.pv,ideo:__LS.G.party.ideo,n:Object.keys(__LS.G.plat).length})));
await p.click('#dtabs [data-tab="camp"]');console.log(errs.length?errs:'NO ERRORS');await b.close()})();
