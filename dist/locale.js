/* Country selects a default. An explicit language choice always wins. */
(()=>{
 const current=document.documentElement.lang==='en'?'en':'ko';
 const read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}};
 const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
 const pathFor=lang=>{const path=location.pathname.replace(/^\/en(?=\/|$)/,'')||'/';return(lang==='en'?'/en':'')+path+location.search+location.hash};
 let touched=false;for(const event of ['pointerdown','keydown','input'])document.addEventListener(event,()=>{touched=true},{once:true,capture:true});
 document.querySelectorAll('[data-language]').forEach(a=>a.addEventListener('click',()=>{save('haru-language',a.dataset.language)}));
 const go=lang=>{if(lang!==current&&!touched)location.replace(pathFor(lang))};
 const preference=read('haru-language');
 if(preference==='ko'||preference==='en'){go(preference);return}
 // Explicit English URLs remain English, and crawlers see stable language URLs.
 if(current==='en'||/bot|crawler|spider|slurp|yeti|bingpreview/i.test(navigator.userAgent))return;
 const cached=read('haru-country');
 if(cached&&/^[A-Z]{2}$/.test(cached.country)&&Date.now()-cached.at>=0&&Date.now()-cached.at<6*3600000){go(cached.country==='KR'?'ko':'en');return}
 const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),2200);
 fetch('https://api.country.is/',{signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store'})
 .then(r=>{if(!r.ok)throw Error('Country unavailable');return r.json()})
 .then(d=>{if(!/^[A-Z]{2}$/.test(d.country))throw Error('Invalid country');save('haru-country',{country:d.country,at:Date.now()});go(d.country==='KR'?'ko':'en')})
 .catch(()=>{go((navigator.language||'en').toLowerCase().startsWith('ko')?'ko':'en')})
 .finally(()=>clearTimeout(timeout));
})();
