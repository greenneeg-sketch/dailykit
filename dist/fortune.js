(()=>{
'use strict';const C=HaruFortune,en=document.documentElement.lang==='en',t=(a,b)=>en?b:a,$=id=>document.getElementById(id),ix=en?1:0;
let mode='star',choices={star:'aries',animal:'rat'},birthYears={},selected=C.iso(new Date());
try{
 const saved=JSON.parse(localStorage.getItem('haru-fortune-v1'));
 if(saved&&['star','animal'].includes(saved.mode)){
  mode=saved.mode;
  for(const m of ['star','animal'])if((m==='star'?C.signs:C.animals).some(x=>x[0]===saved.choices?.[m]))choices[m]=saved.choices[m];
  for(const animal of C.animals){const y=saved.birthYears?.[animal[0]];if(Number.isInteger(y)&&y>=1900&&y<=new Date().getFullYear())birthYears[animal[0]]=y;}
 }
}catch{}
// Repair old independent selections while retaining the user's birth year.
const restoredYear=birthYears[choices.animal];
if(Number.isInteger(restoredYear)){choices.animal=C.animals[((restoredYear-2020)%12+12)%12][0];birthYears[choices.animal]=restoredYear;}
const dateLabel=day=>C.date(day).toLocaleDateString(en?'en-GB':'ko-KR',{year:'numeric',month:'long',day:'numeric',weekday:'long'});
function detail(id,full=false){if(mode==='star')return C.rangeLabel(id,en);const years=C.years(id);return (full?years:years.slice(-4)).join(' · ')+t('년생',' births')+(full?'':t(' 등',' and more'))}
function person(sign){return sign[en?2:1]+(mode==='animal'?t(' · '+birthYears[sign[0]]+'년생',' · Born '+birthYears[sign[0]]):' · '+C.rangeLabel(sign[0],en))}
function reading(){return C.read(mode,choices[mode],selected,mode==='animal'?birthYears[choices.animal]:null)}
function save(){try{localStorage.setItem('haru-fortune-v1',JSON.stringify({mode,choices,birthYears}));}catch{}}
function week(){
 const host=$('fortuneWeek');host.replaceChildren();
 for(const day of C.week(selected)){const d=C.date(day),b=document.createElement('button'),w=document.createElement('span'),n=document.createElement('strong');b.type='button';b.className='fortune-day';b.setAttribute('aria-pressed',String(day===selected));b.setAttribute('aria-label',dateLabel(day));w.textContent=d.toLocaleDateString(en?'en-GB':'ko-KR',{weekday:'short'});n.textContent=d.getDate();b.append(w,n);b.onclick=()=>{selected=day;$('fortuneDate').value=day;render()};host.append(b)}
}
function render(){
 const sign=(mode==='star'?C.signs:C.animals).find(x=>x[0]===choices[mode]),r=reading();
 $('fortuneDate').value=selected;week();$('fortuneResultDate').textContent=dateLabel(selected);$('fortuneResultSign').textContent=sign[3]+' '+person(sign);
 $('fortuneSelectionHint').textContent=mode==='star'?detail(sign[0])+t(' (양력 기준). 경계일은 출생연도·시각에 따라 달라질 수 있어요.',' (Gregorian dates). Boundary dates can vary by birth year and time.'):t('출생연도 예시: ','Example birth years: ')+detail(sign[0],true)+t('. 연도를 입력하면 띠가 자동으로 바뀌어요. 양력 연도 기준이며 설·입춘 전후 출생자는 실제 띠와 다를 수 있어요.','. Enter a year to update the animal automatically. Calendar-year mapping; births near Lunar New Year or the start of spring may differ.');
 $('fortuneHeadline').textContent=r.overview[ix];for(const key of ['overall','money','love','work','rest'])$('fortune-'+key).textContent=r[key][ix];$('fortuneColor').textContent=r.color[ix];$('fortuneNumber').textContent=r.number;$('fortuneItem').textContent=r.item[ix];$('fortuneStatus').textContent='';$('fortuneFallback').hidden=true;save();
}
function setBirthYears(){
 $('fortuneBirthField').hidden=mode!=='animal';if(mode!=='animal')return;
 const id=choices.animal,common=C.years(id,new Date().getFullYear(),1900),sel=$('fortuneBirthYear');
 if(!common.includes(birthYears[id]))birthYears[id]=common.filter(y=>y<=new Date().getFullYear()-25).at(-1)||common.at(-1);
 sel.max=String(new Date().getFullYear());sel.value=String(birthYears[id]);
 const hints=$('fortuneBirthSuggestions');hints.replaceChildren();for(const year of common.slice().reverse()){const o=document.createElement('option');o.value=String(year);hints.append(o)}
}
function setMode(){
 for(const m of ['star','animal'])$('fortuneMode-'+m).setAttribute('aria-pressed',String(m===mode));$('fortuneSignLabel').textContent=mode==='star'?t('나의 별자리','Your star sign'):t('나의 띠','Your zodiac animal');
 const sel=$('fortuneSign');sel.replaceChildren();for(const v of mode==='star'?C.signs:C.animals){const o=document.createElement('option');o.value=v[0];o.textContent=v[3]+' '+v[en?2:1]+' ('+detail(v[0])+')';sel.append(o)}sel.value=choices[mode];setBirthYears();render();
}
for(const m of ['star','animal'])$('fortuneMode-'+m).onclick=()=>{mode=m;setMode()};
$('fortuneSign').onchange=()=>{const previous=Number($('fortuneBirthYear').value);choices[mode]=$('fortuneSign').value;
 if(mode==='animal'){const years=C.years(choices.animal,new Date().getFullYear(),1900);birthYears[choices.animal]=years.reduce((best,y)=>Math.abs(y-previous)<Math.abs(best-previous)?y:best,years[0]);}
 setBirthYears();render()};
function changeBirthYear(){
 const raw=$('fortuneBirthYear').value,year=Number(raw);
 if(!/^\d{4}$/.test(raw)||!Number.isInteger(year)||year<1900||year>new Date().getFullYear()){$('fortuneStatus').textContent=t('1900년부터 올해까지의 출생연도 네 자리를 입력해 주세요.','Enter a four-digit birth year from 1900 to this year.');return;}
 choices.animal=C.animals[((year-2020)%12+12)%12][0];birthYears[choices.animal]=year;
 $('fortuneSign').value=choices.animal;setBirthYears();render();
}
$('fortuneBirthYear').oninput=changeBirthYear;$('fortuneBirthYear').onchange=changeBirthYear;
$('fortuneDate').onchange=()=>{try{C.date($('fortuneDate').value);selected=$('fortuneDate').value;render()}catch{$('fortuneStatus').textContent=t('1900~2100년의 올바른 날짜를 선택해 주세요.','Choose a valid date between 1900 and 2100.')}};
$('fortuneToday').onclick=()=>{selected=C.iso(new Date());render()};
function text(){const sign=(mode==='star'?C.signs:C.animals).find(x=>x[0]===choices[mode]),r=reading();return[t('하루도구 · 요일 운세','Daily Kit · Weekday fortune'),dateLabel(selected)+' · '+person(sign),r.overview[ix],t('종합: ','Overall: ')+r.overall[ix],t('금전: ','Money: ')+r.money[ix],t('관계: ','Connections: ')+r.love[ix],t('일·공부: ','Work & study: ')+r.work[ix],t('휴식: ','Rest: ')+r.rest[ix],t('행운의 색: ','Lucky colour: ')+r.color[ix]+' · '+t('숫자: ','Number: ')+r.number+' · '+r.item[ix],t('재미로 보는 창작 운세입니다.','A creative fortune for fun.'),'https://dailykit.site/'+(en?'en/':'')+'fortune/'].join('\n\n')}
async function copyValue(value,status,field){
 try{if(!navigator.clipboard?.writeText)throw Error('Clipboard unavailable');await navigator.clipboard.writeText(value);status.textContent=t('운세를 복사했어요. 카카오톡이나 메신저에 붙여넣어 보내세요.','Fortune copied. Paste it into your chat or message.');return true;}
 catch{field.hidden=false;field.value=value;field.focus?.();field.select();status.textContent=t('자동 복사가 차단되어 글을 선택했어요. PC는 Ctrl+C(맥은 ⌘+C), 휴대폰은 길게 눌러 복사한 뒤 메신저에 붙여넣어 주세요.','Automatic copying was blocked. Text is selected: press Ctrl+C (⌘+C on Mac), or long-press on mobile, then paste into your message.');return false;}
}
async function copy(){await copyValue(text(),$('fortuneStatus'),$('fortuneFallback'));}
let shareDialog;
function openShare(){
 if(!shareDialog){
  shareDialog=document.createElement('dialog');shareDialog.id='fortuneShareDialog';shareDialog.className='fortune-share-dialog';shareDialog.setAttribute('aria-labelledby','fortuneShareTitle');
  shareDialog.innerHTML='<h2 id="fortuneShareTitle">'+t('내 운세 공유하기','Share your fortune')+'</h2><p>'+t('결과를 복사한 뒤 카카오톡·메신저·이메일에 붙여넣어 보내세요.','Copy your result, then paste it into a chat, message or email.')+'</p><label for="fortuneShareText">'+t('공유할 운세','Fortune to share')+'</label><textarea id="fortuneShareText" rows="9" readonly></textarea><div class="fortune-actions"><button type="button" class="primary" id="fortuneShareCopy">'+t('운세 복사','Copy fortune')+'</button><button type="button" class="secondary" id="fortuneShareNative">'+t('기기로 공유','Share via device')+'</button><button type="button" class="secondary" id="fortuneShareClose">'+t('닫기','Close')+'</button></div><p id="fortuneShareStatus" role="status" aria-live="polite"></p>';
  document.body.append(shareDialog);
  $('fortuneShareCopy').onclick=()=>copyValue($('fortuneShareText').value,$('fortuneShareStatus'),$('fortuneShareText'));
  $('fortuneShareClose').onclick=()=>shareDialog.close();
  $('fortuneShareNative').onclick=async()=>{
   try{await navigator.share({title:t('나의 요일 운세','My weekday fortune'),text:$('fortuneShareText').value});$('fortuneShareStatus').textContent=t('공유창을 닫았어요. 필요하면 운세를 복사해 보내세요.','The share dialog has closed. You can also copy the fortune.');}
   catch(e){$('fortuneShareStatus').textContent=e?.name==='AbortError'?t('기기 공유를 취소했어요. 운세 복사로도 보낼 수 있어요.','Device sharing was cancelled. You can still copy the fortune.'):t('이 브라우저에서 기기 공유를 열 수 없어요. 운세 복사를 눌러 보내세요.','Device sharing is unavailable. Use Copy fortune instead.');}
  };
  shareDialog.addEventListener('click',e=>{if(e.target===shareDialog)shareDialog.close()});
 }
 const value=text();$('fortuneShareText').value=value;$('fortuneShareStatus').textContent='';$('fortuneShareNative').hidden=typeof navigator.share!=='function';
 if(typeof shareDialog.showModal==='function'){if(!shareDialog.open)shareDialog.showModal();}
 else{$('fortuneFallback').hidden=false;$('fortuneFallback').value=value;$('fortuneFallback').focus?.();$('fortuneFallback').select();$('fortuneStatus').textContent=t('아래 운세를 복사해 메신저에 붙여넣어 주세요. PC는 Ctrl+C(맥은 ⌘+C)로 복사할 수 있어요.','Copy the text below and paste it into your message. Use Ctrl+C (⌘+C on Mac).');}
}
$('fortuneCopy').onclick=copy;
$('fortuneShare').onclick=async()=>{
 // Keep direct device sharing on touch devices. Desktop always gets a visible copy panel.
 const desktop=typeof matchMedia==='function'&&matchMedia('(hover: hover) and (pointer: fine)').matches;
 if(!desktop&&typeof navigator.share==='function'){
  try{await navigator.share({title:t('나의 요일 운세','My weekday fortune'),text:text()});return;}
  catch(e){if(e?.name==='AbortError'){$('fortuneStatus').textContent=t('공유를 취소했어요. 결과 복사로도 보낼 수 있어요.','Sharing was cancelled. You can still use Copy result.');return;}}
 }
 openShare();
};setMode();
})();
