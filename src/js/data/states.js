/* ===== Real-world data =====
 2024 presidential result by state (Trump %, Harris %), votes cast (millions), Ross Perot's 1992 share,
 approximate signatures for an independent/new-party presidential ballot line and its 2024-style filing deadline,
 whether write-in votes for president are counted, region, local issue tags, donor wealth index. */
const SRAW=`AL|01|Alabama|9|64.6|34.1|2.27|10.8|5000|08-15|1|S|guns|2
AK|02|Alaska|3|54.5|41.4|0.34|28.4|3600|08-07|1|W|energy,guns,military|1
AZ|04|Arizona|11|52.2|46.7|3.39|23.8|42000|08-31|1|W|border,housing,seniors|3
AR|05|Arkansas|6|64.2|33.6|1.18|10.4|1000|08-01|0|S|guns,farm|1
CA|06|California|54|38.3|58.5|15.86|20.6|219000|08-09|1|W|border,tech,housing|10
CO|08|Colorado|10|43.1|54.2|3.19|23.3|0|07-09|1|W|energy,tech,housing,military|4
CT|09|Connecticut|7|41.9|56.4|1.76|21.6|7500|08-07|1|NE||4
DE|10|Delaware|3|41.8|56.6|0.51|20.4|8000|07-15|1|NE|seniors|2
DC|11|District of Columbia|3|6.5|90.3|0.32|4.3|5000|08-21|1|NE||4
FL|12|Florida|30|56.1|43.0|10.89|19.8|145000|07-15|1|S|housing,seniors,military|7
GA|13|Georgia|16|50.7|48.5|5.25|13.3|7500|07-09|1|S|military|4
HI|15|Hawaii|4|37.5|60.6|0.52|14.2|4000|08-07|0|W|housing,military|2
ID|16|Idaho|4|66.9|30.4|0.90|27.0|1000|08-26|1|W|guns,housing|1
IL|17|Illinois|19|43.5|54.4|5.63|16.6|25000|06-24|1|MW|rust|6
IN|18|Indiana|11|58.6|39.6|2.94|19.8|37000|07-01|1|MW|rust|2
IA|19|Iowa|6|55.7|42.5|1.66|18.7|1500|08-17|1|MW|farm|1
KS|20|Kansas|6|57.2|41.0|1.33|27.0|5000|08-05|1|MW|farm|1
KY|21|Kentucky|8|64.5|33.9|2.07|13.7|5000|09-06|1|S|guns,energy|1
LA|22|Louisiana|8|60.2|38.2|2.01|11.8|0|08-20|0|S|energy|2
ME|23|Maine|2|45.5|52.4|0.83|30.4|4000|08-01|1|NE|seniors|1
MD|24|Maryland|10|34.1|62.6|3.04|14.2|10000|08-05|1|NE|military|4
MA|25|Massachusetts|11|36.0|61.2|3.47|22.7|10000|08-27|1|NE|tech,housing|6
MI|26|Michigan|15|49.7|48.3|5.70|19.3|12000|07-18|1|MW|rust|3
MN|27|Minnesota|10|46.7|50.9|3.25|24.0|2000|08-20|1|MW|farm|3
MS|28|Mississippi|6|60.9|38.0|1.23|8.7|1000|09-06|0|S|guns|1
MO|29|Missouri|10|58.5|40.1|2.99|21.7|10000|07-29|1|MW|farm|2
MT|30|Montana|4|58.4|38.5|0.60|26.1|5000|08-14|1|W|guns,energy,housing|1
NE|31|Nebraska|2|59.3|38.9|0.95|23.6|2500|08-01|1|MW|farm|1
NV|32|Nevada|6|50.6|47.5|1.48|26.2|10000|07-05|0|W|housing,border|2
NH|33|New Hampshire|4|47.9|50.7|0.83|22.6|3000|08-07|1|NE||2
NJ|34|New Jersey|14|46.1|52.0|4.27|15.6|800|07-29|1|NE|housing|5
NM|35|New Mexico|5|45.9|51.9|0.92|16.1|3000|06-27|0|W|border,energy|1
NY|36|New York|28|43.3|55.9|8.26|15.7|45000|05-28|1|NE|housing,tech|10
NC|37|North Carolina|16|50.9|47.7|5.70|13.7|14000|06-01|1|S|military|3
ND|38|North Dakota|3|67.0|30.5|0.37|23.1|4000|09-03|1|MW|energy,farm,guns|1
OH|39|Ohio|17|55.1|43.9|5.77|21.0|5000|08-07|1|MW|rust|3
OK|40|Oklahoma|7|66.2|31.9|1.57|23.0|41000|07-15|0|S|energy,guns|1
OR|41|Oregon|8|41.0|55.3|2.24|24.2|24000|08-27|1|W|housing|2
PA|42|Pennsylvania|19|50.4|48.7|7.06|18.2|5000|08-01|1|NE|rust,energy,seniors|4
RI|44|Rhode Island|4|41.8|55.5|0.51|23.2|1000|09-06|1|NE||2
SC|45|South Carolina|9|58.2|40.4|2.55|11.6|10000|07-15|0|S|military|2
SD|46|South Dakota|3|63.4|34.2|0.43|21.8|3500|08-06|0|MW|farm,guns|1
TN|47|Tennessee|11|64.2|34.5|3.06|10.1|275|08-15|1|S|guns|3
TX|48|Texas|40|56.1|42.5|11.39|22.0|113000|05-13|1|S|border,energy,tech|8
UT|49|Utah|6|59.4|37.8|1.49|27.3|1000|09-03|1|W|tech,housing|2
VT|50|Vermont|3|32.3|63.8|0.37|22.8|1000|08-15|1|NE||1
VA|51|Virginia|13|46.1|51.8|4.49|13.6|5000|08-23|1|S|military,tech|5
WA|53|Washington|12|39.0|57.2|3.92|23.7|1000|07-27|1|W|tech,housing,military|5
WV|54|West Virginia|4|70.0|28.1|0.76|15.9|7000|08-01|1|S|energy,guns,seniors|1
WI|55|Wisconsin|10|49.6|48.7|3.42|21.5|2000|08-06|1|MW|rust,farm|2
WY|56|Wyoming|3|71.6|25.8|0.27|25.6|4000|08-26|1|W|energy,guns|1`;
const STATES=SRAW.split('\n').map(l=>{const f=l.split('|');return{ab:f[0],fips:f[1],name:f[2],ev:+f[3],r:+f[4],d:+f[5],votes:+f[6],perot:+f[7],sig:+f[8],dl:f[9],wi:f[10]==='1',region:f[11],tags:f[12]?f[12].split(','):[],w:+f[13]}});
/* 2028 forecast, updated December 2026. Starting point: the 2024 result. Then:
 (1) a 4.5-point national shift toward Democrats (2024 R+1.5 -> 2028 D+3). Democrats won the 2026 House vote by about 14 points,
     Trump's approval sits near 37%, and 2025-26 special elections ran about 12 points toward Democrats. Midterm swings usually
     overstate the next presidential race, so only about a third of that environment is carried forward.
 (2) state adjustments for where 2026 ran ahead of or behind that national swing (negative = toward Democrats):
     the Sunbelt and Ohio swung hardest (NC, GA, TX, OH), Florida barely moved.
 (3) a small remainder (10%) of each state's 2020-to-2024 drift beyond the national swing.
 2020 margins below (Trump minus Biden, points). */
