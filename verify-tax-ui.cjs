// Minimal DOM harness verifies the actual UI handlers; it is not browser QA.
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
function launch(EN){
 const nodes=new Map();let saved=null,shared=null;
 class Element{
  constructor(id,attrs={}){this.id=id;this.type=attrs.type||'';this.value=attrs.value||'';this.checked=attrs.checked;this.disabled=false;this.listeners={};this.children=[];this.options=[];this.textContent='';}
  set innerHTML(html){this.html=html;this.children=parse(html);}
  get innerHTML(){return this.html||'';}
  addEventListener(type,fn){this.listeners[type]=fn;}
  querySelectorAll(){return this.children.filter(e=>e.type!=='button');}
  get selectedOptions(){return [{textContent:this.options.find(o=>o.value===this.value)?.text||''}];}
 }
 function parse(html){
  const result=[];
  for(const m of html.matchAll(/<(input|button|select|div|p)\b([^>]*)>/g)){
   const attrs={};for(const a of m[2].matchAll(/([\w-]+)="([^"]*)"/g))attrs[a[1]]=a[2];
   if(!attrs.id)continue;const e=new Element(attrs.id,{...attrs,type:m[1]==='button'?'button':m[1]==='select'?'select':attrs.type,checked:/\bchecked\b/.test(m[2])});
   if(m[1]==='select'){const end=html.indexOf('</select>',m.index);for(const o of html.slice(m.index,end).matchAll(/<option value="([^"]*)">([^<]*)<\/option>/g))e.options.push({value:o[1],text:o[2]});e.value=e.options[0]?.value||'';}
   nodes.set(e.id,e);result.push(e);
  }
  return result;
 }
 const get=id=>{const e=nodes.get(id.replace(/^#/,''));if(!e)throw Error('Missing element '+id);return e;};
 const context={tool:'capital-gains',EN,T:(a,b)=>EN?b:a,N:String,esc:String,DailyTax:require('./dist/tax-core.js'),$ :get,val:id=>get(id).value,
  select:(id,label,values)=>`<label>${label}<select id="${id}">${values.map(([v,t])=>`<option value="${v}">${t}</option>`).join('')}</select></label>`,
  field:(id,label,value,type,attrs)=>`<label>${label}<input id="${id}" type="${type}" value="${value}" ${attrs}></label>`,
  btn:(id,text)=>`<button id="${id}">${text}</button>`,form:html=>parse(html),Blob,navigator:{clipboard:{writeText:async text=>{shared=text;}}},saveBlob:(blob,name)=>saved={blob,name},Intl,Number,Object,Math,Error};
 vm.runInNewContext(fs.readFileSync('dist/tax-tools.js','utf8'),context);
 return {get,calculate:()=>get('taxCalculate').onclick(),change:(id,value)=>{get(id).value=value;get(id).onchange?.();},saved:()=>saved,shared:()=>shared};
}
(async()=>{
 const ko=launch(false);assert.equal(ko.get('taxScope').value,'korea');assert.equal(ko.get('taxCopy').disabled,true);
 ko.calculate();assert.match(ko.get('taxResult').textContent,/확인란/);
 ko.get('taxConfirm').checked=true;ko.calculate();assert.match(ko.get('taxResult').innerHTML,/1,210,000 KRW/);assert.equal(ko.get('taxCopy').disabled,false);
 await ko.get('taxCopy').onclick();assert.match(ko.shared(),/1,210,000 KRW/);
 ko.get('taxSave').onclick();assert.equal(ko.saved().name,'dailykit-capital-gains.txt');assert.match(await ko.saved().blob.text(),/Rules|규칙 확인일/);
 ko.get('taxInputs').listeners.input();assert.equal(ko.get('taxShare').disabled,true);
 ko.change('taxAsset','property');ko.get('taxConfirm').checked=true;ko.calculate();assert.match(ko.get('taxResult').innerHTML,/예상 세금 합계/);
 ko.change('taxAsset','stock');assert.equal(ko.get('taxProfit').value,'10000000');
 const en=launch(true);assert.equal(en.get('taxScope').value,'custom');en.calculate();assert.match(en.get('taxResult').textContent,/empty/);
 en.get('taxRate').value='15';en.calculate();assert.match(en.get('taxResult').innerHTML,/750 USD/);
 en.change('taxScope','korea');assert.equal(en.get('taxStockRegime').value,'overseas');en.get('taxConfirm').checked=true;en.calculate();assert.match(en.get('taxResult').innerHTML,/1,210,000 KRW/);
 console.log('PASS: actual Korean/English UI handlers, eligibility gate, empty-rate gate, calculation, copy/TXT, stale-result clearing and cached inputs');
})();
