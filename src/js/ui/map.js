/* ===== Map ===== */
const LOFF={FL:[16,4],MI:[10,22],LA:[-10,0],CA:[-10,10],ID:[0,16],KY:[6,2],VA:[8,4],WV:[-4,6],NC:[10,0],MN:[-6,8],OK:[10,-2],TX:[6,8],NY:[8,6],TN:[2,2],HI:[-14,-10],AK:[0,0],SC:[4,0],MS:[0,4],AL:[0,4]};
const CALL=['VT','NH','MA','RI','CT','NJ','DE','MD','DC'];
function mapSVG(id){
 let p='',l='',c='';
 for(const s of STATES){const m=MAP[s.fips];p+=`<path class="st" d="${m.d}" data-s="${s.ab}"><title>${s.name}</title></path>`;
  const ci=CALL.indexOf(s.ab);
  if(ci<0){const o=LOFF[s.ab]||[0,0];l+=`<text data-l="${s.ab}" x="${m.c[0]+o[0]}" y="${m.c[1]+o[1]}">${s.ab}</text>`}
  else{const y=134+ci*22;c+=`<g class="co"><line x1="${m.c[0]}" y1="${m.c[1]}" x2="930" y2="${y}"/><rect data-s="${s.ab}" x="930" y="${y-9}" width="40" height="18" rx="3"/><text data-l="${s.ab}" x="950" y="${y}">${s.ab}</text></g>`}}
 return`<svg class="usmap" id="${id}" viewBox="0 0 975 610" role="img" aria-label="Map of the United States by state">${p}<path class="selo" d=""/>${c}${l}</svg>`}
function paint(svg,fn){
 for(const el of $$('[data-s]',svg)){const r=fn(el.dataset.s);el.style.fill=r[0]}
 for(const t of $$('[data-l]',svg)){const r=fn(t.dataset.l);t.classList.toggle('lt',!!r[1])}}
const mixc=(c,p)=>`color-mix(in srgb, ${c} ${Math.round(p)}%, var(--land))`;
const PCOL=()=>COLORS[G?G.party.color:(D?D.party.color:0)][1];
const darkMe=()=>COLORS[G?G.party.color:(D?D.party.color:0)][2]==='#ffffff';
function leadFill(p){if(!p)return['var(--land)',0];const a=[['t',p.t],['d',p.d],['r',p.r]].sort((x,y)=>y[1]-x[1]);const m=(a[0][1]-a[1][1])*100;
 const col=a[0][0]==='t'?PCOL():a[0][0]==='d'?'var(--dem)':'var(--rep)';const k=m<3?35:m<8?60:m<15?80:100;
 return[mixc(col,k),k>=60&&(a[0][0]!=='t'||darkMe())]}
function bindMap(svg,onSel){
 const tip=$('#tip');
 svg.addEventListener('click',e=>{const t=e.target.closest('[data-s]');if(t)onSel(t.dataset.s)});
 svg.addEventListener('pointermove',e=>{const t=e.target.closest('[data-s]');if(!t||e.pointerType==='touch'){tip.hidden=true;return}tip.innerHTML=tipHTML(t.dataset.s);tip.hidden=false;
  const x=Math.min(innerWidth-tip.offsetWidth-8,e.clientX+14),y=Math.min(innerHeight-tip.offsetHeight-8,e.clientY+14);tip.style.left=x+'px';tip.style.top=y+'px'});
 svg.addEventListener('pointerleave',()=>tip.hidden=true)}
function tipHTML(ab){const s=SM[ab];
 if(SCR==='hq'&&W&&W.hq)return hqTip(ab);
 if(G&&G.phase==='campaign'){const x=G.st[ab],p=x.poll;return`<b>${s.name}</b> · ${fullEV(ab)} EV<br>You ${pct(p.t)} · D ${pct(p.d)} · R ${pct(p.r)}<br>${statusText(s,x)}`}
 if(G&&G.res&&NIGHT&&NIGHT.called[ab]){const r=G.res.ent[ab];return`<b>${s.name}</b> · ${fullEV(ab)} EV<br>You ${pct(r.t)} · D ${pct(r.d)} · R ${pct(r.r)}`}
 if(G&&G.res&&G.phase==='done'){const r=G.res.ent[ab];return`<b>${s.name}</b> · ${fullEV(ab)} EV<br>You ${pct(r.t)} · D ${pct(r.d)} · R ${pct(r.r)}`}
 if(D&&!G){const c=consid(EM[ab],draftG(),true);return`<b>${s.name}</b><br>Ceiling for your platform: ${pct(c,0)}<br>${fcTxt(s)}`}
 return`<b>${s.name}</b> · ${s.ev} EV<br>${fcTxt(s)}`}
function statusText(s,x){if(x.status==='on')return'On the ballot';if(x.status==='writein')return'Write-in only';if(x.status==='off')return'Not on the ballot';
 if(FEE[s.ab])return x.feePaid?'Fee paid, certified at deadline':`Filing fee due by ${fd(dlDate(s))}`;
 return`${qualified(x,s)?'Qualified':'Petitioning'}: ${comma(x.sig)} / ${comma(s.sig)} by ${fd(dlDate(s))}`}

