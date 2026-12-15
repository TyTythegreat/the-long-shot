/* ===== Ideology =====
 Three axes, each -1..1: economic (left/right), social (progressive/traditional), national (globalist/nationalist).
 The major parties are placed by how they govern, not just what they promise. Republicans are right on social issues
 and strongly nationalist, but only center-right on economics in practice: tariffs, protecting Social Security and
 Medicare, farm bailouts and deficit spending. Democrats are center-left to left across the board, more moderate
 on economics in office than in their platform. */
const PARTY={D:{e:-.42,s:-.5,n:-.38},R:{e:.22,s:.55,n:.75}};
const AXW={e:1,s:1,n:.8};
function axesCalc(g){const t={e:[0,0],s:[0,0],n:[0,0]};
 for(const is of ISSUES){if(g.dodge&&g.dodge[is.id])continue;for(const l of is.lv){const a=l.ax==='g'?null:l.ax;if(!a)continue;const w=l.w*is.w;t[a][0]+=w*stopAt(l,lvVal(g,l))[0];t[a][1]+=w}}
 const r={};for(const a in t)r[a]=t[a][1]?clamp(t[a][0]/t[a][1]/1.6,-1,1):0;return r}
function axesOf(g){const c=cacheOf(g);return c._ax||(c._ax=axesCalc(g))}
const dist=(a,b)=>Math.sqrt(AXW.e*(a.e-b.e)**2+AXW.s*(a.s-b.s)**2+AXW.n*(a.n-b.n)**2);
function ideoName(x){const e=x.e,s=x.s,n=x.n;
 const ei=e<-.62?0:e<-.18?1:e<.18?2:e<.55?3:4,si=s<-.5?0:s<-.18?1:s<.18?2:s<.5?3:4;
 const T=[['Eco-socialist','Progressive','Social liberal','Libertarian','Radical libertarian'],
  ['Democratic socialist','Social democrat','Liberal centrist','Classical liberal','Libertarian'],
  ['Left populist','Center-left','Radical centrist','Center-right','Free-market conservative'],
  ['Christian socialist','Christian democrat','Communitarian','Conservative','Reagan conservative'],
  ['Traditionalist left','Faith-and-labor populist','Traditionalist','Religious right','Paleoconservative']];
 let nm=T[si][ei];
 if(n>.45&&e<-.1&&s>.1)nm='Blue-collar populist';
 else if(n>.5)nm=(nm==='Communitarian'||nm==='Traditionalist'?'National populist':nm==='Conservative'?'National conservative':'Nationalist '+nm.toLowerCase());
 else if(n<-.55)nm='Globalist '+nm.toLowerCase();
 return nm}
/* Said versus did: promises a major party makes but has not delivered. Keeping one wins over that party's
 frustrated voters, most of all in states where that party is strong. */
const GAPS=[
 {p:'R',n:'Actually balance the budget',t:'Republicans run on cutting the deficit, then pass tax cuts and spending that add trillions.',f:g=>lvVal(g,LV.bba)===0&&lvVal(g,LV.spend)<=-5},
 {p:'R',n:'Congressional term limits',t:'GOP leaders praise term limits in speeches but never bring them to a vote.',f:g=>lvVal(g,LV.tlim)===0},
 {p:'R',n:'A real health-care replacement',t:'"Repeal and replace" never produced the replacement.',f:g=>lvVal(g,LV.hsys)===3},
 {p:'R',n:'Bring the troops home',t:'Republicans campaign against foreign wars but leave deployments in place.',f:g=>lvVal(g,LV.troops)===0},
 {p:'R',n:'A national abortion limit',t:'Many Republicans call themselves pro-life, then refuse to back any national law.',f:g=>lvVal(g,LV.awho)===0&&lvVal(g,LV.alim)<=3},
 {p:'D',n:'A public option',t:'Democrats have promised a public option since 2008 and never passed one.',f:g=>lvVal(g,LV.hsys)===1},
 {p:'D',n:'A $15 minimum wage',t:'Democrats promised a $15 minimum wage. The federal floor is still $7.25.',f:g=>lvVal(g,LV.minw)>=15},
 {p:'D',n:'Codify Roe',t:'Democrats never wrote Roe into law when they had the majorities.',f:g=>lvVal(g,LV.alim)===5&&lvVal(g,LV.awho)===0},
 {p:'D',n:'Legal marijuana',t:'Democrats promised to end federal marijuana prohibition. It is still illegal.',f:g=>lvVal(g,LV.pot)===0},
 {p:'D',n:'A fix for the Dreamers',t:'Democrats have promised Dreamers a permanent fix for two decades.',f:g=>lvVal(g,LV.status)===1},
 {p:'D',n:'Get big money out',t:'Democrats denounce big money while raising record sums from it.',f:g=>lvVal(g,LV.money)===0},
 {p:'R',n:'Actually shrink government',t:'Republicans promise smaller government, but the federal budget keeps growing under both parties.',f:g=>lvVal(g,LV.fedwk)<=-10&&lvVal(g,LV.spend)<=-5},
 {p:'D',n:'A Supreme Court ethics code',t:'Democrats demand ethics rules for the Court but never passed any.',f:g=>lvVal(g,LV.ethics)===0},
 {p:'B',n:'Ban lobbying by ex-members',t:'Both parties promise to drain the swamp while the revolving door keeps spinning.',f:g=>lvVal(g,LV.lobby)===0},
 {p:'B',n:'Curb emergency powers',t:'Each party denounces the other\'s executive orders, then expands them in power.',f:g=>lvVal(g,LV.emerg)===0},
 {p:'B',n:'Ban congressional stock trading',t:'Leaders of both parties have stalled a stock-trading ban for years.',f:g=>lvVal(g,LV.stock)===0}];
