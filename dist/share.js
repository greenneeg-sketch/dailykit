'use strict';
(()=>{
const configs={compound:['initial','monthly','annual','years','timing'],units:['unitType','unitValue','unitFrom','unitTo'],percent:['percentMode','percentA','percentB'],savings:['savingMode','savingCurrent','savingTarget','savingRate','savingMonths','savingMonthly'],loan:['loanAmount','loanRate','loanMonths','loanMethod'],interval:['intervalWork','intervalRest','intervalRounds'],timer:['minutes','seconds'],exchange:['fxAmount','fxFrom','fxTo'],discount:['price','rate','coupon']};
const ids=configs[tool];if(!ids||!$('#workspace'))return;
const params=new URLSearchParams(location.search);let restored=false;
for(const id of ids){if(!params.has(id))continue;const e=$('#'+id),value=params.get(id);if(!e||value.length>60||e.disabled)continue;if(e.tagName==='SELECT'&&![...e.options].some(o=>o.value===value))continue;e.value=value;e.dispatchEvent(new Event('change',{bubbles:true}));e.dispatchEvent(new Event('input',{bubbles:true}));restored=true}
if(restored){for(const id of ['calculateCompound','calcNew','calc'])if($('#'+id))$('#'+id).click()}
const row=document.createElement('div');row.className='actions share-actions';const button=document.createElement('button');button.className='secondary';button.textContent=document.documentElement.lang==='en'?'Copy settings link':'설정 공유 링크 복사';button.onclick=async()=>{const url=new URL(location.origin+location.pathname);for(const id of ids){const e=$('#'+id);if(e)url.searchParams.set(id,e.value)}try{await navigator.clipboard.writeText(url.href);toast(document.documentElement.lang==='en'?'Settings link copied.':'설정 링크를 복사했어요.')}catch{toast(document.documentElement.lang==='en'?'Copy is unavailable in this browser.':'이 브라우저에서는 복사를 지원하지 않아요.')}};row.append(button);$('#workspace').append(row);
})();
