const MAP=__MAP__;
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const rnd=(a=0,b=1)=>a+Math.random()*(b-a);
const pick=a=>a[Math.floor(Math.random()*a.length)];
const gauss=()=>{let u=0,v=0;while(!u)u=Math.random();while(!v)v=Math.random();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=v=>{const a=Math.abs(v),s=v<0?'−':'';return a>=1?s+'$'+(a>=100?a.toFixed(0):a.toFixed(1))+'M':s+'$'+Math.round(a*1000)+'K'};
const pct=(v,d=1)=>(v*100).toFixed(d)+'%';
const comma=n=>Math.round(n).toLocaleString('en-US');
const sum=a=>a.reduce((x,y)=>x+y,0);