function gapsOf(g){const c=cacheOf(g);return c._gp||(c._gp=GAPS.filter(x=>x.f(g)))}
function gapBonus(e,g){const L=stLean(e);let b=0;for(const x of gapsOf(g)){const f=x.p==='R'?clamp(.5+.5*L,0,1.25):x.p==='D'?clamp(.5-.5*L,0,1.25):.6;b+=.005*f}return g.gapAd>0?Math.min(2*b,.045):Math.min(b,.025)}
function gapTilt(g){let t=0;for(const x of gapsOf(g))t+=x.p==='R'?.012:x.p==='D'?-.012:0;return t}

/* Fill every lever from a point on the compass. Picks, for each lever, the setting closest to that point,
 preferring popular settings among the close ones. */
function fillFrom(g,t){for(const l of LVS){const L=l.ax==='g'?(t.e+t.s)*.4:t[l.ax]*1.6;
 const score=s=>-Math.abs(s[0]-L)*9+s[1]*.12+(t.bold||0)*s[3]*2;
 if(l.k==='c'){let bj=0,bs=-1e9;l.c.forEach((o,j)=>{const sc=score(o.slice(1));if(sc>bs){bs=sc;bj=j}});g.plat[l.id]=bj}
 else{let bv=l.min,bs=-1e9;const n=Math.round((l.max-l.min)/l.step);for(let i=0;i<=n;i++){const v=+(l.min+i*l.step).toFixed(2);const sc=score(stopAt(l,v));if(sc>bs){bs=sc;bv=v}}g.plat[l.id]=bv}}
 if(g.dodge)g.dodge={};bump()}
for(const l of LVS){l.def=0}
const DEFPLAT=(()=>{const g={plat:{}};fillFrom(g,{e:0,s:0,n:.1});return g.plat})();
for(const l of LVS)l.def=DEFPLAT[l.id];
const PRESETS=[
 {n:'Radical center',t:{e:0,s:0,n:.1}},
 {n:'Progressive',t:{e:-.62,s:-.72,n:-.5,bold:1}},
 {n:'Green',t:{e:-.85,s:-.85,n:-.75,bold:1}},
 {n:'Social democrat',t:{e:-.45,s:-.2,n:0}},
 {n:'Blue-collar populist',t:{e:-.3,s:.35,n:.55}},
 {n:'Christian democrat',t:{e:-.15,s:.45,n:.1}},
 {n:'Libertarian',t:{e:.7,s:-.55,n:-.3,bold:1}},
 {n:'Tech optimist',t:{e:.35,s:-.35,n:-.2}},
 {n:'Fiscal conservative',t:{e:.6,s:.2,n:.2}},
 {n:'National conservative',t:{e:.15,s:.7,n:.85,bold:1}}];

