/* ===== Title ===== */
let titleT=0;
function renderTitle(){
 $('#tmap').innerHTML=mapSVG('tm');const svg=$('#tm');const won=new Set();
 const draw=()=>paint(svg,ab=>{const s=SM[ab];if(won.has(ab))return[mixc('var(--me)',100),darkMe()];const r=s.r>s.d;return[mixc(r?'var(--rep)':'var(--dem)',Math.abs(s.r-s.d)<5?45:75),Math.abs(s.r-s.d)>=5]});
 draw();titleSweep(svg);bindMap(svg,()=>{});
 const order=['ME','AK','UT','ID','KS','NV','MT','WY','MN','OR','AZ','WA','CO'];let i=0;clearInterval(titleT);
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){order.slice(0,6).forEach(a=>won.add(a));draw();return}
 titleT=setInterval(()=>{if(!$('#title').classList.contains('on')){clearInterval(titleT);return}if(i<order.length){won.add(order[i++]);draw()}else{won.clear();i=0;draw()}},900);
 const has=hasSave();
 $('#bCont').hidden=!has}

