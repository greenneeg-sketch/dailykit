'use strict';
const HaruCore=(()=>{
 const morse=Object.fromEntries('A .-|B -...|C -.-.|D -..|E .|F ..-.|G --.|H ....|I ..|J .---|K -.-|L .-..|M --|N -.|O ---|P .--.|Q --.-|R .-.|S ...|T -|U ..-|V ...-|W .--|X -..-|Y -.--|Z --..|0 -----|1 .----|2 ..---|3 ...--|4 ....-|5 .....|6 -....|7 --...|8 ---..|9 ----.|. .-.-.-|, --..--|? ..--..|\' .----.|/ -..-.|( -.--.|) -.--.-|: ---...|= -...-|+ .-.-.|- -....-|" .-..-.|@ .--.-.'.split('|').map(s=>s.split(' ')));
 const reverse=Object.fromEntries(Object.entries(morse).map(([a,b])=>[b,a]));
 function encode(text){const t=text.trim().toUpperCase();if(!t)throw Error('Enter text to convert.');const bad=[...new Set([...t].filter(c=>!morse[c]&&!/\s/.test(c)))];if(bad.length)throw Error('Unsupported characters: '+bad.join(' '));return t.split(/\s+/).map(w=>[...w].map(c=>morse[c]).join(' ')).join(' / ')}
 function decode(text){const t=text.trim().replace(/[·•]/g,'.').replace(/[–—]/g,'-');if(!t)throw Error('Enter Morse code.');return t.split(/\s*\/\s*/).map(w=>{if(!w.trim())throw Error('There is an empty word. Check the / separators.');return w.trim().split(/\s+/).map(c=>{if(!reverse[c])throw Error('Unrecognized Morse code: '+c);return reverse[c]}).join('')}).join(' ')}
 function compound(initial,monthly,annual,years,timing='end'){
 if(![initial,monthly,annual,years].every(Number.isFinite)||initial<0||monthly<0||initial>1e15||monthly>1e13||annual<=-100||annual>1000||!Number.isInteger(years)||years<0||years>100||!['end','begin'].includes(timing))throw Error('Enter nonnegative amounts, a return above −100% and up to 1,000%, and 0–100 whole years.');
 const rate=Math.expm1(Math.log1p(annual/100)/12),rows=[{year:0,principal:initial,balance:initial,gain:0}];let balance=initial,principal=initial;
 for(let m=1;m<=years*12;m++){balance=timing==='begin'?(balance+monthly)*(1+rate):balance*(1+rate)+monthly;principal+=monthly;if(!Number.isFinite(balance)||balance>1e18)throw Error('The result is too large. Reduce the return or duration.');if(m%12===0)rows.push({year:m/12,principal,balance,gain:balance-principal})}
 return{balance,principal,gain:balance-principal,rows};
 }
 function fx(amount,base,quote,rates){if(!Number.isFinite(amount)||amount<0||amount>1e15||!Number.isFinite(rates[base])||!Number.isFinite(rates[quote])||rates[base]<=0||rates[quote]<=0)throw Error('Check the amount and currencies.');return amount*rates[quote]/rates[base]}
 function gold(usd,krw,grams,purity){if(![usd,krw,grams,purity].every(Number.isFinite)||usd<=0||krw<=0||grams<0||purity<=0||purity>1)throw Error('Check the price and weight.');return usd/31.1034768*krw*grams*purity}
 return {morse,encode,decode,compound,fx,gold};
})();
if(typeof module!=='undefined')module.exports=HaruCore;
