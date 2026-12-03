(function(root){
 'use strict';
 const BASIC=2500000,LIMIT=1e13;
 const BANDS=[[14000000,.06,0],[50000000,.15,1260000],[88000000,.24,5760000],[150000000,.35,15440000],[300000000,.38,19940000],[500000000,.40,25940000],[1000000000,.42,35940000],[Infinity,.45,65940000]];
 const money=(v,max=LIMIT)=>{if(!Number.isFinite(v)||v<0||v>max)throw Error('INPUT');return v;};
 const years=v=>{money(v,100);if(!Number.isInteger(v))throw Error('YEARS');return v;};
 const oneOf=(v,choices)=>{if(!choices.includes(v))throw Error('INPUT');return v;};
 const progressive=base=>{money(base);const b=BANDS.find(b=>base<=b[0]);return {tax:Math.max(0,base*b[1]-b[2]),rate:b[1]};};
 const finish=(r,national)=>{r.national=Math.floor(Math.max(0,national)+1e-7);r.local=Math.floor(r.national*.1+1e-7);r.total=r.national+r.local;return r;};
 function stock({profit,loss,fees,usedBasic=0,regime='overseas',confirmed=false}){
  [profit,loss,fees].forEach(v=>money(v));money(usedBasic,BASIC);
  oneOf(regime,['overseas','listed-small','domestic-sme','domestic-other','major','major-short']);
  if(!confirmed)throw Error('CONFIRM');
  const net=profit-loss-fees,basic=regime==='listed-small'?0:BASIC-usedBasic,base=regime==='listed-small'?0:Math.max(0,net-basic);
  let rate=regime==='domestic-sme'?.1:regime==='major-short'?.3:regime==='listed-small'?0:.2;
  if(regime==='major'&&base>300000000)rate=.25;
  const national=regime==='major'?Math.min(base,300000000)*.2+Math.max(0,base-300000000)*.25:base*rate;
  return finish({gain:net,eligibleGain:regime==='listed-small'?0:Math.max(0,net),deduction:Math.min(Math.max(0,net),basic),base,rate,longRate:0,longDeduction:0,model:'stock',regime},national);
 }
 function property({sale,cost,expenses,holdYears,residenceYears=0,usedBasic=0,asset='house',regime='normal',fullSale=sale,confirmed=false}){
  [sale,cost,expenses].forEach(v=>money(v));if(sale<=0)throw Error('INPUT');years(holdYears);years(residenceYears);money(usedBasic,BASIC);
  if(residenceYears>holdYears)throw Error('RESIDENCE');
  oneOf(asset,['house','building','land']);oneOf(regime,['normal','one-home','multi2','multi3','nonbusiness']);
  if(!confirmed)throw Error('CONFIRM');
  if(['one-home','multi2','multi3'].includes(regime)&&(asset!=='house'||holdYears<2))throw Error('SCOPE');
  if(regime==='nonbusiness'&&asset!=='land')throw Error('SCOPE');
  const gain=sale-cost-expenses;
  if(regime==='one-home'){money(fullSale);if(fullSale<sale)throw Error('FULLSALE');}
  const ratio=regime==='one-home'?Math.max(0,(fullSale-1200000000)/fullSale):1;
  const eligibleGain=Math.max(0,gain)*ratio;
  let longRate=holdYears>=3?Math.min(holdYears,15)*.02:0;
  if(regime==='one-home'&&holdYears>=3&&residenceYears>=2)longRate=(Math.min(holdYears,10)+Math.min(residenceYears,10))*.04;
  if(['multi2','multi3'].includes(regime))longRate=0;
  const longDeduction=eligibleGain*longRate,income=Math.max(0,eligibleGain-longDeduction),deduction=Math.min(income,BASIC-usedBasic),base=Math.max(0,income-deduction);
  const band=progressive(base),extra=regime==='multi2'?.2:regime==='multi3'?.3:regime==='nonbusiness'?.1:0;
  let national=band.tax+base*extra,rate=band.rate+extra;
  const short=holdYears<1?(asset==='house'?.7:.5):holdYears<2?(asset==='house'?.6:.4):0;
  if(short&&base*short>national){national=base*short;rate=short;}
  return finish({gain,eligibleGain,ratio,longRate,longDeduction,deduction,base,rate,model:'property',regime},national);
 }
 function custom({sale,cost,expenses,loss,allowance,rate,localRate}){
  [sale,cost,expenses,loss,allowance].forEach(v=>money(v));money(rate,100);money(localRate,100-rate);
  const gain=sale-cost-expenses-loss,base=Math.max(0,gain-allowance),national=Math.round(base*rate)/100,local=Math.round(base*localRate)/100;
  return {gain,eligibleGain:Math.max(0,gain),deduction:Math.min(Math.max(0,gain),allowance),base,national,local,total:Math.round((national+local)*100)/100,rate:rate/100,longRate:0,longDeduction:0,model:'custom'};
 }
 const api={stock,property,custom,progressive,BANDS,BASIC,reviewed:'2026-10-12'};
 if(typeof module==='object'&&module.exports)module.exports=api;else root.DailyTax=api;
})(typeof globalThis!=='undefined'?globalThis:this);
