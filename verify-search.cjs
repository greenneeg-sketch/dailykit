const assert=require('node:assert/strict'),fs=require('node:fs');
const search=require('./dist/search-core.js').search;
for(const prefix of ['','en/']){
 const tools=JSON.parse(fs.readFileSync('dist/'+prefix+'tools.json'));
 const before=JSON.stringify(tools), ids=q=>search(tools,q).items.map(t=>t[0]);
 for(const q of ['돈','money']){
  const result=ids(q);for(const id of ['loan','pay','compound','exchange','percent','discount'])assert.ok(result.includes(id),q+': '+id);
  assert.ok(!result.includes('timer'));assert.ok(!result.includes('pdf-jpg'));
 }
 for(const [q,id] of [['사진 용량','compress'],['밥값','split'],['PDF 사진으로','pdf-jpg'],['월급','pay'],['시차','world'],['물타기','stock-average'],['photo size','compress'],['dinner bill','split']])assert.equal(ids(q)[0],id,q);
 assert.ok(ids('세금').includes('vat'));assert.ok(ids('세금').includes('capital-gains'));
 assert.deepEqual(ids('zzzxxyyunknown'),[]);assert.equal(ids('').length,tools.length);
 assert.equal(JSON.stringify(tools),before);
}
console.log('PASS: bilingual intent search, broad money categories, task ranking, no results and immutable catalog');
