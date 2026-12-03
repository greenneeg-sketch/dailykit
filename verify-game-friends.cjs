const assert=require('node:assert/strict'),fs=require('node:fs'),C=require('./dist/game-core.js');
const seeds=['d9215639-822a-40fa-a112-749773d06913','17921314200.1234567'];
for(const seed of seeds){const url=C.challengeURL('https://dailykit.site','/play/',seed,12345,'맹구');const p=C.parseChallenge(new URL(url).search);assert.deepEqual(p,{seed,target:12345,name:'맹구'});for(let i=0;i<50;i++)assert.deepEqual(C.mission(seed,i),C.mission(p.seed,i));assert.ok(!url.includes('device'));assert.ok(!url.includes('token'))}
for(const query of ['?v=2&challenge=abc&target=10','?v=3&challenge=%3Cscript%3E&target=10','?v=3&challenge=abc&target=Infinity','?v=3&challenge=abc&target=600001','?v=3&challenge=abc&target=-1'])assert.equal(C.parseChallenge(query),null);
assert.equal(C.parseChallenge('?v=3&challenge=abc&target=0&from=%3Cimg%3E').name,'');
const seen=new Set(),input={score:1100,previous:1000,round:10,combo:5,target:1050,seen};let events=C.milestone(input);assert.ok(events.some(e=>e.kind==='friend'));assert.ok(events.some(e=>e.kind==='best'));assert.ok(events.some(e=>e.kind==='round'));assert.ok(events.some(e=>e.kind==='combo'));assert.deepEqual(C.milestone(input),[]);
for(const prefix of ['','en/']){const page=fs.readFileSync('dist/'+prefix+'play/index.html','utf8');for(const id of ['friendChallenge','milestone'])assert.ok(page.includes('id="'+id+'"'))}
console.log('PASS: same-seed friend links, safe URL inputs, no session/device secrets shared, single milestone notifications and bilingual hooks');
