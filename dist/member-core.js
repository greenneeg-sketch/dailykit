/* Cloud copies contain local progress, never auth tokens or verified leaderboard secrets. */
(function(root){'use strict';
const KEYS=['haru-favorites','haru-puzzle-v1','haru-sudoku-v1','haru-apple-stage-v1','haru-apple-v1','haru-game-history-v1'];
const num=(v,max=1e10)=>Number.isFinite(v)&&v>=0?Math.min(max,Math.floor(v)):0;
const obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{};
function stages(raw,sudoku=false){const out={};for(const [k,v] of Object.entries(obj(raw))){if(!/^\d+$/.test(k)||+k<1||+k>(sudoku?120:1200)||!v||![1,2,3].includes(v.stars))continue;out[k]=sudoku?{stars:v.stars,ms:num(v.ms)}:{stars:v.stars,score:num(v.score)};}return out}
function clean(key,value){const v=obj(value);switch(key){case 'haru-favorites':return Array.isArray(value)?[...new Set(value.filter(x=>typeof x==='string'&&/^[a-z0-9-]{1,50}$/.test(x)))].slice(0,150):[];
case 'haru-puzzle-v1':return {version:1,resetEpoch:'2026-10-28-reset-1',stages:v.resetEpoch==='2026-10-28-reset-1'?stages(v.stages):{},active:null,sound:!!v.sound,boostBag:Object.fromEntries(['tap','row','col','scatter','shuffle'].map(k=>[k,num(v.boostBag?.[k],999999)]))};
case 'haru-sudoku-v1':return {version:1,stages:stages(v.stages,true),difficulty:num(v.difficulty,3),active:null};
case 'haru-apple-stage-v1':case 'haru-apple-v1':{const best=obj(v.best);return {character:['timer','compound','spelling','lunar','pdf-jpg','morse'].includes(v.character)?v.character:'timer',rounds:num(v.rounds),best:Object.keys(best).length?{score:num(best.score),completed:num(best.completed,1000),elapsed:num(best.elapsed),character:typeof best.character==='string'?best.character.slice(0,12):'timer'}:null,active:null};}
case 'haru-game-history-v1':return Array.isArray(value)?value.filter(x=>x&&Number.isFinite(x.score)&&typeof x.day==='string').slice(-200).map(x=>({score:num(x.score),day:x.day.slice(0,20),rounds:num(x.rounds)})):[];
default:return null;}}
function capture(storage){const data={};for(const k of KEYS){let v=null;try{v=JSON.parse(storage.getItem(k))}catch{}data[k]=clean(k,v)}return {version:1,values:data}}
function sanitize(doc){if(doc?.version!==1)throw Error('Unsupported cloud save');const out={version:1,values:{}};for(const k of KEYS)out.values[k]=clean(k,doc.values?.[k]);return out}
function apply(doc,storage){const data=sanitize(doc);for(const k of KEYS)storage.setItem(k,JSON.stringify(data.values[k]));return data}
// Merge only bounded progress copies, never verified ranks, wallets or live boards.
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function merge(base,local,remote){
 const b=sanitize(base).values,l=sanitize(local).values,r=sanitize(remote).values,out=sanitize(local).values;
 const choose=(key,field)=>same(l[key][field],b[key][field])?r[key][field]:l[key][field];
 const f='haru-favorites';
 // A removal of an existing favorite wins; new favorites from either side survive.
 out[f]=[...new Set([...l[f],...r[f]])].filter(x=>!b[f].includes(x)||(l[f].includes(x)&&r[f].includes(x))).slice(0,150);
 for(const key of ['haru-puzzle-v1','haru-sudoku-v1']){
  const levels={};for(const n of new Set([...Object.keys(l[key].stages),...Object.keys(r[key].stages)])){
   const a=l[key].stages[n],z=r[key].stages[n];if(!a||!z){levels[n]=a||z;continue;}
   levels[n]=key==='haru-puzzle-v1'?{stars:Math.max(a.stars,z.stars),score:Math.max(a.score,z.score)}:{stars:Math.max(a.stars,z.stars),ms:!a.ms?z.ms:!z.ms?a.ms:Math.min(a.ms,z.ms)};
  }out[key].stages=levels;
 }
 const pk='haru-puzzle-v1',conflicts=[];
 for(const k of Object.keys(l[pk].boostBag)){
  const a=l[pk].boostBag[k],z=r[pk].boostBag[k],prior=b[pk].boostBag[k];
  if(a!==prior&&z!==prior&&!same(l,r))conflicts.push(k);
  out[pk].boostBag[k]=a===prior?z:a;
 }
 out[pk].sound=choose(pk,'sound');out['haru-sudoku-v1'].difficulty=choose('haru-sudoku-v1','difficulty');
 for(const key of ['haru-apple-stage-v1','haru-apple-v1']){
  const a=l[key].best,z=r[key].best;
  const better=(x,y)=>x&&(!y||(key==='haru-apple-stage-v1'&&x.completed!==y.completed?x.completed>y.completed:x.score!==y.score?x.score>y.score:x.elapsed<y.elapsed));
  out[key].best=better(z,a)?z:a;
  out[key].rounds=Math.max(l[key].rounds,r[key].rounds);out[key].character=choose(key,'character');
 }
 const hk='haru-game-history-v1',seen=new Set();
 out[hk]=[...l[hk],...r[hk]].filter(x=>{const k=JSON.stringify(x);if(seen.has(k))return false;seen.add(k);return true}).sort((a,z)=>a.day.localeCompare(z.day)||a.score-z.score).slice(-200);
 return {doc:sanitize({version:1,values:out}),conflicts};
}
// Pulls preserve an unfinished board and device-only settings; restore is explicitly destructive.
function applyProgress(doc,storage){const data=sanitize(doc);for(const key of KEYS){
 if(key==='haru-favorites'||key==='haru-game-history-v1'){storage.setItem(key,JSON.stringify(data.values[key]));continue;}
 let raw={};try{raw=obj(JSON.parse(storage.getItem(key)))}catch{}
 storage.setItem(key,JSON.stringify({...raw,...data.values[key],active:raw.active??null}));
}return data;}
const api={KEYS,clean,capture,sanitize,apply,merge,applyProgress};if(typeof module==='object')module.exports=api;else root.DailyMemberCore=api;
})(typeof globalThis==='object'?globalThis:this);
