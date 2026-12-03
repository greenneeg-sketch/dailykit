/* Two-set Korean keyboard conversion. Input is processed locally. */
(function(root){'use strict';
const L=[...'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'],V=[...'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'],T=['',...'ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ'];
const keys='rRseEfaqQtTdwWczxvgkoiOjpuPhynbml',jamo='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎㅏㅐㅑㅒㅓㅔㅕㅖㅗㅛㅜㅠㅡㅣ';
const toJ=Object.fromEntries([...keys].map((k,i)=>[k,jamo[i]])),toK=Object.fromEntries([...jamo].map((j,i)=>[j,keys[i]]));
const vc={'ㅗㅏ':'ㅘ','ㅗㅐ':'ㅙ','ㅗㅣ':'ㅚ','ㅜㅓ':'ㅝ','ㅜㅔ':'ㅞ','ㅜㅣ':'ㅟ','ㅡㅣ':'ㅢ'},tc={'ㄱㅅ':'ㄳ','ㄴㅈ':'ㄵ','ㄴㅎ':'ㄶ','ㄹㄱ':'ㄺ','ㄹㅁ':'ㄻ','ㄹㅂ':'ㄼ','ㄹㅅ':'ㄽ','ㄹㅌ':'ㄾ','ㄹㅍ':'ㄿ','ㄹㅎ':'ㅀ','ㅂㅅ':'ㅄ'};
for(const [pair,j]of Object.entries({...vc,...tc}))toK[j]=[...pair].map(c=>toK[c]).join('');
function toKorean(text){const a=[...String(text)].map(c=>toJ[c]||toJ[c.toLowerCase()]||c);let out='';
for(let i=0;i<a.length;){const l=L.indexOf(a[i]);if(l>=0&&V.includes(a[i+1])){let v=a[i+1],end=i+2;if(vc[v+a[end]])v=vc[v+a[end++]];let t='';if(T.includes(a[end])&&a[end]&&!V.includes(a[end+1])){t=a[end++];if(tc[t+a[end]]&&!V.includes(a[end+1]))t=tc[t+a[end++]];}out+=String.fromCharCode(0xac00+(l*21+V.indexOf(v))*28+T.indexOf(t));i=end;}else{let c=a[i++];if(vc[c+a[i]])c=vc[c+a[i++]];out+=c;}}
return out;}
function toEnglish(text){let out='';for(const c of String(text).normalize('NFC')){const n=c.charCodeAt(0)-0xac00;if(n>=0&&n<11172){out+=toK[L[Math.floor(n/588)]]+toK[V[Math.floor(n%588/28)]]+(toK[T[n%28]]||'');}else out+=toK[c]||c;}return out;}
const api={toKorean,toEnglish};if(typeof module==='object'&&module.exports)module.exports=api;else root.HaruKeyboard=api;
})(typeof globalThis!=='undefined'?globalThis:this);
