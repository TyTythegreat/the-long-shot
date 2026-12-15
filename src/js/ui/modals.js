/* ===== Modals ===== */
function openModal(html){$('#mbody').innerHTML=html;$('#modal').hidden=false;const f=$('#mbody button');if(f)f.focus({preventScroll:true})}
function closeModal(){$('#modal').hidden=true;$('#mbody').innerHTML='';$('#modal .mbox').classList.remove('wide')}
function ask(spec,next){
 if(AUTO){const c=spec.choices&&spec.choices.length?pick(spec.choices):null;if(c&&c.fx)c.fx(G);next();return}
 openModal(`<div class="mhead"><span class="evico">${ico(spec.ic||'news')}</span><p class="kick">${esc(spec.k||'')}</p></div><h2 id="mtitle">${esc(spec.title)}</h2><p>${spec.body}</p><div class="choices">${(spec.choices||[]).map((c,i)=>`<button class="choice" data-i="${i}"><b>${esc(c.t)}</b>${c.h?`<small>${esc(c.h)}</small>`:''}</button>`).join('')}</div>`);
 $$('#mbody .choice').forEach(b=>b.onclick=()=>{const c=spec.choices[+b.dataset.i];const out=c.fx?c.fx(G):'';
  $('#mbody .choices').outerHTML=`<p class="res">${esc(out||'')}</p><div class="row" style="justify-content:flex-end"><button class="btn me" id="mNext">Continue</button></div>`;
  $('#mNext').onclick=()=>{closeModal();next()};$('#mNext').focus()})}
let toastT=0,SILENT=false;
function toast(msg){if(SILENT)return;let t=$('.toast');if(!t){t=document.createElement('div');t.className='toast';t.setAttribute('role','status');document.body.appendChild(t)}t.textContent=msg;t.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>t.hidden=true,2200)}

