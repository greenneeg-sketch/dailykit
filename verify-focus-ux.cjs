const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const data=JSON.parse(fs.readFileSync('dist/tools.json'));
const source=fs.readFileSync('dist/app.js','utf8');
const chunk=source.slice(source.indexOf('const primaryIds='),source.indexOf("fetch('/tools.json')"));
const nodes=Object.fromEntries(['search','toolCards','moreTools','moreToolCards','moreToolsCount','empty','countLabel','listTitle','filters','favorites','favoriteCards'].map(id=>[id,{value:'',innerHTML:'',textContent:'',hidden:false}]));
const c={DailySearch:require('./dist/search-core.js'),document:{documentElement:{lang:'ko'}},$:s=>nodes[s.slice(1)],$$:()=>[],tools:data,favorites:['loan'],category:'전체',card:t=>`[${t[0]}]`,bindStars(){}};
vm.createContext(c);vm.runInContext(chunk,c);vm.runInContext('renderHome()',c);
assert.equal((nodes.toolCards.innerHTML.match(/\[/g)||[]).length,12);
assert.equal((nodes.moreToolCards.innerHTML.match(/\[/g)||[]).length,44);
assert.equal(nodes.moreTools.hidden,false);assert.equal(nodes.favoriteCards.innerHTML,'[loan]');
nodes.search.value='대출';vm.runInContext('renderHome()',c);assert.match(nodes.toolCards.innerHTML,/\[loan\]/);assert.equal(nodes.moreTools.hidden,true);
nodes.search.value='';c.category='즐겨찾기';vm.runInContext('renderHome()',c);assert.equal(nodes.toolCards.innerHTML,'[loan]');
c.category='전체';nodes.search.value='no-such-tool-x';vm.runInContext('renderHome()',c);assert.equal(nodes.empty.hidden,false);
// Pin and unpin through the actual tool handler, with local state only.
for(const en of [false,true]){
 const b={setAttribute(k,v){this[k]=v}},saved=[];
 const ctx={document:{documentElement:{lang:en?'en':'ko'},body:{dataset:{tool:'loan'}},getElementById:()=>b},favorites:[],set:(key,v)=>saved.push([key,[...v]]),toast(){}};
 vm.createContext(ctx);vm.runInContext(fs.readFileSync('dist/focus-ux.js','utf8'),ctx);b.onclick();assert.equal(ctx.favorites[0],'loan');assert.equal(b['aria-pressed'],'true');b.onclick();assert.equal(ctx.favorites.length,0);assert.equal(b['aria-pressed'],'false');assert.equal(saved.length,2);
}
for(const [prefix,lang]of [['','ko'],['en/','en']])for(const t of data){
 const path=`dist/${prefix}${t[0]}/`,m=JSON.parse(fs.readFileSync(path+'manifest.webmanifest'));
 assert.equal(m.id,'/'+t[0]+'/');assert.equal(m.start_url,'/'+prefix+t[0]+'/');assert.equal(m.lang,lang);assert.equal(m.scope,'/');
 const html=fs.readFileSync(path+'index.html','utf8');assert.ok(html.includes(`href="/${prefix}${t[0]}/manifest.webmanifest"`));
 assert.match(html,/<details class="tool-help"><summary>/);assert.ok(!html.includes('<details class="tool-help" open'));assert.ok(html.includes('class="guide"'));
 assert.ok(html.includes('id="pinTool"'));for(const icon of m.icons)assert.ok(fs.existsSync('dist'+icon.src));
}
for(const prefix of ['','en/']){const h=fs.readFileSync(`dist/${prefix}index.html`,'utf8');assert.ok(h.indexOf('id="toolCards"')<h.indexOf('class="home-help"'));assert.match(h,/<details id="moreTools"/);}
console.log('PASS: 12+44 disclosure, search across hidden tools, My tools filter, pin/unpin persistence, 112 direct-launch manifests, folded guidance with HTML content preserved');
