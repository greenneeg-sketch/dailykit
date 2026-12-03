/* Local runtime waits for device state before any tool is initialized. */
(()=>{
 const post=data=>window.ReactNativeWebView?.postMessage(JSON.stringify(data));
 const params=new URLSearchParams(location.search),theme=params.get('theme')==='dark'?'dark':'light';document.documentElement.dataset.theme=theme;document.documentElement.style.colorScheme=theme;
 window.HaruNetworkOnline=false;
 const nativeFetch=window.fetch.bind(window);window.fetch=(input,init)=>{const url=new URL(typeof input==='string'?input:input.url||String(input),location.href);if(url.origin!==location.origin&&(url.protocol!=='https:'||!window.HaruNetworkOnline))return Promise.reject(Error('OFFLINE'));return nativeFetch(input,init);};
 const data={},read=Storage.prototype.getItem,write=Storage.prototype.setItem;
 Storage.prototype.getItem=function(key){if(key in data)return data[key];return read.call(this,key)};
 Storage.prototype.setItem=function(key,value){data[key]=String(value);write.call(this,key,value);if(['haru-favorites','haru-recent','haru-checklist','haru-fx-cache'].includes(key))post({type:'tool-state',key,value:String(value)})};
 try{Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>post({type:'copy',text:String(text).slice(0,200000)})}})}catch{}
 window.HaruNativeUpdate=config=>{window.HaruNetworkOnline=!!config.online;if(config.theme){document.documentElement.dataset.theme=config.theme;document.documentElement.style.colorScheme=config.theme;}};

 let fullscreen=null;
 try{Object.defineProperty(document,'fullscreenElement',{configurable:true,get:()=>fullscreen});Element.prototype.requestFullscreen=async function(){fullscreen=this;document.documentElement.classList.add('native-fullscreen');post({type:'fullscreen',enabled:true});document.dispatchEvent(new Event('fullscreenchange'));};document.exitFullscreen=async()=>{fullscreen=null;document.documentElement.classList.remove('native-fullscreen');post({type:'fullscreen',enabled:false});document.dispatchEvent(new Event('fullscreenchange'));};}catch{}
 let booted=false;
 window.HaruNativeBoot=async config=>{if(booted)return;booted=true;Object.assign(data,config.state||{});window.HaruNativeUpdate(config);try{for(const placeholder of document.querySelectorAll('script[data-native-script]')){await new Promise((resolve,reject)=>{const script=document.createElement('script');script.src=placeholder.dataset.nativeScript;script.async=false;script.onload=resolve;script.onerror=reject;document.head.append(script);});}if(document.body.dataset.tool==='checklist')document.querySelectorAll('button').forEach(b=>{if(/print|인쇄/i.test(b.textContent))b.hidden=true;});post({type:'runtime-loaded'});}catch{post({type:'runtime-error'});}};
 document.addEventListener('DOMContentLoaded',()=>post({type:'runtime-ready'}));
})();
