const { chromium } = require('playwright');
const RUNS = +process.argv[2] || 6;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  const errs=[]; p.on('pageerror', e => errs.push(e.message));
  await p.goto(require('./lib').url()); if(process.env.NP) await p.evaluate(()=>{window.__NP=1});
  const out = await p.evaluate(([RUNS,MODE,SPEECH,CF,DNA]) => {
    const L = window.__LS; L.AUTO = true; if(window.__NP)window.persuade=()=>({s0:50,s1:50,moved:[],a:'e'});
    function play(diff, bg, home, skill) {
      const D = L.newDraft(); D.diff = diff; D.assist = { ballot: false }; D.cand.bg = bg; D.cand.home = home; if(MODE){fillFrom(D,MODE)} if(DNA){Object.assign(D.dna,JSON.parse(JSON.stringify(DNA)))} L.newGame();
      const G = L.G; const S = L.STATES;
      const target = () => S.filter(s => G.st[s.ab].status !== 'off').map(s => ({ s, v: (G.st[s.ab].poll.t) * (1 + s.ev / 20) })).sort((a, b) => b.v - a.v).map(o => o.s);
      for (let t = 0; t < 18; t++) {
        if (t === 0 && G.money > 6) G.staff.mgr = true;
        if (t === 1 && G.money > 6) G.staff.dig = true;
        if (t === 3 && G.money > 10) G.staff.field = true;
        // ballot: fund states due within 2 turns
        const due = S.filter(s => G.st[s.ab].status === 'pending' && L.dlTurn(s) <= t + (skill ? 2 : 1) && !L.qualified(G.st[s.ab], s)).sort((a, b) => b.ev / (b.sig + 1) - a.ev / (a.sig + 1));
        for (const s of due) {
          if (s.ab === 'CO' || s.ab === 'LA') { if (!G.st[s.ab].feePaid) L.enqueue({ a: 'fee', s: s.ab, cost: .001 }); continue; }
          const n = Math.ceil(s.sig * 1.25 - G.st[s.ab].sig); if (n <= 0) continue; const c = n * L.cps(s);
          if (c < G.money - 0.5) L.enqueue({ a: 'pet', s: s.ab, n, cost: c });
        }
        const tg = target();
        // self fund
        if (G.self >= 25 && G.money < 20) { G.self -= 25; G.money += 25; }
        const cand = L.slotMax('c');
        for (let i = 0; i < cand; i++) {
          let q;
          if (G.money < 4) q = { a: 'fund', s: i % 2 ? 'NY' : 'CA', slot: 'c' };
          else if (t >= 11 && t <= 15 && G.prep < 3 && i === 0) q = { a: 'prep', slot: 'c' };
          else if (i === 1 && t % 2 === 0) q = { a: 'media', slot: 'c' };
          else if (i === 2 && t % 3 === 1) q = { a: 'endorse', slot: 'c' };
          else if (SPEECH && i === 3 && t>=1) q = SPEECH===2?{a:'media',slot:'c'}:SPEECH===3?{a:'speech',slot:'c',i:'econ'}:SPEECH===4?{a:'speech',slot:'c',i:L.ISSUES.filter(is=>is.w>=.8).sort((a,b)=>optOf(G,a.id)[2]-optOf(G,b.id)[2])[t%3].id}:{ a: 'speech', slot: 'c', i: G.hot };
          else q = { a: i % 2 ? 'town' : 'rally', s: tg[i % 6].ab, slot: 'c' };
          L.enqueue(q);
        }
        L.enqueue(G.money < 6 ? { a: 'fund', s: 'TX', slot: 'v' } : { a: 'rally', s: tg[1].ab, slot: 'v' });
        if (G.money > 12) for (const s of tg.slice(0, 6)) { const c = L.adCost(s); if (c * 2 < G.money * .15) L.enqueue({ a: 'ads', s: s.ab, l: 2, cost: c * 2 }); }
        if (G.money > 8 && t < 12) for (const s of tg.slice(0, 10)) if (!G.st[s.ab].fo) { const c = L.foCost(s); if (c < G.money * .1) L.enqueue({ a: 'fo', s: s.ab, cost: c }); }
        if (G.money > 50) L.enqueue({ a: 'natads', cost: 12 });
        L.endTurn();
      }
      L.computeFinal();
      const r = G.res; const won=L.ENT.filter(e=>r.ent[e.id].win==='t').map(e=>e.id);
      return { pv: +(r.pv.t * 100).toFixed(1), ev: r.ev.t, evD: r.ev.d, evR: r.ev.r, poll: +(G.poll * 100).toFixed(1), ballot: S.filter(s => G.st[s.ab].status === 'on').length, money: +G.money.toFixed(1), deb: G.debated.length, N: +(G.N*100).toFixed(0), won, goal: (()=>{const go=L.GOALS.find(x=>x.id===(G.dna||{}).goal)||L.GOALS[0];const ev=r.ev;const w=ev.t>=270?'t':ev.d>=270?'d':ev.r>=270?'r':'r';return go.chk(G,r,w)[0]?1:0})() };
    }
    const res = {};
    const cfgs = CF || [['normal', 'gov', 'OH', 1], ['normal', 'ceo', 'TX', 1], ['normal', 'celeb', 'CA', 1], ['normal', 'act', 'MI', 1], ['easy', 'gov', 'PA', 1], ['hard', 'gov', 'PA', 1], ['normal', 'gov', 'ME', 1]];
    for (const c of cfgs) { const k = c.join('/'); res[k] = []; for (let i = 0; i < RUNS; i++) res[k].push(play(...c)); }
    return res;
  }, [RUNS,process.env.T?JSON.parse(process.env.T):0,+process.env.SP||0,process.env.CF?JSON.parse(process.env.CF):null,process.env.DNA?JSON.parse(process.env.DNA):null]);
  for (const [k, v] of Object.entries(out)) {
    const avg = f => (v.reduce((a, o) => a + o[f], 0) / v.length).toFixed(1);
    const wins = v.filter(o => o.ev >= 270).length, anyEV = v.filter(o => o.ev > 0).length;
    console.log(k.padEnd(18), 'pv', avg('pv'), 'goal', v.filter(o=>o.goal).length+'/'+v.length, 'ev', avg('ev'), 'wins', wins + '/' + v.length, 'anyEV', anyEV, 'poll', avg('poll'), 'ballot', avg('ballot'), 'debates', avg('deb'), 'N', avg('N'), 'money', avg('money'));
    console.log('   ', v.map(o => `${o.pv}%/${o.ev}`).join(' '));
  }
  console.log(errs.length ? errs.join('\n') : 'no errors');
  await b.close();
})();
