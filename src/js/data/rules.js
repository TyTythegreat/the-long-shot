const DIFF={
 easy:{n:'Perot moment',loyal:.5,base:.12,money:1.5,vf:.66,atk:.6,chal:.6,d:'The country is furious with both parties. Voters will give almost anyone new a hearing.'},
 normal:{n:'Realistic',loyal:.44,base:.054,money:1,vf:.5,atk:1,chal:1,d:'Tuned to real third-party history. Winning states is hard; winning the White House is a genuine long shot.'},
 hard:{n:'Duopoly',loyal:.38,base:-.006,money:.8,vf:.42,atk:1.35,chal:1.4,d:'Both parties close ranks against you, and every vote is a fight.'}
};
const STAFF=[
 {id:'mgr',n:'Campaign manager',c:.3,d:'+1 candidate action every turn'},
 {id:'poll',n:'Pollster',c:.2,d:'State polls accurate to about ±1.5 pts instead of ±3, and up to date'},
 {id:'dig',n:'Digital director',c:.25,d:'+35% small-dollar money, +20% volunteers'},
 {id:'ads',n:'Ad agency',c:.3,d:'Every ad buy hits 30% harder'},
 {id:'law',n:'Ballot-access lawyers',c:.25,d:'Halves signatures lost to court challenges'},
 {id:'field',n:'Field director',c:.2,d:'Field offices and volunteer petitioners 40% stronger'}
];
const POLLSTERS=['National Pulse','Heartland Survey','Capitol Research','Keystone Poll','Pacific Insights'];
