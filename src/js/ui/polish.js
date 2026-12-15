/* ===== Final polish: small touches shared by several screens ===== */

/* The side panels stick just below whichever header is showing. The headers change height with the window
 and their content, so each screen carries its header's height in --hudh (used by .desk in game.css). */
(()=>{if(typeof ResizeObserver==='undefined')return;
 const ro=new ResizeObserver(es=>{for(const e of es){const s=e.target.closest('.screen');if(s)s.style.setProperty('--hudh',Math.ceil(e.target.offsetHeight)+'px')}});
 for(const id of['#hud','#hqhud']){const h=$(id);if(h)ro.observe(h)}})();

/* Turn and month reports: one line for each kind of news rather than one per state, and a mark for good
 and bad news. */
const andList=a=>a.length<2?(a[0]||''):a.slice(0,-1).join(', ')+' and '+a[a.length-1];
const REP_MERGE=[
 {re:/^Field office opened in (.+)\.$/,f:m=>`Field office${m.length>1?'s':''} opened in ${andList(m.map(x=>x[1]))}.`},
 {re:/^Filing fee paid in (.+)\.$/,f:m=>`Filing fee${m.length>1?'s':''} paid in ${andList(m.map(x=>x[1]))}.`},
 {re:/^On the ballot in (.+) \((\d+) EV\)\.$/,f:m=>m.length>1?`On the ballot in ${andList(m.map(x=>x[1]))} (${sum(m.map(x=>+x[2]))} EV).`:m[0][0]},
 {re:/^Fundraiser in (.+) brought in \$([\d.]+)([MK])\.$/,f:m=>m.length>1?`Fundraisers in ${andList(m.map(x=>x[1]))} brought in ${money(sum(m.map(x=>+x[2]*(x[3]==='K'?.001:1))))}.`:m[0][0]}];
function tidyReport(rep){const out=[],seen=new Map();
 for(const line of rep){const g=REP_MERGE.find(r=>r.re.test(line));if(!g){out.push(line);continue}
  if(!seen.has(g)){seen.set(g,{at:out.length,m:[]});out.push(null)}seen.get(g).m.push(line.match(g.re))}
 for(const[g,v]of seen)out[v.at]=g.f(v.m);return out}
const REP_BAD=/^Missed|attacking you|co-opted|could not afford|no position on|off the ballot|in debt|scandal|walk(ed)? out/i;
const REP_GOOD=/^On the ballot|^Endorsement|brought in|opened in|^Your ballot team filed|^You made the case|moved toward you|warms? to it|Achievement/i;
const repLi=r=>`<li class="${REP_BAD.test(r)?'bad':REP_GOOD.test(r)?'good':''}">${esc(r)}</li>`;
const repList=rep=>tidyReport(rep).map(repLi).join('');

/* Count a number up from zero once, when a screen first shows it (results, legacy). */
function countUp(root){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 for(const el of root.querySelectorAll('[data-count]')){const to=+el.dataset.count,suf=el.dataset.suf||'',dec=+(el.dataset.dec||0),t0=performance.now(),D=900;
  const step=n=>{const q=Math.min(1,(n-t0)/D),e=1-Math.pow(1-q,3);el.textContent=(to*e).toFixed(dec)+suf;if(q<1)requestAnimationFrame(step)};el.textContent=(0).toFixed(dec)+suf;requestAnimationFrame(step)}}

/* The title map: on load the states fill in from east to west, the order polls close on election night. */
function titleSweep(svg){if(!svg||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const els=[...svg.querySelectorAll('path.st,.co rect')],xs=els.map(e=>{const b=e.getBBox();return b.x+b.width/2}),lo=Math.min(...xs),hi=Math.max(...xs);
 els.forEach((e,i)=>{e.style.animationDelay=((hi-xs[i])/(hi-lo||1)*1.1+(i*37%10)/80).toFixed(2)+'s';e.classList.add('sweep')})}

/* Election night: the state just called flashes on the map. */
function flashCalled(svg,ids){if(!svg)return;for(const id of ids)for(const p of svg.querySelectorAll(`[data-s="${id}"]`)){p.classList.remove('callfx');void p.getBBox();p.classList.add('callfx')}}

/* Roll a number from what it shows now to a new value (election night tallies). */
function rollNum(el,to){if(!el)return;const from=+el.textContent||0;if(from===to)return;
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){el.textContent=to;return}
 const t0=performance.now(),D=500;el.classList.remove('bump');void el.offsetWidth;el.classList.add('bump');
 const step=n=>{const q=Math.min(1,(n-t0)/D);el.textContent=Math.round(from+(to-from)*(1-Math.pow(1-q,3)));if(q<1)requestAnimationFrame(step)};requestAnimationFrame(step)}