const BGS=[
 {id:'gov',n:'Former governor',d:'Ran a state for eight years. You know how government works, and voters back home love you.',cha:6,exp:9,med:5,fund:6,N:.10,money:12,self:0,home:.13,eth:0},
 {id:'sen',n:'Ex-party senator',d:'Quit your party on the Senate floor. Instant credibility, and instant enemies on both sides.',cha:6,exp:8,med:6,fund:7,N:.15,money:14,self:0,home:.10,eth:.02},
 {id:'ceo',n:'Billionaire CEO',d:'Built a Fortune 500 company. You can bankroll the campaign yourself, the way Ross Perot did in 1992.',cha:5,exp:4,med:6,fund:4,N:.15,money:60,self:300,home:.07,eth:0,out:1},
 {id:'celeb',n:'Celebrity',d:'A household name from film and TV. Everyone knows you; few take you seriously yet.',cha:9,exp:2,med:9,fund:5,N:.36,money:8,self:20,home:.05,eth:.05,out:1},
 {id:'gen',n:'Retired general',d:'Four stars, two wars, no scandals. Trusted on security, untested on the stump.',cha:5,exp:7,med:4,fund:5,N:.07,money:5,self:0,home:.06,eth:0,cred:.02,out:1},
 {id:'tech',n:'Tech founder',d:'Your app is on 400 million phones. Deep pockets and a huge online following.',cha:5,exp:3,med:8,fund:7,N:.16,money:40,self:150,home:.06,eth:.04,out:1},
 {id:'act',n:'Grassroots activist',d:'You built a movement out of church basements and group chats. Little money, endless volunteers knocking on doors.',cha:8,exp:3,med:6,fund:5,N:.08,money:4,self:0,home:.09,eth:.14,volM:2.6,out:1},
 {id:'mayor',n:'Big-city mayor',d:'Ran a city of two million people. Practical, quotable and toughened by the local press.',cha:7,exp:6,med:6,fund:6,N:.08,money:6,self:0,home:.11,eth:.03}
];
const BG=Object.fromEntries(BGS.map(b=>[b.id,b]));
const VPT=[
 {k:'gov',t:s=>`Former governor of ${s.name}`,b:{homeB:.07,exp:1},d:'+1 experience for the ticket'},
 {k:'sen',t:s=>`Retired senator from ${s.name}`,b:{homeB:.05,nat:.008},d:'+0.8 pts with voters everywhere'},
 {k:'union',t:s=>`Union president from ${s.name}`,b:{homeB:.04,rust:.025,vol:1500},d:'+2.5 pts across the Rust Belt, +1,500 volunteers'},
 {k:'vet',t:s=>`Decorated Marine veteran from ${s.name}`,b:{homeB:.04,mil:.02,nat:.004},d:'Stronger in military states'},
 {k:'biz',t:s=>`Self-made entrepreneur from ${s.name}`,b:{homeB:.04,money:6,fund:1},d:'+$6M to start, better fundraising'},
 {k:'mayor',t:s=>`Popular mayor from ${s.name}`,b:{homeB:.08,cha:1},d:'Big home-state boost, strong on the stump'},
 {k:'fire',t:s=>`Firebrand congressmember from ${s.name}`,b:{homeB:.05,eth:.08},d:'Fires up your base: more volunteers and donations'}
];
const SWINGY=['PA','MI','WI','GA','AZ','NV','NC','OH','MN','NH','VA','TX','FL','CO','IA','ME'];
const FIRST=['Jordan','Alex','Morgan','Casey','Elena','Marcus','Priya','Daniel','Sofia','Nathan','Grace','Hector','Lauren','Ray','Theresa','Malik','Diane','Victor','Hannah','Omar','Claire','Wesley','Rosa','Caleb','Naomi','Graham','Imani','Luis','Margaret','Eli'];
const LAST=['Whitfield','Okafor','Delgado','Brennan','Nakamura','Castillo','Harlow','Sinclair','Reyes','Lindqvist','Mercer','Abernathy','Torres','Kowalski','Hale','Dubois','Pruitt','Coleman','Ashford','Gallagher','Moreno','Park','Sutherland','Whitaker','Boone','Novak','Calloway','Ibarra','Fontaine','Rhodes'];
const PNAMES=['Common Ground Party','Union Party','New Republic Party','Common Sense Coalition','Bridge Party','Keystone Party','American Renewal Party','Main Street Party'];
const SLOGANS=['Fire Congress. Hire America.','Neither left nor right. Forward.','Common sense is back on the ballot.','Two parties. Zero answers. One choice.','Built for the 62%.','Country over party.'];
const COLORS=[['Liberty gold','#e0a100','#14171c'],['Prairie green','#2e9e5b','#ffffff'],['Harbor teal','#0f8b8d','#ffffff'],['Violet','#7b4fd0','#ffffff'],['Ember orange','#ef6c1a','#14171c'],['Magenta','#c2378b','#ffffff']];
const ICONS={
 star:'<path d="M16 3l3.6 8.2 8.9.8-6.7 5.9 2 8.7L16 22l-7.8 4.6 2-8.7L3.5 12l8.9-.8z" fill="currentColor"/>',
 bridge:'<path d="M2 22h28v3H2zM4 22c3-8 7-12 12-12s9 4 12 12h-3c-2.4-6-5.4-9-9-9s-6.6 3-9 9z" fill="currentColor"/><path d="M9 16v6M16 13v9M23 16v6" stroke="currentColor" stroke-width="2"/>',
 bell:'<path d="M16 4c-5 0-7.5 4-7.5 9v6L6 23h20l-2.5-4v-6c0-5-2.5-9-7.5-9z" fill="currentColor"/><circle cx="16" cy="26" r="2.6" fill="currentColor"/><path d="M14 4h4v-2h-4z" fill="currentColor"/>',
 flame:'<path d="M16 3c1 5 7 8 7 15a7 7 0 01-14 0c0-4 2-6 3.5-8 .3 2.5 1.5 4 3 4-1.5-4 0-8 .5-11z" fill="currentColor"/><path d="M12 27h8v3h-8z" fill="currentColor"/>',
 shield:'<path d="M16 3l11 4v8c0 7-5 12-11 14C10 27 5 22 5 15V7z" fill="currentColor"/><path d="M11 15l4 4 7-8" stroke="var(--me)" stroke-width="2.6" fill="none"/>',
 sun:'<circle cx="16" cy="16" r="6.5" fill="currentColor"/><g stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M16 2.5v4M16 25.5v4M2.5 16h4M25.5 16h4M6.5 6.5l2.8 2.8M22.7 22.7l2.8 2.8M6.5 25.5l2.8-2.8M22.7 9.3l2.8-2.8"/></g>'
};
const AI={gear:'<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="7"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9L7 7M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',fill:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M9 15.5l2 2 4-4"/>',trophy:'<path d="M8 4h8v5a4 4 0 01-8 0z"/><path d="M8 6H5v1a3 3 0 003 3M16 6h3v1a3 3 0 01-3 3M12 13v4M8.5 20h7M10 17h4v3h-4z"/>',census:'<path d="M4 20V10M9 20V4M14 20v-7M19 20V8"/><path d="M2.5 20h19"/>',rally:'<path d="M3 10v4h3l7 4V6L6 10z"/><path d="M16 9a4 4 0 010 6M18.5 6.5a8 8 0 010 11"/>',town:'<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6M14.5 20c0-2.5 1.4-4.5 3.5-4.5s3.5 2 3.5 4.5"/>',fund:'<circle cx="12" cy="12" r="9"/><path d="M15 9c-.5-1.2-1.7-2-3-2-1.7 0-3 1-3 2.5S10.3 12 12 12s3 .9 3 2.5S13.7 17 12 17c-1.4 0-2.6-.8-3-2M12 5.5v13"/>',media:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3M8 21h8"/>',speech:'<path d="M4.5 9l15-3v3.5l-15 3z"/><path d="M12 11v9M7.5 20.5h9M9 3.5h3"/>',gavel:'<path d="M13.5 3.5l6 6-2.5 2.5-6-6z"/><path d="M12.2 7.8L4.6 15.4a1.6 1.6 0 002.3 2.3l7.6-7.6"/><path d="M12 20.5h8.5"/>',prep:'<path d="M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1zM12 6v14"/>',endorse:'<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7z"/>',ads:'<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M8 21h8M9 3l3 3 3-3"/>',fo:'<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',pet:'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2.5h6V4M8 10h8M8 14h8M8 18h5"/>',news:'<rect x="3" y="5" width="15" height="15" rx="1"/><path d="M18 9h3v9a2 2 0 01-4 0M6 9h9M6 13h9M6 16h6"/>',debate:'<path d="M3 5h11v7H8l-3 3v-3H3zM14 9h7v7h-2v3l-3-3h-2"/>',chart:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'};
const ico=k=>`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${AI[k]||AI.news}</svg>`;
const icon=k=>`<svg viewBox="0 0 32 32" aria-hidden="true">${ICONS[k]||ICONS.star}</svg>`;
/* 2028 nominees, drawn with weights from late-2026 primary polling and prediction markets (no major candidate had declared yet). */
const NOM={R:[['JD Vance','OH','populist',46],['Marco Rubio','FL','establishment',30],['Donald Trump Jr.','FL','populist',10],['Ron DeSantis','FL','conservative',8],['Glenn Youngkin','VA','establishment',6]],
 D:[['Kamala Harris','CA','establishment',18],['Gavin Newsom','CA','establishment',18],['Jon Ossoff','GA','moderate',17],['Pete Buttigieg','MI','moderate',13],['Josh Shapiro','PA','moderate',12],['JB Pritzker','IL','progressive',6],['Gretchen Whitmer','MI','moderate',5],['Andy Beshear','KY','moderate',5],['Wes Moore','MD','moderate',4],['Ro Khanna','CA','progressive',2]]};
const wpick=a=>{let t=a.reduce((x,e)=>x+e[3],0),r=Math.random()*t;for(const e of a){if((r-=e[3])<0)return e}return a[0]};
const LANE={progressive:{open:.016,shift:-.06,n:'Progressive'},populist:{open:.01,shift:.04,n:'Populist'},conservative:{open:.008,shift:.03,n:'Conservative'},establishment:{open:.005,shift:0,n:'Establishment'},moderate:{open:-.004,shift:0,n:'Moderate'},generic:{open:0,shift:0,n:'Party nominee'}};
