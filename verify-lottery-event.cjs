const assert=require('node:assert/strict'),fs=require('node:fs');
const L=require('./dist/lottery-core.js'),{Solar}=require('./dist/vendor/lunar/lunar.js');
let zero=false,repeated=false;
for(let version=1;version<=99;version++){
 const input={birth:'1987-11-10',time:'18:30',offset:9,day:'2026-10-16',game:'pension',sets:5,version};
 const r=L.recommend(input,Solar);assert.deepEqual(r,L.recommend(input,Solar));
 assert.equal(new Set(r.sets.map(s=>s.group+'|'+s.numbers.join(''))).size,5);
 for(const s of r.sets){assert.ok(s.group>=1&&s.group<=5);assert.equal(s.numbers.length,6);assert.ok(s.numbers.every(n=>Number.isInteger(n)&&n>=0&&n<=9));zero||=s.numbers[0]===0;repeated||=new Set(s.numbers).size<6;}
}
assert.ok(zero&&repeated);
for(const game of ['kr','powerball']){const r=L.recommend({birth:'1987-11-10',time:'18:30',offset:9,day:'2026-10-16',game,sets:5,version:1},Solar);for(const s of r.sets){assert.equal(s.numbers.length,game==='kr'?6:5);assert.equal(new Set(s.numbers).size,s.numbers.length);assert.ok(s.numbers.every(n=>n>=1&&n<=(game==='kr'?45:69)));}}
for(const prefix of ['','en/']){
 const home=fs.readFileSync('dist/'+prefix+'index.html','utf8'),page=fs.readFileSync('dist/'+prefix+'saju-lottery/index.html','utf8');assert.match(home,/class="fortune-orb"/);assert.ok(home.includes('href="/'+prefix+'saju-lottery/"'));assert.match(page,/class="fortune-hero"/);assert.equal((page.match(/<h1[ >]/g)||[]).length,1);assert.ok(page.includes('pt720/intro'));}
console.log('PASS: pension group/digit rules, leading zeros, repeats, reproducibility, existing games, bilingual event and banner routes');
