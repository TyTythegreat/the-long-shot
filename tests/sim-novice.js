// A first-time player in the 2028 campaign: rallies and town halls in big states, a fundraiser when money runs
// low, and petitions only when the advisor warns that a deadline is close (and not always then). No staff,
// ads, field offices or debate prep. Prints the average result for each difficulty.
// ASSIST picks the help the player uses: off (none; the default), team (the ballot team files petitions),
// fill (ballot team, and the player presses Fill my schedule every turn), mix (ballot team; the player books
// one event and lets Fill my schedule book the rest).
//   ASSIST=fill node tests/sim-novice.js [runs]
const { chromium } = require('playwright');
const RUNS = +process.argv[2] || 6, ASSIST = process.env.ASSIST || 'off';
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  const errs=[]; p.on('pageerror', e => errs.push(e.message));
  await p.goto(require('./lib').url());
  const out = await p.evaluate(([RUNS, ASSIST]) => {
    const L = window.__LS; L.AUTO = true;
    function play(diff, bg, home, follow) {
      const D = L.newDraft(); D.diff = diff; D.assist = { ballot: ASSIST !== 'off' }; D.cand.bg = bg; D.cand.home = home; L.newGame();
      const G = L.G, S = L.STATES, big = [...S].filter(s=>s.ab!=='DC').sort((a, b) => b.ev - a.ev).slice(0, 15);
      for (let t = 0; t < 18; t++) {
        const due = S.filter(s => G.st[s.ab].status === 'pending' && L.dlTurn(s) <= t + 1 && !L.qualified(G.st[s.ab], s));
        if (ASSIST === 'off') for (const s of due) {
          if (Math.random() > follow) continue;
          if (s.ab === 'CO' || s.ab === 'LA') { if (!G.st[s.ab].feePaid) L.enqueue({ a: 'fee', s: s.ab, cost: .001 }); continue; }
          const n = Math.ceil(s.sig * 1.1 - G.st[s.ab].sig); if (n <= 0) continue; const c = n * L.cps(s);
          if (c < G.money - 0.5) L.enqueue({ a: 'pet', s: s.ab, n, cost: c });
        }
        if (ASSIST === 'fill') { L.fillSchedule(); L.endTurn(); continue; }
        const cand = ASSIST === 'mix' ? 1 : L.slotMax('c');
        for (let i = 0; i < cand; i++) {
          const s = i === 0 && t % 3 === 0 ? S.find(x => x.ab === home) : big[Math.floor(Math.random() * big.length)];
          L.enqueue(G.money < 3 ? { a: 'fund', s: i % 2 ? 'NY' : 'CA', slot: 'c' } : { a: i % 2 ? 'town' : 'rally', s: s.ab, slot: 'c' });
        }
        if (ASSIST === 'mix') L.fillSchedule();
        else L.enqueue({ a: 'rally', s: big[Math.floor(Math.random() * big.length)].ab, slot: 'v' });
        L.endTurn();
      }
      L.computeFinal();
      const r = G.res;
      return { pv: +(r.pv.t * 100).toFixed(1), ev: r.ev.t, ballot: S.filter(s => G.st[s.ab].status === 'on').length, deb: G.debated.length };
    }
    const res = {};
    const cfgs = [['normal', 'gov', 'OH', .7], ['normal', 'celeb', 'CA', .7], ['normal', 'gov', 'PA', .35], ['easy', 'gov', 'OH', .7], ['easy', 'gov', 'PA', .35], ['hard', 'gov', 'OH', .7]];
    for (const c of cfgs) { const k = c.join('/'); res[k] = []; for (let i = 0; i < RUNS; i++) res[k].push(play(...c)); }
    return res;
  }, [RUNS, ASSIST]);
  for (const [k, v] of Object.entries(out)) {
    const avg = f => (v.reduce((a, o) => a + o[f], 0) / v.length).toFixed(1);
    console.log(k.padEnd(20), 'pv', avg('pv'), 'ev', avg('ev'), 'anyEV', v.filter(o => o.ev > 0).length + '/' + v.length, 'ballot', avg('ballot'), 'debates', avg('deb'));
    console.log('   ', v.map(o => `${o.pv}%/${o.ev}/${o.ballot}`).join(' '));
  }
  console.log(errs.length ? errs.join('\n') : 'no errors');
  await b.close();
})();
