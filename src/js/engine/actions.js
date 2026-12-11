/* ===== Actions =====
 The things a campaign can schedule in a turn. Each action is a registry entry:
   id       the queue code (q.a)
   scope    cycle kinds it is offered in (omit = all)
   label    (q,{who,s}) => text for the schedule list
   resolve  (g,q,{x,s,vp,bg,rep}) => applies its effect at the end of the turn
 x is the state record g.st[q.s], s the state data SM[q.s], vp true for the running mate's slot.
 To add an action: ACTIONS.add({...}) and give it a button in the UI. Party-management actions
 between elections go in ORG_ACTIONS (world/party.js) instead. */
const ACTIONS=makeRegistry('action');
ACTIONS.add({id:'rally',scope:['presidential'],
 label:(q,{who,s})=>`${who}: rally in ${s}`,
 resolve(g,q,{x,s,vp,bg,rep}){const cha=vp?6+(g.vp.b.cha||0)*1.5:g.cand.cha;const k=.11*(cha/6)*(vp?.6:1)*(styleOf(g).ground||1);x.lc+=k*(1-x.lc);x.pers=Math.min(PCAP,x.pers+.006);g.eth+=vp?.01:.022;g.vol+=Math.round((vp?60:130)*cha/6*(bg.volM||1));g.N+=.004*(1-g.N);
    for(const o of STATES)if(o.region===s.region&&o!==s){const y=g.st[o.ab];y.lc+=.018*(1-y.lc)}x.visits++;g.rallied=s.ab;}});
ACTIONS.add({id:'town',scope:['presidential'],
 label:(q,{who,s})=>`${who}: town hall in ${s}`,
 resolve(g,q,{x,s,vp,bg,rep}){x.lc+=.05*(styleOf(g).ground||1)*(1-x.lc);x.pers=Math.min(PCAP,x.pers+.02*(g.cand.exp/6)*(vp?.6:1)*(1-x.pers/PCAP));x.visits++;}});
ACTIONS.add({id:'fund',scope:['presidential'],
 label:(q,{who,s})=>`${who}: fundraiser in ${s}`,
 resolve(g,q,{x,s,vp,bg,rep}){const amt=(.5+.3*s.w)*(g.cand.fund/6)*donorMult(g)*(1+((archOf(g).big||1)-1)*.5)*(.5+g.N)*rnd(.8,1.2)*(vp?.5:1);g.money+=amt;x.lc+=.015*(1-x.lc);rep.push(`Fundraiser in ${s.name} brought in ${money(amt)}.`);}});
ACTIONS.add({id:'media',scope:['presidential'],
 label:(q,{who,s})=>'Candidate: national media tour',
 resolve(g,q,{x,s,vp,bg,rep}){g.N+=.035*(g.cand.med/6)*(styleOf(g).media||1)*(1-g.N)*rnd(.7,1.3);const r=Math.random();
    if(r<.14-g.cand.exp*.01){g.mods.cons-=.008;rep.push('Media tour: a clumsy answer on a Sunday show became the week\'s gaffe.');news(`${G.cand.name}'s Sunday-show stumble goes viral for the wrong reasons.`,'bad')}
    else if(r>.86-g.cand.med*.012){g.N+=.04*(1-g.N);g.eth+=.03;rep.push('Media tour: a podcast clip racked up 20 million views.');news(`${G.cand.name}'s podcast interview is the most-shared clip of the week.`,'good')}
    else rep.push('Media tour raised your national profile.');}});
