/* ===== Party goals =====
 A ladder of things to build toward, in the order a new party usually reaches them. Each one pays out once:
 volunteers, money, reputation or name recognition. The first goal not yet reached is shown at
 headquarters with a progress bar; goals reached out of order still count. */
const chaptersAtLeast=(w,n)=>Object.values(orgOf(w).chapters).filter(v=>v>=n).length;
const seatsHeld=w=>{const c=powerCount(w);return c.house.P+c.senate.P+c.governor.P};
const congressHeld=w=>{const c=powerCount(w);return c.house.P+c.senate.P};
const PARTY_GOALS=[
 {id:'org',n:'A real organization',d:'Chapters of 30 or more in 5 states',p:w=>chaptersAtLeast(w,30)/5,
  r:'3,000 more volunteers',give:w=>{orgOf(w).volunteers+=3000}},
 {id:'s5',n:'On the national radar',d:'Reach 5% national support',p:w=>hqStanding(w)/.05,
  r:'Big donors call back: $2M and 3,000 donors',give:w=>{const o=orgOf(w);o.treasury+=2;o.donors+=3000}},
 {id:'net',n:'A national network',d:'Chapters of 25 or more in 20 states',p:w=>chaptersAtLeast(w,25)/20,
  r:'5,000 volunteers and +5 reputation',give:w=>{const o=orgOf(w);o.volunteers+=5000;o.reputation+=5}},
 {id:'seat',n:'A foot in the door',d:'Win a seat in the House or Senate, or a governorship',p:w=>seatsHeld(w)?1:0,
  r:'+5 reputation and name recognition',give:w=>{const o=orgOf(w);o.reputation+=5;o.N=clamp(o.N+.03,0,.97)}},
 {id:'s10',n:'Taken seriously',d:'Reach 10% national support',p:w=>hqStanding(w)/.10,
  r:'$4M and a third more donors',give:w=>{const o=orgOf(w);o.treasury+=4;o.donors=Math.round(o.donors*1.33)}},
 {id:'fifty',n:'A fifty-state party',d:'Chapters of 20 or more in every state',p:w=>chaptersAtLeast(w,20)/51,
  r:'10,000 volunteers',give:w=>{orgOf(w).volunteers+=10000}},
 {id:'s15',n:'Debate stage',d:'Reach 15% national support, the presidential debate threshold',p:w=>hqStanding(w)/.15,
  r:'+5% name recognition',give:w=>{const o=orgOf(w);o.N=clamp(o.N+.05,0,.97)}},
 {id:'bloc',n:'A bloc in Congress',d:'Hold 10 seats in Congress',p:w=>congressHeld(w)/10,
  r:'$6M and +5 reputation',give:w=>{const o=orgOf(w);o.treasury+=6;o.reputation+=5}},
 {id:'s25',n:'A major party',d:'Reach 25% national support',p:w=>hqStanding(w)/.25,
  r:'+5 reputation',give:w=>{orgOf(w).reputation+=5}},
 {id:'pass',n:'Overtake a major party',d:'Poll ahead of the Democrats or the Republicans nationally',p:w=>{const q=natPoll(w);return q.P/Math.min(q.D,q.R)},
  r:'Their donors start calling: $8M',give:w=>{orgOf(w).treasury+=8}},
 {id:'realign',n:'Realignment',d:'Break a major party\'s coalition apart by staying ahead of it',p:w=>rlMaxE(w)+(RIV.some(p=>realignOf(w)[p].gone)?1:0),
  r:'+10 reputation',give:w=>{orgOf(w).reputation+=10}},
 {id:'power',n:'In power',d:'Win the presidency, or a majority in the House or Senate',p:w=>{const c=powerCount(w);return w.offices.pres.holder.party==='P'||c.house.P>=218||c.senate.P>=51?1:0},
  r:'A place in history',give:()=>{}}];
const goalsOf=w=>w.parties.P.goals||(w.parties.P.goals={});
const nextGoal=(w=W)=>{const got=goalsOf(w);return PARTY_GOALS.find(g=>got[g.id]==null)||null};
function checkGoals(w,rep){const got=goalsOf(w),i=hqIndex(w.hq),out=[];
 for(const g of PARTY_GOALS)if(got[g.id]==null){let p=0;try{p=g.p(w)}catch(e){p=0}if(p>=1){got[g.id]=i;g.give(w);out.push(g)}}
 for(const g of out){const t=`Goal reached: ${g.n}. ${g.r}.`;if(rep)rep.push(t);hqNews(t,'good',w);if(!AUTO)toast(`Goal reached: ${g.n}`,'ach')}
 return out}
addOrgPhase({id:'goals',run:(w,rep)=>{checkGoals(w,rep)}},{after:'legacy'});
/* A party arriving from a campaign may already have passed some goals: they count as reached, without the reward. */
Hooks.on('hq:start',w=>{const got=goalsOf(w),i=hqIndex(w.hq);for(const g of PARTY_GOALS){let p=0;try{p=g.p(w)}catch(e){}if(p>=1&&got[g.id]==null)got[g.id]=i}},{id:'goals'});
