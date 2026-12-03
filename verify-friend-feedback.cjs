const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const K=require('./dist/keyboard-core'),S=require('./dist/search-core'),N=require('./dist/tool-numbers');
for(const [a,b]of [['dkssud','안녕'],['dnjsgudgml','원형희'],['gkfn ehrn','하루 도구'],['rkqtdl','값이'],['dlfrdj','읽어'],['Rnjd','꿩'],['dkssud! 123\nQk','안녕! 123\n빠']])assert.equal(K.toKorean(a),b);
for(let n=0xac00;n<=0xd7a3;n++){let c=String.fromCharCode(n);assert.equal(K.toKorean(K.toEnglish(c)),c);}
assert.equal(K.toKorean('🙂 123 !\n'),'🙂 123 !\n');assert.equal(K.toEnglish('🙂 123 !\n'),'🙂 123 !\n');
assert.equal(K.toEnglish('한글 abc!'),'gksrmf abc!');
assert.equal(new Set(Object.values(N)).size,Object.keys(N).length);assert.equal(N.timer,1);assert.equal(N.fortune,53);assert.equal(N.keyboard,58);
for(const pre of ['','en/']){let tools=JSON.parse(fs.readFileSync('dist/'+pre+'tools.json'));assert.equal(tools.length,58);
 for(const t of tools)for(const q of [String(N[t[0]]),'#'+String(N[t[0]]).padStart(3,'0'),N[t[0]]+'번','tool '+N[t[0]],'도구 #'+N[t[0]]])assert.deepEqual(S.search(tools,q).items.map(t=>t[0]),[t[0]],q);
 for(const q of ['한영키','한영타','영타','keyboard','wrong keyboard','한글 깨짐'])assert.equal(S.search(tools,q).items[0][0],'keyboard');
 assert.deepEqual(S.search(tools,'#9999').items,[]);
 const page=fs.readFileSync('dist/'+pre+'keyboard/index.html','utf8');assert.ok(page.includes('data-tool="keyboard"'));assert.ok(page.includes('id="keyboardInput"'));assert.ok(page.includes('href="https://dailykit.site/'+pre+'keyboard/"'));assert.ok(fs.readFileSync('dist/'+pre+'index.html','utf8').includes('href="/'+pre+'keyboard/"'));
}
// Exercise the actual UI handlers, including legacy mismatched saved values and invalid input.
const C=require('./dist/fortune-core');for(const lang of ['ko','en']){const nodes=new Map();let saved=JSON.stringify({mode:'animal',choices:{star:'aries',animal:'rat'},birthYears:{rat:1987}});const el=()=>({textContent:'',value:'',hidden:false,children:[],attrs:{},append(...x){this.children.push(...x)},replaceChildren(){this.children=[]},setAttribute(k,v){this.attrs[k]=v},select(){}});const get=id=>{if(!nodes.has(id))nodes.set(id,el());return nodes.get(id)};
 vm.runInNewContext(fs.readFileSync('dist/fortune.js','utf8'),{HaruFortune:C,document:{documentElement:{lang},getElementById:get,createElement:el},localStorage:{getItem:()=>saved,setItem:(k,v)=>saved=v},navigator:{},Date});
 assert.equal(get('fortuneBirthYear').value,'1987');assert.equal(get('fortuneSign').value,'rabbit');
 for(const year of [1900,1987,1988,2000,2026]){get('fortuneBirthYear').value=String(year);get('fortuneBirthYear').oninput();const id=C.animals[((year-2020)%12+12)%12][0];assert.equal(get('fortuneSign').value,id);assert.ok(get('fortuneResultSign').textContent.includes(String(year)));}
 for(const sign of C.animals){get('fortuneSign').value=sign[0];get('fortuneSign').onchange();assert.ok(C.years(sign[0],2026,1900).includes(Number(get('fortuneBirthYear').value)));}
 const before=get('fortuneResultSign').textContent;get('fortuneBirthYear').value='198';get('fortuneBirthYear').oninput();assert.equal(get('fortuneResultSign').textContent,before);assert.ok(get('fortuneStatus').textContent.length>0);
}
console.log('PASS: all 11,172 Hangul syllables; keyboard examples; 580 number searches; bilingual discovery; fortune year/animal synchronization and old storage repair.');
