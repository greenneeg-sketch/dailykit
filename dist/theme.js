'use strict';
(()=>{
 const root=document.documentElement,key='haru-theme',valid=new Set(['system','light','dark']);
 let preference='system';try{const stored=localStorage.getItem(key);if(valid.has(stored))preference=stored;}catch{}
 const media=typeof matchMedia==='function'?matchMedia('(prefers-color-scheme: dark)'):null;
 const apply=()=>{const dark=preference==='dark'||preference==='system'&&!!media?.matches;root.dataset.theme=dark?'dark':'light';root.style.colorScheme=dark?'dark':'light';const meta=document.querySelector('meta[name="theme-color"]');if(meta)meta.setAttribute('content',dark?'#101827':'#2854e8');};
 apply();
 const setup=()=>{const control=document.getElementById('themeChoice');if(control){control.value=preference;control.addEventListener('change',()=>{if(!valid.has(control.value))return;preference=control.value;try{localStorage.setItem(key,preference)}catch{}apply();});}apply();};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',setup,{once:true});else setup();
 if(media?.addEventListener)media.addEventListener('change',()=>{if(preference==='system')apply();});else if(media?.addListener)media.addListener(()=>{if(preference==='system')apply();});
 window.addEventListener('storage',e=>{if(e.key===key||e.key===null){preference=valid.has(e.newValue)?e.newValue:'system';apply();const c=document.getElementById('themeChoice');if(c)c.value=preference;}});
})();
