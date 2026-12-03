const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),C=require('./dist/fortune-core.js');
for(const mode of ['star','animal'])for(const sign of mode==='star'?C.signs:C.animals){
 const readings=C.week('2026-10-20').map(d=>C.read(mode,sign[0],d,mode==='animal'?C.years(sign[0])[0]:null));
 assert.deepEqual(C.read(mode,sign[0],'2026-10-20',mode==='animal'?C.years(sign[0])[0]:null),C.read(mode,sign[0],'2026-10-20',mode==='animal'?C.years(sign[0])[0]:null));
 assert.ok(new Set(readings.map(x=>JSON.stringify(x))).size>1);
 for(const r of readings){for(const key of ['overview','overall','money','love','work','rest','color','item'])assert.ok(r[key].every(s=>typeof s==='string'&&s.length>0));assert.ok(r.number>=1&&r.number<=9)}
}
assert.deepEqual(C.week('2026-10-20'),['2026-10-19','2026-10-20','2026-10-21','2026-10-22','2026-10-23','2026-10-24','2026-10-25']);
assert.equal(C.week('2026-01-01')[0],'2025-12-29');assert.equal(C.week('2100-12-31').at(-1),'2100-12-31');
for(const bad of ['2026-02-29','2026-13-01','bad','2026-00-10','1899-01-01'])assert.throws(()=>C.date(bad));assert.doesNotThrow(()=>C.date('2024-02-29'));assert.throws(()=>C.read('star','dog','2026-10-20'));

assert.equal(C.rangeLabel('aries'),'3월 21일 ~ 4월 19일');assert.equal(C.rangeLabel('capricorn'),'12월 22일 ~ 1월 19일');assert.match(C.rangeLabel('aries',true),/21 Mar/);
assert.deepEqual(C.years('rat',2026).slice(-4),[1984,1996,2008,2020]);
for(const day of ['2026-10-20','2026-10-21','2026-01-01'])for(const sign of C.animals){const years=C.years(sign[0],2026,1900),r=years.map(y=>JSON.stringify(C.read('animal',sign[0],day,y)));assert.equal(new Set(r).size,years.length,'distinct birth-cohort fortunes: '+sign[0]+' '+day)}
assert.throws(()=>C.read('animal','dragon','2026-10-20'));assert.throws(()=>C.read('animal','dragon','2026-10-20',1888));assert.deepEqual(C.read('animal','dragon','2026-10-20',1988),C.read('animal','dragon','2026-10-20',1988));assert.notDeepEqual(C.read('animal','dragon','2026-10-20',1988),C.read('animal','dragon','2026-10-20',2000));
// Early-year births may use the previous year's animal: no forced Gregorian conversion.
assert.doesNotThrow(()=>C.read('animal','dragon','2026-10-20',1989));

async function ui(en,blocked=false){
 const nodes=new Map(),stored=new Map();let copied='';
 const el=()=>({textContent:'',value:'',hidden:false,children:[],attrs:{},append(...items){this.children.push(...items)},replaceChildren(){this.children=[]},setAttribute(k,v){this.attrs[k]=v},select(){this.selected=true}});
 const get=id=>{if(!nodes.has(id))nodes.set(id,el());return nodes.get(id)};
 vm.runInNewContext(fs.readFileSync('dist/fortune.js','utf8'),{HaruFortune:C,document:{documentElement:{lang:en?'en':'ko'},getElementById:get,createElement:el},localStorage:{getItem:k=>{if(blocked)throw Error();return stored.get(k)},setItem:(k,v)=>{if(blocked)throw Error();stored.set(k,v)}},navigator:{clipboard:{writeText:async s=>{copied=s}}},Date,console});
 assert.equal(get('fortuneSign').children.length,12);assert.equal(get('fortuneWeek').children.length,7);assert.ok(get('fortuneHeadline').textContent);
 get('fortuneMode-animal').onclick();assert.equal(get('fortuneMode-animal').attrs['aria-pressed'],'true');get('fortuneSign').value='dragon';get('fortuneSign').onchange();assert.match(get('fortuneResultSign').textContent,en?/Dragon/:/용띠/);get('fortuneBirthYear').value='1988';get('fortuneBirthYear').onchange();const yearReading=get('fortuneHeadline').textContent;get('fortuneBirthYear').value='2000';get('fortuneBirthYear').onchange();assert.match(get('fortuneResultSign').textContent,/2000/);assert.equal(get('fortuneBirthField').hidden,false);
 get('fortuneDate').value='2026-10-20';get('fortuneDate').onchange();assert.equal(get('fortuneWeek').children.filter(x=>x.attrs['aria-pressed']==='true').length,1);
 const before=get('fortuneHeadline').textContent;get('fortuneWeek').children[4].onclick();assert.equal(get('fortuneDate').value,'2026-10-23');
 await get('fortuneCopy').onclick();assert.ok(copied.includes('2026'));assert.ok(copied.includes('2000'));assert.ok(copied.includes('/fortune/'));assert.ok(copied.includes(en?'Dragon':'용띠'));assert.ok(copied.includes(get('fortuneHeadline').textContent));
 get('fortuneDate').value='bad';get('fortuneDate').onchange();assert.match(get('fortuneStatus').textContent,en?/valid date/:/올바른 날짜/);
 get('fortuneToday').onclick();assert.equal(get('fortuneDate').value,C.iso(new Date()));
}
(async()=>{await ui(false);await ui(true);await ui(false,true);
 for(const pre of ['','en/']){
  const tools=JSON.parse(fs.readFileSync('dist/'+pre+'tools.json'));assert.ok(tools.some(x=>x[0]==='fortune'));assert.ok(!tools.some(x=>x[0]==='spelling'));
  const s=fs.readFileSync('dist/'+pre+'fortune/index.html','utf8');assert.ok(s.includes('id="fortuneBirthYear"'));assert.ok(s.includes('id="fortuneSelectionHint"'));assert.ok(s.includes('data-tool="fortune"'));assert.ok(!s.includes('href="/'+pre+'spelling/"'));
  for(const src of [...s.matchAll(/(?:src|href)="(\/[^"#?]+)"/g)].map(m=>m[1])){assert.ok(fs.existsSync('dist'+src),'missing '+src)}
  assert.ok(fs.readFileSync('dist/'+pre+'category/random/index.html','utf8').includes('href="/'+pre+'fortune/"'));
  const search=require('./dist/search-core.js').search;for(const q of ['오늘운세','용띠','물병자리','horoscope'])assert.ok(search(tools,q).items.some(x=>x[0]==='fortune'),q);
 }
 assert.ok(!fs.existsSync('dist/spell-worker.js'));assert.ok(!fs.existsSync('dist/vendor/spelling'));assert.ok(!fs.readFileSync('dist/sitemap.xml','utf8').includes('/spelling/'));
 console.log('PASS 24 signs × 7 days, bilingual content, deterministic results, dates/leap years/week boundaries; UI choices/week/copy/invalid dates/storage unavailable; assets/catalog/search/retired links');
})().catch(e=>{console.error(e);process.exit(1)});
