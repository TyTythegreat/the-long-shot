/* ===== Events between elections =====
 Drawn at most once a month by hqEvent(). Each: {id, once?, when?(w), make(w) -> {k, title, body, ic, choices}}.
 A choice's fx(o, w) changes the party (o = W.parties.P.org) and returns the result text. */
const strongCh=(w,min=0)=>{const o=orgOf(w),l=STATES.filter(s=>s.ab!=='DC'&&o.chapters[s.ab]>=min);return l.length?pick(l):pick(STATES.filter(s=>s.ab!=='DC'))};
const HQ_EVENTS=[
 {id:'donor',make:w=>{const is=pick(ISSUES);return{k:'Money',ic:'fund',title:'A billionaire comes calling',
  body:`A tech billionaire offers the party $5M, on one condition: soften your position on ${is.n.toLowerCase()}.`,choices:[
  {t:'Take the money',h:'+$5M, but members will notice',fx:o=>{o.treasury+=5;o.unity-=8;o.reputation-=3;return'The check clears. Some members call it a sellout.'}},
  {t:'Turn it down publicly',h:'Reputation',fx:o=>{o.reputation+=3;o.donors+=2000;return'Small donors reward the refusal.'}},
  {t:'Negotiate: money, no strings',h:'A coin flip',fx:o=>{if(Math.random()<.5){o.treasury+=2.5;return'You get $2.5M with no conditions.'}return'The billionaire walks away.'}}]}}},
 {id:'scandal',make:w=>{const s=strongCh(w,20);return{k:'Scandal',ic:'news',title:`Trouble in the ${s.name} chapter`,
  body:`The ${s.name} chapter chair is accused of spending party money on personal travel.`,choices:[
  {t:'Remove the chair at once',h:'The chapter loses momentum',fx:o=>{o.chapters[s.ab]=clamp(o.chapters[s.ab]-10,0,100);o.reputation+=1;return'A quick, clean break. The chapter regroups.'}},
  {t:'Order an independent audit ($300K)',fx:o=>{o.treasury-=.3;o.reputation+=2;return'The audit takes weeks, but the party looks serious about ethics.'}},
  {t:'Keep it quiet',h:'Risky',fx:o=>{if(Math.random()<.6)return'The story never spreads.';o.reputation-=10;return'A local paper breaks the story, and the cover-up becomes the headline.'}}]}}},
 {id:'viral',make:w=>({k:'Media',ic:'media',title:'Your chair goes viral',
  body:'A clip of the party chair dismantling both parties\' talking points on a cable panel has 15 million views.',choices:[
  {t:'Lean in: a national interview tour',h:'Name recognition; some risk',fx:o=>{o.N=clamp(o.N+.04*(1-o.N),0,.97);if(Math.random()<.3){o.reputation-=3;return'More attention, and one interview that goes off the rails.'}o.reputation+=2;return'The tour keeps the momentum going.'}},
  {t:'Stay on message',fx:o=>{o.N=clamp(o.N+.015*(1-o.N),0,.97);return'The moment fades, but nothing goes wrong.'}}]})},
 {id:'copy',make:w=>{const p=pick(['Democrats','Republicans']);return{k:'Rivals',ic:'news',title:`${p} borrow your idea`,
  body:`${p} in Congress introduce a bill that looks a lot like one of your party's signature proposals.`,choices:[
  {t:'Welcome it: "Good ideas win"',h:'Reputation',fx:o=>{o.reputation+=3;o.N=clamp(o.N+.01,0,.97);return'Commentators credit your party with setting the agenda.'}},
  {t:'Call it a cynical copy',h:'Rallies your members',fx:o=>{o.unity+=3;o.reputation-=1;return'Your members love it. Some voters find it petty.'}}]}}},
 {id:'split',when:w=>orgOf(w).unity<85,make:w=>{const s=strongCh(w,15);return{k:'Party unity',ic:'news',title:`A faction in ${s.name} wants its own slate`,
  body:`Activists in the ${s.name} chapter want to pick their own candidates and ignore national headquarters.`,choices:[
  {t:'Compromise: a joint selection committee',h:'Costs $300K',fx:o=>{o.treasury-=.3;o.unity+=4;return'Both sides claim victory.'}},
  {t:'Expel the ringleaders',h:'Order, at a price',fx:o=>{o.unity-=6;o.chapters[s.ab]=clamp(o.chapters[s.ab]-8,0,100);o.reputation+=2;return'Headquarters is firmly in charge, and the chapter is smaller.'}},
  {t:'Let them',fx:o=>{o.unity-=4;o.chapters[s.ab]=clamp(o.chapters[s.ab]+3,0,100);return'The chapter is energized, and less loyal.'}}]}}},
 {id:'lawsuit',make:w=>{const s=strongCh(w,10);return{k:'Ballot access',ic:'pet',title:`${s.name} tightens ballot rules`,
  body:`The ${s.name} legislature passes a law that raises the signature requirement for new parties.`,choices:[
  {t:'Sue ($1M)',h:'About even odds',fx:(o,w)=>{o.treasury-=1;if(Math.random()<.5){o.reputation+=3;return'A judge blocks the law. Your lawyers are heroes to the base.'}return'The law stands. Petitioning there will be harder.'}},
  {t:'Organize to meet the new bar',h:'Chapter work',fx:o=>{o.chapters[s.ab]=clamp(o.chapters[s.ab]-4,0,100);o.unity+=2;return'Volunteers grumble, then get to work.'}}]}}},
 {id:'defect',when:w=>orgOf(w).reputation>=45,make:w=>{const s=strongCh(w,30);return{k:'Recruiting',ic:'endorse',title:`State lawmakers in ${s.name} want to switch`,
  body:`Three state legislators in ${s.name}, fed up with their party's leadership, ask to join yours.`,choices:[
  {t:'Welcome them',h:'Chapter strength and a candidate',fx:(o,w)=>{o.chapters[s.ab]=clamp(o.chapters[s.ab]+10,0,100);o.reputation+=2;o.unity-=2;const c=newCandidate(s.ab,{aim:'house',q:6});w.parties.P.bench.push(c);return`${c.name} joins your bench, ready to run for the House.`}},
  {t:'Politely decline',fx:o=>{o.unity+=2;return'Your members appreciate that the party isn\'t a refuge for career politicians.'}}]}}},
 {id:'poll',make:w=>{const v=hqStanding(w);return{k:'Polling',ic:'chart',title:`New poll: ${pct(v,0)} would consider your party`,
  body:`A national poll finds ${pct(v,0)} of voters would back the party's candidate if the election were held today.`,choices:[
  {t:'Send a fundraising email about it',fx:o=>{const a=.3+o.donors/400000;o.treasury+=a;return`The email raises ${money(a)}.`}},
  {t:'Use it to recruit candidates',fx:(o,w)=>{const s=strongCh(w,25),c=newCandidate(s.ab,{aim:'house',q:3+o.chapters[s.ab]/25});w.parties.P.bench.push(c);return`${c.name} of ${s.name} signs up to run.`}}]}}},
 {id:'surge',make:w=>({k:'Volunteers',ic:'rally',title:'Gridlock in Washington',
  body:'A government shutdown drags into its third week. Sign-ups on your website triple.',choices:[
  {t:'Put them to work in the chapters',fx:o=>{o.volunteers+=4000;return'4,000 new volunteers join local chapters.'}},
  {t:'Ask them to give',fx:o=>{o.donors+=6000;o.treasury+=.6;return'6,000 new donors and $600K.'}}]})},
 {id:'profile',make:w=>({k:'Media',ic:'media',title:'A magazine wants a long profile',
  body:'A national magazine wants to spend a month inside party headquarters.',choices:[
  {t:'Open the doors',h:'Big exposure, some risk',fx:o=>{o.N=clamp(o.N+.03*(1-o.N),0,.97);if(Math.random()<.3){o.reputation-=4;o.unity-=3;return'The story is fair, but the internal arguments make the cover.'}o.reputation+=3;return'A glowing profile.'}},
  {t:'Decline',fx:()=>'Nothing changes.'}]})}];

