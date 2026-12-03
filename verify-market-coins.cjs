const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),Q=require('./dist/crypto-quotes.js');
(async()=>{
 let now=1800000000000,fail=false,calls=0;const events={},nodes={};
 const make=()=>({innerHTML:'',textContent:'',disabled:false,classList:{toggle(){}},setAttribute(){}});
 const host=Object.assign(make(),{hidden:false,querySelector(s){return nodes[s]??=make()}});
 class Clock extends Date{static now(){return now}}
 const context={Date:Clock,Intl,AbortController,console,HaruCrypto:Q,navigator:{onLine:true},document:{hidden:false,addEventListener(k,f){events[k]=f}},window:{addEventListener(k,f){events[k]=f}},MutationObserver:class{observe(){}},setInterval:()=>1,clearInterval(){},setTimeout:()=>1,clearTimeout(){},fetch:async()=>{calls++;if(fail)throw Error('offline');return{ok:true,json:async()=>['BTC','ETH','XRP','SOL','DOGE'].map((s,i)=>({symbol:s+'USDT',lastPrice:String(i+1),priceChangePercent:i?'2':'-3',closeTime:now,quoteVolume:'100'}))}}};
 vm.runInNewContext(fs.readFileSync('dist/market-coins.js','utf8'),context);context.MarketCoins.mount(host,false);await new Promise(r=>setImmediate(r));
 assert.equal(calls,1);assert.match(nodes['[data-coin-table]'].innerHTML,/BTC/);assert.match(nodes['[data-coin-table]'].innerHTML,/▼ -3%/);assert.match(nodes['[data-coin-table]'].innerHTML,/▲ \+2%/);assert.match(nodes['[data-coin-status]'].textContent,/최근 조회/);
 nodes['[data-coin-refresh]'].onclick();await new Promise(r=>setImmediate(r));assert.equal(calls,1,'manual refresh is throttled');
 now+=31000;fail=true;nodes['[data-coin-refresh]'].onclick();await new Promise(r=>setImmediate(r));assert.equal(calls,2);assert.match(nodes['[data-coin-status]'].textContent,/이전 조회값/);assert.match(nodes['[data-coin-table]'].innerHTML,/BTC/);
 context.navigator.onLine=false;events.offline();assert.match(nodes['[data-coin-status]'].textContent,/오프라인/);now+=31000;context.navigator.onLine=true;fail=false;host.hidden=true;events.online();await new Promise(r=>setImmediate(r));assert.equal(calls,2,'hidden tab does not fetch');
 host.hidden=false;events.online();await new Promise(r=>setImmediate(r));assert.equal(calls,3);assert.match(nodes['[data-coin-status]'].textContent,/최근 조회/);
 for(const lang of ['','en/']){const s=fs.readFileSync('dist/'+lang+'market-dashboard/index.html','utf8');assert.ok(s.indexOf('/crypto-quotes.js')<s.indexOf('/market-coins.js'));assert.ok(s.indexOf('/market-coins.js')<s.indexOf('/market-dashboard.js'))}
 console.log('PASS: live quote rendering, signed 24h changes, timestamps, throttle, retained stale values, offline, hidden tabs, recovery, bilingual script order');
})().catch(e=>{console.error(e);process.exit(1)});
