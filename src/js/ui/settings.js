/* ===== R9: settings (difficulty and help), from the gear button in the campaign and at headquarters ===== */
function setDifficulty(k){if(!DIFF[k])return;if(G)G.diff=k;if(W)W.diff=k;bump();save()}
function openSettings(){
 const k=diffKey(),camp=G&&G.phase==='campaign',team=camp&&assistOf(G).ballot;
 openModal(`<div class="mhead"><span class="evico">${ico('gear')}</span><p class="kick">Settings</p></div><h2 id="mtitle">Difficulty and help</h2>
  <p>Change these whenever you like. Difficulty shapes how open voters are to your party, how hard the major parties hit back, how much money comes in, and, after the first campaign, how your party's own candidates fare.</p>
  <div class="choices">${Object.entries(DIFF).map(([id,d])=>`<button class="choice ${id===k?'on':''}" data-sdiff="${id}" aria-pressed="${id===k}"><b>${d.n}${id===k?' · current':''}</b><small>${esc(d.d)}</small></button>`).join('')}</div>
  ${camp?`<h4 style="margin-top:14px">Help</h4><div class="bteam ${team?'on':''}"><div><b>Ballot team ${team?'on':'off'}</b><small>Files ballot petitions before each state's deadline when you end the turn.</small></div><button class="btn sm ${team?'':'me'}" id="sTeam">${team?'Turn off':'Turn on'}</button></div>
  <p class="mute" style="margin-top:8px">Fill my schedule, in the campaign panel, books rallies, town halls, media tours and fundraisers into every open slot. Ads, field offices, speeches and debate prep stay your call.</p>`:''}
  <div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn me" id="sDone">Done</button></div>`);
 for(const b of $$('#mbody [data-sdiff]'))b.onclick=()=>{const was=diffKey();setDifficulty(b.dataset.sdiff);if(was!==diffKey())toast(`Difficulty: ${DIFF[diffKey()].n}${camp?'. It shows in the polls from the next turn':''}`);openSettings()};
 const t=$('#sTeam');if(t)t.onclick=()=>{assistOf(G).ballot=!assistOf(G).ballot;save();openSettings()};
 $('#sDone').onclick=()=>{closeModal();if(G&&G.phase==='campaign')renderGame();else if(W&&W.stage==='hq')renderHQ()}}
