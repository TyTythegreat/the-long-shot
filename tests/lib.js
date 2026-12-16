// Shared helpers for the browser tests. Run any test with: node tests/<name>.js
const path=require('path'),fs=require('fs');
const { chromium } = require('playwright');
const ROOT=path.resolve(__dirname,'..');
const url=(f='index.html')=>'file://'+path.join(ROOT,f);
const SHOTS=path.join(__dirname,'.shots');fs.mkdirSync(SHOTS,{recursive:true});
const shot=n=>path.join(SHOTS,n);
// Replace Math.random with a seeded generator so two builds can be compared move for move.
const seedScript=seed=>`(()=>{let a=${seed}>>>0;Math.random=function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}})();`;
async function open(opts={}){
  const b=await chromium.launch();
  const ctx=await b.newContext({viewport:opts.viewport||{width:1200,height:850}});
  if(opts.seed!=null)await ctx.addInitScript(seedScript(opts.seed));
  const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto(url(opts.file));
  return {b,ctx,p,errs};
}
/* Headquarters elections play a live night first: skip to the end and go back to headquarters. */
async function passNight(p){if(!(await p.$('#night.on')))return false;
 await p.click('#nSkip').catch(()=>{});await p.waitForTimeout(150);const r=await p.$('#nRes');if(r){await r.click();await p.waitForTimeout(300)}return true}
module.exports={open,url,shot,ROOT,seedScript,passNight};
