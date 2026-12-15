/* ===== Setup ===== */
const randName=()=>pick(FIRST)+' '+pick(LAST);
function genVPs(home){const types=[...VPT].sort(()=>Math.random()-.5).slice(0,4);const pool=SWINGY.filter(a=>a!==home).sort(()=>Math.random()-.5);
 return types.map((t,i)=>{const s=SM[pool[i]];return{k:t.k,name:randName(),title:t.t(s),home:s.ab,b:t.b,d:t.d}})}
function newDraft(){syncParty(null);syncEra(null);const home=pick(['OH','PA','MI','WI','AZ','GA','NC','CO','TX','FL','NV','MN']);
 return{step:0,party:{name:pick(PNAMES),abbr:'',color:0,icon:'star',slogan:pick(SLOGANS),ideo:''},cand:{name:randName(),bg:'gov',home},dna:{...DEFDNA,comm:[],planks:[]},vpOpts:genVPs(home),vpSel:0,vpName:'',sigs:[],core:[],ptab:'econ',plat:{...DEFPLAT},dodge:{},tgt:{e:0,s:0,n:.1},diff:'normal',opp:'real',start:'run'}}
const abbrOf=p=>(p.abbr||p.name.split(/\s+/).filter(w=>w&&!/^(of|the|and|&)$/i.test(w)).map(w=>w[0]).join('')).toUpperCase().slice(0,5)||'IND';
function draftG(){const vp=D.vpOpts[D.vpSel];return{dna:D.dna,plat:D.plat,dodge:D.dodge,sigs:D.sigs,core:D.core,diff:D.diff,cand:{bg:D.cand.bg,home:D.cand.home,exp:BG[D.cand.bg].exp+(vp.b.exp||0)},vp,opp:null,sal:coreSal(D),coopt:{}}}
function setColor(i){const c=COLORS[i]||COLORS[0];document.documentElement.style.setProperty('--me',c[1]);document.documentElement.style.setProperty('--meink',c[2])}
function newGame(){
 if(SEASON.year!==2028)setSeason(makeSeason(2028));useLeans(null);
 const bg=BG[D.cand.bg],df=DIFF[D.diff],vp=D.vpOpts[D.vpSel];
 const st={};for(const s of STATES)st[s.ab]={lc:0,pers:0,att:0,fo:false,sig:0,status:'pending',poll:null,visits:0,feePaid:false};
 st[D.cand.home].lc=.12;st[vp.home].lc=.06;
 const opp={};for(const p of['D','R']){if(D.opp==='generic')opp[p]={name:p==='D'?'Democratic nominee':'Republican nominee',home:'',lane:'generic',str:gauss()};else{const n=wpick(NOM[p]);opp[p]={name:n[0],home:n[1],lane:n[2],str:gauss()}}}
 const A=archOf(D),Y=styleOf(D);
 G={v:1,phase:'campaign',dna:JSON.parse(JSON.stringify({...DEFDNA,...D.dna,region:dnaRegion(D),planks:planksOf(D)})),pk:{},party:{name:D.party.name.trim()||'Independent Party',abbr:abbrOf(D.party),color:D.party.color,icon:D.party.icon,slogan:D.party.slogan.trim(),ideo:(D.party.ideo||'').trim()||ideoName(axesOf(D))},
  cand:{name:D.cand.name.trim()||'Your candidate',bg:bg.id,home:D.cand.home,cha:Math.min(10,bg.cha+(A.cha||0)),exp:bg.exp+(vp.b.exp||0),med:Math.min(10,bg.med+(A.med||0)),fund:bg.fund+(vp.b.fund||0)},
  vp:{name:D.vpName.trim()||vp.name,title:vp.title,home:vp.home,b:vp.b,k:vp.k},plat:{...D.plat},dodge:{...D.dodge},pv:2,sigs:D.sigs.filter(x=>x.t.trim()).map(x=>({...x,t:x.t.trim()})),core:[...D.core],diff:D.diff,assist:{ballot:D.assist?!!D.assist.ballot:true},opp,turn:0,
  money:(bg.money*df.money+(vp.b.money||0))*(A.money||1)+(A.money0||0),self:bg.self,vol:Math.round((400*(bg.volM||1)+(vp.b.vol||0))*(A.vol||1)),eth:0,N:clamp(bg.N+(A.N||0)+(Y.N||0),.03,.6),st,dp:{},
  env:(opp.R.str-opp.D.str)*.8+gauss()*.8,bounce:{D:0,R:0},sal:coreSal(D),coopt:{},staff:{},queue:[],hist:[],news:[],mods:{cons:(A.cons||0)+(Y.cons||0),viab:0},
  prep:0,endorse:[],flags:{},evUsed:{},bank:{},bankN:0,tab:'state',mode:'proj',sel:D.cand.home,debated:[]};
 G.eth=ethBase(G);G.hot=pickHot(G);G.shift={};G.bm={};G.lyd=A.lyd||0;if(G.dna.arch==='region')for(const s of STATES)if(s.region===G.dna.region)st[s.ab].lc+=.08*(1-st[s.ab].lc);bump();
 computePolls(G);computePolls(G);
 G.hist.push({t:G.poll,d:G.pollD,r:G.pollR});
 news(`${G.opp.D.name} and ${G.opp.R.name} are on track to win their parties' nominations.`);
 news(`${G.party.name} files with the FEC. ${G.cand.name} declares for president.`,'good');
 Hooks.emit('game:new',G);
}

