/* ===== Offices and the election schedule =====
 Every federal and statewide office the game may contest, and which ones are up in a given year.
 Used today only by the save and the docs; future midterm and down-ballot features read it.
 Holders: the presidency and the House delegations (HOUSE, see data/states.js) are filled in.
 Senate seats and governorships after the 2026 midterms still need sourcing: holder is null until then. */
const SENATE_CLASS={
 1:'AZ CA CT DE FL HI IN ME MD MA MI MN MS MO MT NE NV NJ NM NY ND OH PA RI TN TX UT VT VA WA WV WI WY'.split(' '),
 2:'AL AK AR CO DE GA ID IL IA KS KY LA ME MA MI MN MS MT NE NH NJ NM NC OK OR RI SC SD TN TX VA WV WY'.split(' '),
 3:'AL AK AZ AR CA CO CT FL GA HI ID IL IN IA KS KY LA MD MO NV NH NY NC ND OH OK OR PA SC SD UT VT WA WI'.split(' ')};
const SENATE_BASE={1:2030,2:2032,3:2028};        // a year each class is regularly up; it repeats every 6 years
const senateUp=(cls,y)=>y%2===0&&((y-SENATE_BASE[cls])%6+6)%6===0;
/* Governors: when each state elects, as the remainder of the year divided by 4 (NH and VT every 2 years). */
const GOV_CYCLE={
 2:'AL AK AZ AR CA CO CT FL GA HI ID IL IA KS ME MD MA MI MN NE NV NM NY OH OK OR PA RI SC SD TN TX WI WY'.split(' '),
 0:'DE IN MO MT NC ND UT WA WV'.split(' '),
 3:'KY LA MS'.split(' '),
 1:'NJ VA'.split(' ')};
const GOV_TWO_YEAR=['NH','VT'];
const govUp=(ab,y)=>GOV_TWO_YEAR.includes(ab)?y%2===0:(GOV_CYCLE[y%4]||[]).includes(ab);
/* Electoral votes minus two. Maine's and Nebraska's statewide entries carry only their 2 at-large votes, so count their districts. */
const houseSeats=ab=>ab==='DC'?0:SM[ab].ev-2+DISTS.filter(d=>d[1]===ab).length;
/* Special elections are added here as they are scheduled: {office:'sen-OH-3',year:2026,reason:'vacancy'}. */
const SPECIALS=[];
const OFFICE_KIND={pres:'president',sen:'senate',gov:'governor',house:'house'};

function seedOffices(){
 const o={pres:{id:'pres',kind:'president',st:'US',seats:1,holder:{party:'R',name:'Donald Trump',since:2025,termLimited:true}}};
 for(const [cls,list] of Object.entries(SENATE_CLASS))for(const ab of list)o[`sen-${ab}-${cls}`]={id:`sen-${ab}-${cls}`,kind:'senate',st:ab,cls:+cls,seats:1,holder:null};
 for(const s of STATES){if(s.ab==='DC')continue;
  o['gov-'+s.ab]={id:'gov-'+s.ab,kind:'governor',st:s.ab,seats:1,holder:null};
  o['house-'+s.ab]={id:'house-'+s.ab,kind:'house',st:s.ab,seats:houseSeats(s.ab),control:HOUSE[s.ab]||null,holders:null}}
 return o}
/* All regularly scheduled races in a year, plus any specials. Each race: {id,office,kind,st,year,seats}. */
function racesFor(y){const out=[],add=(office,kind,st,seats=1,extra={})=>out.push({id:`${office}@${y}`,office,kind,st,year:y,seats,...extra});
 if(y%4===0)add('pres','president','US',538);
 if(y%2===0){for(const [cls,list] of Object.entries(SENATE_CLASS))if(senateUp(+cls,y))for(const ab of list)add(`sen-${ab}-${cls}`,'senate',ab);
  for(const s of STATES)if(s.ab!=='DC')add('house-'+s.ab,'house',s.ab,houseSeats(s.ab))}
 for(const s of STATES)if(s.ab!=='DC'&&govUp(s.ab,y))add('gov-'+s.ab,'governor',s.ab);
 for(const sp of SPECIALS)if(sp.year===y){const[k,st]=sp.office.split('-');add(sp.office,OFFICE_KIND[k],st,1,{special:true,reason:sp.reason})}
 return out}

