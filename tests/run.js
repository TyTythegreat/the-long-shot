// Runs the whole suite: node tests/run.js   (add --quick to skip the slower balance simulation)
const {execFileSync}=require('child_process'),path=require('path');
const quick=process.argv.includes('--quick');
const tests=[['determinism.js','4'],['world.test.js'],['hq.test.js'],['elections.test.js'],['presidential.test.js'],['found.test.js'],['office.test.js'],['party.test.js'],['rivals.test.js'],['realign.test.js'],['legacy.test.js'],['assist.test.js'],['flow.test.js'],['ui.test.js'],['ui2.test.js'],['save.test.js'],['migrate-v1.test.js'],['dna.test.js'],...(quick?[]:[['sim-basic.js','3']])];
let failed=0;
for(const [f,...args] of tests){process.stdout.write(`\n=== ${f}\n`);
  try{const out=execFileSync('node',[path.join(__dirname,f),...args],{encoding:'utf8',timeout:600000});process.stdout.write(out);
    if(/FAIL|PAGEERROR|CONSOLE /.test(out)&&!/NO ERRORS|no errors|PASS/.test(out.split('\n').slice(-3).join('\n'))){failed++;console.log('^^ looks failed')}}
  catch(e){failed++;process.stdout.write((e.stdout||'')+(e.stderr||'')+'\n^^ FAILED\n')}}
console.log(failed?`\n${failed} test file(s) failed`:'\nAll test files passed');process.exit(failed?1:0);
