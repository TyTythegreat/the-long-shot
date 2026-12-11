// Build: stitch src/ modules (in manifest order) into one self-contained index.html.
// Usage: node build.js            (writes index.html)
//        CHECK=path node build.js (also writes the bare script there, for `node --check`)
const fs=require('fs'),path=require('path');
const R=p=>fs.readFileSync(path.join(__dirname,p),'utf8');
const man=JSON.parse(R('src/manifest.json'));
const css=man.css.map(f=>R('src/'+f)).join('');
const js=man.js.map(f=>R('src/js/'+f)).join('');
const m=JSON.parse(R('map-data.json'));const map={};for(const [k,v] of Object.entries(m))map[k]={d:v.d,c:v.c};
let tpl=R('src/index.template.html');
for(const k of ['/*@CSS*/','/*@JS*/'])if(tpl.split(k).length!==2)throw new Error('template marker '+k);
let html=tpl.replace('/*@CSS*/',()=>css).replace('/*@JS*/',()=>js);
if(html.split('__MAP__').length!==2)throw new Error('expected one __MAP__ placeholder');
html=html.replace('__MAP__',()=>JSON.stringify(map));
fs.writeFileSync(path.join(__dirname,'index.html'),html);
if(process.env.CHECK){fs.writeFileSync(process.env.CHECK,html.slice(html.indexOf('<script>')+8,html.lastIndexOf('</script>')))}
console.log('built index.html:',html.length,'bytes,',man.js.length,'modules');
