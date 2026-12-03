'use strict';
const assert=require('node:assert/strict'),C=require('./dist/puzzle-core.js'),M=require('./dist/member-core.js');
const old={version:1,stages:{1:{stars:3,score:1000}},active:{rules:5},sound:true,boostBag:{tap:7,row:3}};
for(const p of [C.progress(old),M.clean('haru-puzzle-v1',old)]){
 assert.deepEqual(p.stages,{});assert.equal(p.active,null);assert.equal(p.boostBag.tap,7);assert.equal(p.sound,true);assert.equal(p.resetEpoch,'2026-10-28-reset-1');
}
const fresh={...old,active:null,resetEpoch:'2026-10-28-reset-1'};
assert.deepEqual(C.progress(fresh).stages,old.stages);
assert.deepEqual(M.clean('haru-puzzle-v1',fresh).stages,old.stages);
const storage=new Map([['haru-puzzle-v1',JSON.stringify(old)],['haru-sudoku-v1',JSON.stringify({version:1,stages:{1:{stars:2,ms:3000}}})]]);
const io={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)};
M.apply(M.capture(io),io);
assert.deepEqual(JSON.parse(storage.get('haru-puzzle-v1')).stages,{});
assert.equal(JSON.parse(storage.get('haru-puzzle-v1')).boostBag.tap,7);
assert.equal(JSON.parse(storage.get('haru-sudoku-v1')).stages[1].ms,3000);
console.log('PASS: legacy progress reset, inventory/preferences retained, cloud restore safe, new progress retained, Sudoku unaffected');
