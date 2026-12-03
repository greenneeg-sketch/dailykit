const assert=require('node:assert/strict');
const fs=require('node:fs');
const T=require('./dist/tax-core.js');
const stock=p=>T.stock({profit:10000000,loss:2000000,fees:0,usedBasic:0,confirmed:true,...p});
assert.equal(stock({}).total,1210000);
assert.equal(stock({profit:2500000,loss:0}).total,0);
assert.equal(stock({profit:1000,loss:2000}).total,0);
assert.equal(stock({profit:10000000,loss:0,usedBasic:2500000}).total,2200000);
assert.equal(stock({regime:'listed-small'}).base,0);
assert.equal(stock({regime:'domestic-sme'}).total,605000);
assert.equal(stock({regime:'major',profit:402500000,loss:0}).national,85000000);
assert.equal(stock({regime:'major-short'}).national,1650000);
assert.throws(()=>stock({confirmed:false}),/CONFIRM/);
assert.throws(()=>stock({profit:NaN}),/INPUT/);
assert.throws(()=>stock({usedBasic:2500001}),/INPUT/);
const property=p=>T.property({sale:2000000000,cost:1000000000,expenses:0,holdYears:15,residenceYears:0,confirmed:true,...p});
// NTS published example: KRW 2bn sale, 1bn basis, 15 full years.
assert.equal(property({}).longDeduction,300000000);
assert.equal(property({}).national,257010000);
assert.equal(property({regime:'multi2'}).national,582510000);
assert.equal(property({regime:'multi3'}).national,682260000);
assert.equal(property({regime:'one-home',sale:1200000000,cost:700000000}).total,0);
assert.equal(property({regime:'one-home',residenceYears:10}).longRate,.8);
assert.equal(property({regime:'one-home',residenceYears:2,holdYears:3}).longRate,.2);
assert.equal(property({regime:'one-home',residenceYears:1,holdYears:3}).longRate,.06);
// Joint ownership: use the whole-home price for the high-value fraction.
const joint=property({regime:'one-home',sale:1000000000,fullSale:2000000000,cost:500000000});
assert.equal(joint.ratio,.4);assert.equal(joint.eligibleGain,200000000);
assert.throws(()=>property({regime:'one-home',fullSale:1}),/FULLSALE/);
assert.equal(property({sale:100000000,cost:50000000,holdYears:0}).national,33250000);
assert.equal(property({sale:100000000,cost:50000000,holdYears:1}).national,28500000);
assert.equal(property({sale:100000000,cost:50000000,holdYears:0,asset:'building'}).national,23750000);
assert.equal(property({sale:100000000,cost:50000000,holdYears:1,asset:'building'}).national,19000000);
assert.equal(property({sale:100000000,cost:150000000}).total,0);
assert.throws(()=>property({regime:'multi2',holdYears:1}),/SCOPE/);
assert.throws(()=>property({asset:'land',regime:'one-home'}),/SCOPE/);
assert.throws(()=>property({holdYears:2.5}),/YEARS/);
assert.throws(()=>property({holdYears:3,residenceYears:4}),/RESIDENCE/);
// Independently integrate bands to check every breakpoint and continuity.
function integrate(base){let total=0,previous=0;for(const [end,rate]of T.BANDS){total+=Math.max(0,Math.min(base,end)-previous)*rate;if(base<=end)break;previous=end;}return total;}
for(const [end]of T.BANDS)if(Number.isFinite(end))for(const d of [-1,0,1])assert.ok(Math.abs(T.progressive(end+d).tax-integrate(end+d))<1e-5);
const c=T.custom({sale:10000,cost:5000,expenses:100,loss:400,allowance:500,rate:15,localRate:2});
assert.equal(c.base,4000);assert.equal(c.total,680);
assert.throws(()=>T.custom({sale:1,cost:0,expenses:0,loss:0,allowance:0,rate:90,localRate:20}),/INPUT/);
for(const prefix of ['','en/']){
 const tools=JSON.parse(fs.readFileSync(`dist/${prefix}tools.json`));assert.equal(tools.length,56);
 const tool=tools.find(t=>t[0]==='capital-gains');assert.ok(tool);
 assert.ok(fs.existsSync('dist/mascots/capital-gains.svg'));
 const page=fs.readFileSync(`dist/${prefix}capital-gains/index.html`,'utf8');
 assert.ok(page.includes('/tax-core.js')&&page.includes('/tax-tools.js'));
 assert.ok(page.includes('2026-10-12')&&page.includes('nts.go.kr'));
 assert.ok(page.includes(`https://dailykit.site/${prefix}capital-gains/`));
 if(prefix)assert.ok(!/[가-힣]/.test(page.replace(/<a[^>]*data-language="ko"[^>]*>.*?<\/a>/g,'')));
}
console.log('PASS: NTS worked examples, eight bracket boundaries, stock regimes, exemptions, joint ownership, short holdings, invalid input, both locales and source links');