const M20={AL:25.5,AK:10.1,AZ:-.3,AR:27.6,CA:-29.2,CO:-13.5,CT:-20,DE:-19,DC:-86.8,FL:3.4,GA:-.2,HI:-29.5,ID:30.8,IL:-17,IN:16.1,IA:8.2,KS:14.6,KY:25.9,LA:18.6,ME:-9.1,MD:-33.2,MA:-33.5,MI:-2.8,MN:-7.1,MS:16.5,MO:15.4,MT:16.4,NE:19.1,NV:-2.4,NH:-7.4,NJ:-15.9,NM:-10.8,NY:-23.1,NC:1.3,ND:33.4,OH:8,OK:33.1,OR:-16.1,PA:-1.2,RI:-20.8,SC:11.7,SD:26.2,TN:23.2,TX:5.6,UT:20.5,VT:-35.4,VA:-10.1,WA:-19.2,WV:38.9,WI:-.6,WY:43.4};
const NATSHIFT=4.5,TREND=.1;
const ST26={NC:-1.5,GA:-1.5,TX:-1.5,OH:-1,IA:-1,ME:-1,PA:-.75,AK:-.75,NH:-.5,MI:-.5,AZ:-.5,MN:-.5,KS:-.5,MS:-.5,SC:-.5,FL:1.5,NE:.5};
const proj=(r,d,m20,ab)=>{const m24=r-d,tot=r+d,m=m24-NATSHIFT+(ST26[ab]||0)+TREND*((m24-m20)-6);return{r:+((tot+m)/2).toFixed(1),d:+((tot-m)/2).toFixed(1)}};
for(const s of STATES){s.r24=s.r;s.d24=s.d;Object.assign(s,proj(s.r,s.d,M20[s.ab],s.ab))}
const lead=m=>Math.abs(m)<.5?'Even':m>0?`R+${m.toFixed(1)}`:`D+${(-m).toFixed(1)}`;
const fcTxt=s=>`${CY()} forecast ${lead(EM[s.ab].r-EM[s.ab].d)} · 2024 result ${lead(s.r24-s.d24)}`;
const SM=Object.fromEntries(STATES.map(s=>[s.ab,s]));
const FEE={CO:.001,LA:.0005};
const RCV=new Set(['ME','AK']);
const BIGPET=new Set(['CA','NY','TX','FL','IL','PA']);
/* Maine and Nebraska award an electoral vote per congressional district (2024 results) */
const DISTS=[['ME1','ME','Maine 1st District',37.0,60.5,.42,-23.1],['ME2','ME','Maine 2nd District',53.0,44.0,.41,7.4],['NE1','NE','Nebraska 1st District',56.0,42.0,.32,15.1],['NE2','NE','Nebraska 2nd District',47.0,51.3,.33,-6.5],['NE3','NE','Nebraska 3rd District',76.0,22.5,.30,53.2]];
const ENT=[...STATES.map(s=>({id:s.ab,st:s,ev:s.ev,r:s.r,d:s.d,votes:s.votes,name:s.name})),...DISTS.map(([id,p,name,r,d,v,m20])=>({id,st:SM[p],ev:1,...proj(r,d,m20),r24:r,d24:d,votes:v,name,dist:true,short:id.slice(0,2)+'-'+id[2]}))];
const EM=Object.fromEntries(ENT.map(e=>[e.id,e]));
const fullEV=ab=>sum(ENT.filter(e=>e.st.ab===ab).map(e=>e.ev));
const REGION={NE:'Northeast',MW:'Midwest',S:'South',W:'West'};
/* poll closing times, hours Eastern (19 = 7 PM) */
const CLOSE={GA:19,IN:19,KY:19,SC:19,VT:19,VA:19,NC:19.5,OH:19.5,WV:19.5,AL:20,CT:20,DE:20,DC:20,FL:20,IL:20,ME:20,MD:20,MA:20,MS:20,MO:20,NH:20,NJ:20,OK:20,PA:20,RI:20,TN:20,AR:20.5,AZ:21,CO:21,KS:21,LA:21,MI:21,MN:21,NE:21,NM:21,NY:21,ND:21,SD:21,TX:21,WI:21,WY:21,IA:22,MT:22,NV:22,UT:22,CA:23,ID:23,OR:23,WA:23,HI:24,AK:25};
/* House delegations used if no one reaches 270. Estimated for the House elected in the 2026 Democratic wave (D about 259 seats),
 assumed unchanged in 2028; the official state-by-state count was not yet available in December 2026. */
const HOUSE={AL:'R',AK:'R',AZ:'D',AR:'R',CA:'D',CO:'D',CT:'D',DE:'D',FL:'R',GA:'R',HI:'D',ID:'R',IL:'D',IN:'R',IA:'T',KS:'R',KY:'R',LA:'R',ME:'D',MD:'D',MA:'D',MI:'D',MN:'D',MS:'R',MO:'R',MT:'R',NE:'R',NV:'D',NH:'D',NJ:'D',NM:'D',NY:'D',NC:'T',ND:'R',OH:'R',OK:'R',OR:'D',PA:'D',RI:'D',SC:'R',SD:'R',TN:'R',TX:'R',UT:'R',VT:'D',VA:'D',WA:'D',WV:'R',WI:'T',WY:'R'};
const HISTORY=[['Theodore Roosevelt','1912',.274,88],['Millard Fillmore','1856',.215,8],['Ross Perot','1992',.189,0],['Robert La Follette','1924',.166,13],['George Wallace','1968',.135,46],['Ross Perot','1996',.084,0],['John Anderson','1980',.066,0],['Gary Johnson','2016',.033,0],['Ralph Nader','2000',.027,0],['Strom Thurmond','1948',.024,39]];

