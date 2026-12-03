const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),C=require('./dist/fortune-core');
function setup({en=false,desktop=true,clipboard=true,native=false,nativeError=null,modal=true}={}){
 const nodes=new Map(),dialogs=[];let copied='',nativeCalls=0;
 const el=()=>({value:'',textContent:'',hidden:false,open:false,children:[],attrs:{},append(...x){this.children.push(...x)},replaceChildren(){this.children=[]},setAttribute(k,v){this.attrs[k]=v},focus(){this.focused=true},select(){this.selected=true},addEventListener(){},...(modal?{showModal(){this.open=true}}:{}),close(){this.open=false}});
 const get=id=>{if(!nodes.has(id))nodes.set(id,el());return nodes.get(id)};
 const nav={clipboard:{writeText:async v=>{if(!clipboard)throw Error('denied');copied=v}}};
 if(native)nav.share=async()=>{nativeCalls++;if(nativeError)throw{name:nativeError}};
 vm.runInNewContext(fs.readFileSync('dist/fortune.js','utf8'),{HaruFortune:C,document:{documentElement:{lang:en?'en':'ko'},getElementById:get,createElement:el,body:{append:d=>{dialogs.push(d);nodes.set(d.id,d)}}},navigator:nav,matchMedia:()=>({matches:desktop}),localStorage:{getItem:()=>null,setItem(){}},Date});
 return{get,dialogs,get copied(){return copied},get calls(){return nativeCalls}};
}
(async()=>{
for(const en of [false,true]){
 let s=setup({en,native:true});await s.get('fortuneShare').onclick();assert.equal(s.calls,0,'desktop does not auto-open OS share');assert.equal(s.dialogs.length,1);assert.equal(s.dialogs[0].open,true);
 const text=s.get('fortuneShareText').value;assert.ok(text.includes(en?'Aries':'양자리'));assert.ok(text.includes(en?'https://dailykit.site/en/fortune/':'https://dailykit.site/fortune/'));assert.ok(text.includes('\n\n'));
 await s.get('fortuneShareCopy').onclick();assert.equal(s.copied,text);assert.match(s.get('fortuneShareStatus').textContent,en?/copied/:/복사했어요/);
 s.get('fortuneShareClose').onclick();assert.equal(s.dialogs[0].open,false);await s.get('fortuneShare').onclick();assert.equal(s.dialogs.length,1);
 s=setup({en,clipboard:false});await s.get('fortuneShare').onclick();assert.equal(s.get('fortuneShareNative').hidden,true);await s.get('fortuneShareCopy').onclick();assert.equal(s.get('fortuneShareText').selected,true);assert.match(s.get('fortuneShareStatus').textContent,/Ctrl\+C/);
 s=setup({en,native:true,nativeError:'NotAllowedError'});await s.get('fortuneShare').onclick();await s.get('fortuneShareNative').onclick();assert.match(s.get('fortuneShareStatus').textContent,en?/unavailable/:/열 수 없어요/);
 s=setup({en,desktop:false,native:true,nativeError:'NotAllowedError'});await s.get('fortuneShare').onclick();assert.equal(s.calls,1);assert.equal(s.dialogs[0].open,true);
 s=setup({en,desktop:false,native:true,nativeError:'AbortError'});await s.get('fortuneShare').onclick();assert.equal(s.dialogs.length,0);assert.match(s.get('fortuneStatus').textContent,en?/cancelled/:/취소/);
 s=setup({en,desktop:false,native:true});await s.get('fortuneShare').onclick();assert.equal(s.calls,1);assert.equal(s.dialogs.length,0);
 s=setup({en,modal:false});await s.get('fortuneShare').onclick();assert.equal(s.get('fortuneFallback').hidden,false);assert.equal(s.get('fortuneFallback').selected,true);assert.match(s.get('fortuneStatus').textContent,/Ctrl\+C/);
 s=setup({en,clipboard:false});await s.get('fortuneCopy').onclick();assert.equal(s.get('fortuneFallback').selected,true);assert.match(s.get('fortuneStatus').textContent,/Ctrl\+C/);
}
console.log('PASS: KO/EN desktop panel, clipboard success/denial, optional native failure, mobile success/cancel/failure, no dialog support, direct copy fallback.');
})().catch(e=>{console.error(e);process.exit(1)});