ACTIONS.add({id:'speech',scope:['presidential'],
 label:(q,{who,s})=>String(q.i).startsWith('pk:')?`Candidate: speech for “${esc((planksOf(G)[+q.i.slice(3)]||{t:'your policy'}).t)}”`:`Candidate: policy speech on ${q.i&&IM[q.i]?IM[q.i].n.toLowerCase():''}`,
 resolve(g,q,{x,s,vp,bg,rep}){if(String(q.i).startsWith('pk:')){const k=+q.i.slice(3),pl=planksOf(g)[k];if(!pl)return;g.pk=g.pk||{};const b0=g.pk[k]||0;g.pk[k]=Math.min(.1,b0+.025*(g.cand.cha/6)*(styleOf(g).pers||1));bump();g.N+=.003*(1-g.N);rep.push(`You made the case for “${esc(pl.t)}”. ${pl.fans.map(f=>BM[f].nm).join(' and ')} warm${pl.fans.length>1?'':'s'} to it${g.pk[k]>=.1?' (that argument has reached as far as it can)':''}.`);return}
    const hot=q.i===g.hot,sg=sigOf(g,q.i),nm=IM[q.i].n;g.sal[q.i]=Math.min(1.7,(g.sal[q.i]||1)+(hot?.15:.1));g.N+=(hot?.007:.003)*(1-g.N);
    if(hot)rep.push(`${nm} is the top story, so your speech gets wall-to-wall coverage.`);
    const r=persuade(g,q.i,(g.cand.cha/6)*(hot?1.6:1)*(sg?(sg.f==='bold'?1.4:1.2):1));
    if(!r){rep.push(`You have no position on ${nm.toLowerCase()}, so the speech raised the topic but changed no minds.`);return}
    if(hot&&r.s1>55)g.mods.cons+=.002;
    rep.push(`${sg?`Pitching “${esc(sg.t)}”, y`:'Y'}ou made the case on ${nm.toLowerCase()}. Support for your position: ${Math.round(r.s0)}% → ${Math.round(r.s1)}%.${r.moved.length?` ${r.moved.join(' and ')} moved toward you on ${AXN[r.a]}.`:r.a?'':' Voters of both parties listen a little harder to your reform message.'}`);}});
ACTIONS.add({id:'prep',scope:['presidential'],
 label:(q,{who,s})=>'Candidate: debate prep',
 resolve(g,q,{x,s,vp,bg,rep}){g.prep=Math.min(3,g.prep+1);}});
ACTIONS.add({id:'endorse',scope:['presidential'],
 label:(q,{who,s})=>'Candidate: court endorsements',
 resolve(g,q,{x,s,vp,bg,rep}){const ch=Math.min(.85,.3+.9*(g.poll||0));const left=ENDS.filter(e=>!g.endorse.includes(e[0]));
    if(left.length&&Math.random()<ch){const e=pick(left);g.endorse.push(e[0]);const r=e[2](g);rep.push(`Endorsement: ${e[1]} backs your campaign. ${r}.`);news(`${e[1]} endorses ${G.cand.name}.`,'good')}
    else rep.push('Endorsement calls went unanswered this time.');}});
ACTIONS.add({id:'ads',scope:['presidential'],
 label:(q,{who,s})=>`Ads in ${s} (${['','light','medium','heavy'][q.l]})`,
 resolve(g,q,{x,s,vp,bg,rep}){const m=g.staff.ads?1.3:1;x.lc+=.055*Math.pow(q.l,.8)*m*(1-x.lc);x.pers=Math.min(PCAP,x.pers+.004*q.l*m);}});
ACTIONS.add({id:'gapads',scope:['presidential'],
 label:(q,{who,s})=>'Broken-promise ad campaign',
 resolve(g,q,{x,s,vp,bg,rep}){g.gapAd=4;g.N+=.01*(1-g.N);rep.push(`Your broken-promise ads hit both parties for promises they never kept: ${gapsOf(g).map(x=>x.n.toLowerCase()).slice(0,3).join(', ')}.`);}});
ACTIONS.add({id:'natads',scope:['presidential'],
 label:(q,{who,s})=>'National ad buy',
 resolve(g,q,{x,s,vp,bg,rep}){const m=g.staff.ads?1.3:1;g.N+=.03*m*(1-g.N);g.mods.cons+=.0015*m;}});
ACTIONS.add({id:'fo',scope:['presidential'],
 label:(q,{who,s})=>`Open field office in ${s}`,
 resolve(g,q,{x,s,vp,bg,rep}){x.fo=true;rep.push(`Field office opened in ${s.name}.`);}});
ACTIONS.add({id:'pet',scope:['presidential'],
 label:(q,{who,s})=>`Hire petitioners in ${s} (${comma(q.n)} signatures)`,
 resolve(g,q,{x,s,vp,bg,rep}){x.sig+=q.n;}});
ACTIONS.add({id:'fee',scope:['presidential'],
 label:(q,{who,s})=>`Pay filing fee in ${s}`,
 resolve(g,q,{x,s,vp,bg,rep}){x.feePaid=true;rep.push(`Filing fee paid in ${s.name}.`);}});

