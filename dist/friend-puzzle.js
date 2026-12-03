(async()=>{
if(!await window.FriendPuzzle.ready)return;
'use strict';const C=PuzzleCore,en=document.documentElement.lang==='en',T=(a,b)=>en?b:a,$=id=>document.getElementById(id),KEY='haru-friend-puzzle-v1:'+window.FriendPuzzle.id,WALLET='haru-friend-stars-unused';
const boostNames={tap:T('한 칸 제거','Single cell'),row:T('가로 제거','Clear row'),col:T('세로 제거','Clear column'),scatter:T('무작위 12칸','Random 12'),shuffle:T('전체 섞기','Shuffle')};
const assets=['timer','compound','spelling','lunar','pdf-jpg','morse'],names=en?['Red clock','Yellow coin','Green pencil','Blue calendar','Orange paper','Violet robot']:['빨강 시계','노랑 동전','초록 연필','파랑 달력','주황 종이','보라 로봇'],colors=['#f56a6a','#ffda3e','#66c65b','#59a5f0','#ffa34e','#9986f1'],symbols={row:'↔',col:'↕',bomb:'✦',rainbow:'★',fly:'➤'},specialNames={row:T('가로 로켓','Row rocket'),col:T('세로 로켓','Column rocket'),bomb:T('주변 폭탄','Bomb'),rainbow:T('별빛 도구함','Star toolbox'),fly:T('도움 비행기','Helper plane')},chapters=en?['Sunny shelf','Paper drawer','Brass workbench','Moonlit bookcase','The grand toolbox','Mint courtyard','Twin-star drawer','Clockwork corridor','Cloud attic','Prism studio','Rainy window','Copper garden','Starlight observatory','Secret passage','Moonlit terrace','Crystal library','Rainbow workshop','Golden compass','Skyward toolbox','Master collection']:['햇살 선반','종이 서랍','황동 작업대','달빛 책장','커다란 도구함','민트빛 안뜰','쌍둥이별 서랍','태엽 복도','구름 다락방','프리즘 공방','빗소리 창가','구리빛 정원','별빛 관측소','비밀 통로','달빛 테라스','수정 도서관','무지개 작업실','황금 나침반','하늘 도구함','마스터 컬렉션'];
const chapterMoods=en?['Willow','Coral','Twilight','Misty','Silver','Velvet','Amber','Dreamy','Aurora','Stardust']:['버들빛','산호빛','노을빛','안개빛','은빛','보랏빛','호박빛','꿈결','오로라','별가루'];
const chapterPlaces=en?['garden','workshop','library','attic','courtyard','observatory','terrace','treasure room']:['정원','공방','도서관','다락방','안뜰','관측소','테라스','보물방'];
for(let i=0;chapters.length<C.LEVEL_COUNT/6;i++)chapters.push(chapterMoods[Math.floor(i/8)]+' '+chapterPlaces[i%8]);
const MAP_SIZE=60;let mapPage=Math.floor(((dataLevel())-1)/MAP_SIZE);
function dataLevel(){const p=C.progress(read(KEY,null));return p.active?.level||C.unlock(p)}
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function read(key,fallback){try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}}
let data=C.progress(read(KEY,null)),state=null,selected=null,busy=false,hintPair=[],gesture=null,lastPointer=0,epoch=0,saveFailed=false,chainTimer,armedBoost=null,completing=null;
try{localStorage.setItem(KEY,JSON.stringify(data))}catch{}
let reduced=read('haru-puzzle-reduced-motion',null)??!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
function wallet(){const n=read(WALLET,0);return Number.isFinite(n)?Math.max(0,Math.floor(n)):0}
function save(){try{localStorage.setItem(KEY,JSON.stringify(data));saveFailed=false}catch{saveFailed=true}$('saveStatus').textContent=$('mapStatus').textContent=saveFailed?T('이 브라우저에 저장할 수 없어요. 종료하면 이번 진행이 사라질 수 있어요.','Storage unavailable. This session’s progress may be lost when you close.'):'';return !saveFailed}
function storeActive(force=false){const latest=C.progress(read(KEY,data));if(!force&&latest.active&&(latest.active.seed!==state.seed||latest.active.level!==state.level||latest.active.turn>state.turn))return false;data.boostBag=latest.boostBag;data.active=state;return save()}
function seed(){return crypto.getRandomValues(new Uint32Array(1))[0]}
let musicOn=read('haru-puzzle-music',false)===true;
const sound=window.PuzzleAudio?.create()||{settings(){},unlock(){},play(){},setActive(){},setVisible(){}};
sound.settings({music:musicOn,sfx:data.sound});
function tone(chain=0,win=false){sound.play(win?'win':'clear',chain)}

function renderMap(){$('mapStars').textContent=T('친구 도전 · 일반 기록과 분리','Friend challenge · Separate practice records');$('continue').textContent=data.active?T('이어서 도전','Resume challenge'):T('같은 판으로 도전하기','Play the shared board');$('continue').disabled=window.FriendPuzzle.closed;}

function map(){if(busy)return;mapPage=Math.floor(((data.active?.level||C.unlock(data))-1)/MAP_SIZE);if(state&&!C.complete(state)&&state.left>0)storeActive();state=null;sound.setActive(false);epoch++;selected=null;$('arena').hidden=true;$('map').hidden=false;renderMap();window.scrollTo({top:0,behavior:'instant'})}
function goalMarkup(g){const n=g.type==='collect'?state.collected[g.c]:g.type==='dust'?state.dusted:g.type==='locks'?state.unlocked:state.score;const label=g.type==='collect'?names[g.c]:g.type==='dust'?T(state.rules>=4?'상자':'얼음',state.rules>=4?'Boxes':'Ice'):g.type==='locks'?T('자물쇠','Locks'):T('점수','Score');const icon=g.type==='collect'?'<img src="/puzzle-pals/'+assets[g.c]+'.svg" alt="">':g.type==='dust'?'<img src="/puzzle-items/'+(state.rules>=4?'box':'ice')+'.svg" alt="">':'<span class="goal-symbol" aria-hidden="true">'+(g.type==='locks'?'▣':'★')+'</span>';return'<div class="goal '+(n>=g.target?'met':'')+'">'+icon+'<div><small>'+label+'</small><strong>'+(n>=g.target?'✓ ': '')+Math.min(n,g.target).toLocaleString()+' / '+g.target.toLocaleString()+'</strong></div></div>'}
function hud(){renderBoosters();$('music').textContent=musicOn?T('배경음 켜짐','Music on'):T('배경음 꺼짐','Music off');$('music').setAttribute('aria-pressed',String(musicOn));$('animation').textContent=reduced?T('움직임 줄임 · 켜기','Reduced motion · Enable'):T('애니메이션 켜짐','Animation on');$('animation').setAttribute('aria-pressed',String(!reduced));$('animation').disabled=busy;const spec=C.spec(state);$('goals').innerHTML=spec.goals.map(goalMarkup).join('');$('moveCount').textContent=state.left;$('moves').classList.toggle('low',state.left<=5);$('score').textContent=state.score.toLocaleString();$('sound').textContent=data.sound?T('효과음 켜짐','Effects on'):T('효과음 꺼짐','Effects off');$('sound').setAttribute('aria-pressed',String(data.sound));for(const id of ['hint','restart','backMap'])$(id).disabled=busy}
function board(tiles=state.board,dust=state.dust,locks=state.locks){
 const host=$('board');
 // The 64 cell nodes live for the entire session. Never replace the board between frames.
 if(host.children.length!==64)host.innerHTML=Array.from({length:64},(_,i)=>'<button class="tile" data-cell="'+i+'" type="button"><span class="tile-art"><img alt="" draggable="false"></span><span class="lock-icon" aria-hidden="true"><img src="/puzzle-items/lock.svg" alt=""></span><span class="dust-mark" aria-hidden="true"></span></button>').join('');
 for(let i=0;i<64;i++){
  const cell=host.children[i],tile=tiles[i],boxed=state.rules>=4&&!!dust[i],art=cell.querySelector?.('.tile-art'),img=art?.querySelector?.('img');
  cell.className='tile'+(tile.c===-2?' void':'')+(dust[i]?' dust':'')+(boxed?' boxed':'')+(locks[i]?' locked':'')+(selected===i?' selected':'')+(hintPair.includes(i)?' hint':'')+(!boxed&&tile.s?' item item-'+tile.s:'');
  const hole=tile.c===-2;cell.disabled=hole;cell.tabIndex=hole?-1:0;cell.setAttribute('aria-hidden',String(hole));if(hole){if(img)img.removeAttribute('src');cell.setAttribute('aria-label',T('빈 공간','Empty space'));continue;}
  if(boxed){if(img)img.removeAttribute('src');if(art)art.setAttribute('data-palette','hidden');cell.setAttribute('aria-label',T('닫힌 상자','Closed box')+' · '+T('행 ','row ')+(Math.floor(i/8)+1)+' '+T('열 ','column ')+(i%8+1));cell.setAttribute('aria-pressed','false');cell.setAttribute('aria-disabled',String(busy));continue;}
  const src=tile.s?'/puzzle-items/'+tile.s+'.svg':'/puzzle-pals/'+assets[tile.c]+'.svg';
  if(img&&img.getAttribute('src')!==src)img.setAttribute('src',src);
  if(art)art.setAttribute('data-palette',tile.s?'item':String(tile.c));
  cell.setAttribute('aria-label',(tile.s?specialNames[tile.s]:names[tile.c])+' · '+T('행 ','row ')+(Math.floor(i/8)+1)+' '+T('열 ','column ')+(i%8+1)+(locks[i]?T(' · 잠김',' · locked'):'')+(dust[i]?T(' · 얼음에 갇힘',' · encased in ice'):''));
  cell.setAttribute('aria-pressed',String(selected===i));cell.setAttribute('aria-disabled',String(busy||!!locks[i]));
 }
 host.setAttribute('aria-busy',String(busy));
}
function moveArtwork(moves){
 // Reparent existing sprites atomically, before the next paint. No image reloads or blank frame.
 const cells=Array.from($('board').children),arts=cells.map(c=>c.querySelector?.('.tile-art'));
 if(!arts.every(Boolean))return;
 const reused=new Set(moves.filter(m=>!m.new).map(m=>m.from));
 const mask=state.rules>=3?C.layout(state.level).mask:Array(64).fill(true);const pool=arts.filter((_,i)=>mask[i]&&!reused.has(i));
 for(const m of moves)cells[m.to].append(m.new?pool.pop():arts[m.from]);
}

async function start(n,resume=false){if(completing)await completing;if(busy||n!==window.FriendPuzzle.level||window.FriendPuzzle.closed)return;const continuing=resume&&data.active&&data.active.level===n;let online=null,nextSeed=seed();if(!continuing&&window.PuzzleRank){const name=window.PuzzleRank.name();if(!name)return;sound.setActive(true);sound.unlock();busy=true;$('mapStatus').textContent=T('새 판을 준비하고 있어요…','Preparing a new level…');try{online=await window.PuzzleRank.begin(n,name);nextSeed=online.seed}catch(e){if(e.heartCancelled){busy=false;sound.setActive(false);$('mapStatus').textContent='';return}busy=false;$('mapStatus').textContent=T('도전을 시작하지 못했어요. 인터넷 연결이나 마감 여부를 확인해 주세요.','Could not start. Check your connection or the challenge deadline.');return}busy=false;$('mapStatus').textContent=''}state=continuing?JSON.parse(JSON.stringify(data.active)):C.newGame(n,nextSeed);if(online)state.online={id:online.id,token:online.token,moves:[]};sound.setActive(true);sound.unlock();selected=null;hintPair=[];armedBoost=null;epoch++;$('resultDialog').close();$('map').hidden=true;$('arena').hidden=false;$('levelTitle').textContent=T('스테이지 ','Level ')+n;$('levelTitle').parentElement?.setAttribute('data-shape',state.rules>=3?C.layout(n)[en?'en':'ko']:T('기본 사각형','Classic square'));$('chain').textContent='';const spec=C.spec(state);$('lesson').hidden=n>6;$('lesson').textContent=n===1?T('빨강 시계 친구 12개를 모아 보세요. 옆 칸으로 밀거나 두 친구를 차례로 눌러요.','Collect 12 red clocks. Swipe or tap two neighboring pals.'):n===3?T('상자 바로 위·아래·왼쪽·오른쪽 블록을 깨면 안의 친구가 나타나요. 닫힌 상자는 교환할 수 없어요.','Clear a block directly above, below, left or right of a box to reveal its pal. Closed boxes cannot be swapped.'):n===4?T('잠긴 친구와 같은 종류를 맞추면 자물쇠만 풀려요. 친구는 남아요. 비행기·로켓·폭탄·별빛 도구함이 직접 맞혀도 풀려요. 주변 블록만 깨는 것으로는 풀리지 않아요.','Match the locked pal with its own type to remove only the lock. The pal stays. Planes, rockets, bombs and star toolboxes also unlock direct hits. Clearing only a neighboring tile does not.'):T('특수 블록끼리 바꿔 보세요. 더 넓게 터지는 조합을 찾을 수 있어요!','Swap special tiles together to discover bigger combinations!');$('message').textContent='';if(state.rules!==7){$('lesson').hidden=false;$('lesson').textContent=T('이어서 푸는 이전 판은 기존 효과를 유지해요. 새 판부터 변경된 효과가 적용됩니다.','This resumed ranked board keeps its original effects. New games use the updated rules.')}window.DailyAnalytics?.gameStart('friends');hud();board();storeActive(true);window.scrollTo({top:0,behavior:'instant'});if(C.complete(state)||state.left===0)finish()}
function selection(){for(let i=0;i<64;i++){const tile=$('board').children[i];tile.classList.toggle('selected',selected===i);tile.classList.toggle('hint',hintPair.includes(i));tile.setAttribute('aria-pressed',String(selected===i))}}
const activeMotions=new Set();
function releaseMotion(){for(const a of activeMotions)a.cancel?.();activeMotions.clear()}
function motion(el,frames,options={}){
 if(!el?.animate)return Promise.resolve();
 try{if(reduced)frames=frames.map(f=>{const {transform,...rest}=f;return {...rest,opacity:rest.opacity??1}});const anim=el.animate(frames,{duration:reduced?100:260,easing:'cubic-bezier(.22,.65,.35,1)',fill:'both',...options});activeMotions.add(anim);return anim.finished.catch(()=>{})}catch{return Promise.resolve()}
}

function artAt(i){const tile=$('board').children[i];return tile?.querySelector?.('.tile-art')||tile}
function pitch(){const x=$('board').children[0]?.getBoundingClientRect?.(),y=$('board').children[1]?.getBoundingClientRect?.();return x&&y?y.left-x.left:42}
async function swapMotion(a,b,back=false){const size=pitch(),dx=(b%8-a%8)*size,dy=(Math.floor(b/8)-Math.floor(a/8))*size;await Promise.all([a,b].map((i,n)=>{const x=n?-dx:dx,y=n?-dy:dy;return motion(artAt(i),back?[{transform:'translate(0,0)'},{transform:'translate('+x+'px,'+y+'px)',offset:.45},{transform:'translate(0,0)'}]:[{transform:'translate(0,0)'},{transform:'translate('+x+'px,'+y+'px)'}],{duration:reduced?100:back?380:260})}))}
function center(i){const r=$('board').children[i]?.getBoundingClientRect?.(),base=$('effects')?.getBoundingClientRect?.();return r&&base?{x:r.left-base.left+r.width/2,y:r.top-base.top+r.height/2}:{x:(i%8+.5)*pitch(),y:(Math.floor(i/8)+.5)*pitch()}}
function fxNode(name,x,y){if(!document.createElement||$('effects').children.length>=180)return null;const el=document.createElement('div');el.className=name;el.style.cssText='left:'+x+'px;top:'+y+'px';$('effects').append(el);return el}
async function sparkleAt(i,color='#fff0b0',count=5){
 const p=center(i),nodes=[],jobs=[];
 if(reduced)count=0;
 const ring=fxNode('fx-pop-ring',p.x,p.y);if(ring){nodes.push(ring);jobs.push(motion(ring,[{opacity:.85,transform:'translate(-50%,-50%) scale(.25)'},{opacity:0,transform:'translate(-50%,-50%) scale(1.5)'}],{duration:reduced?130:280}))}
 for(let k=0;k<count;k++){const angle=(k/count)*Math.PI*2+(i%5)*.4,dist=pitch()*(.28+(k%3)*.1),dx=Math.cos(angle)*dist,dy=Math.sin(angle)*dist;
  const el=fxNode('fx-chip'+(k%2?' star':''),p.x,p.y);if(!el)continue;el.style.background=color;nodes.push(el);jobs.push(motion(el,[{opacity:1,transform:'translate(-50%,-50%) scale(.45)'},{opacity:1,transform:'translate('+dx*.65+'px,'+(dy*.65-5)+'px) scale(1)',offset:.45},{opacity:0,transform:'translate('+dx+'px,'+(dy+12)+'px) rotate(90deg) scale(.3)'}],{duration:320,easing:'cubic-bezier(.12,.55,.3,1)'}));
 }
 await Promise.all(jobs);nodes.forEach(el=>el.remove());
}
async function bubblePop(i,color,count){
 const p=center(i),nodes=[],jobs=[],ring=fxNode('fx-bubble-pop',p.x,p.y),size=pitch()*.78;
 if(ring){ring.style.cssText+=';--pop-color:'+color+';width:'+size+'px;height:'+size+'px';nodes.push(ring);jobs.push(motion(ring,reduced?[{opacity:.65},{opacity:0}]:[{opacity:0,transform:'translate(-50%,-50%) scale(.55)'},{opacity:.95,transform:'translate(-50%,-50%) scale(.95)',offset:.28},{opacity:1,transform:'translate(-50%,-50%) scale(1.18)',offset:.5},{opacity:0,transform:'translate(-50%,-50%) scale(1.8)'}],{duration:reduced?110:330,easing:'cubic-bezier(.16,.7,.25,1)'}));}
 if(!reduced)for(let k=0;k<count;k++){const angle=(k+.3)*Math.PI*2/count+i*.8,dist=pitch()*(.38+(k%2)*.12),dx=Math.cos(angle)*dist,dy=Math.sin(angle)*dist,el=fxNode('fx-bubble-drop',p.x,p.y);if(!el)continue;nodes.push(el);el.style.background=color;jobs.push(motion(el,[{opacity:0,transform:'translate(-50%,-50%) scale(.1)'},{opacity:1,transform:'translate('+dx*.3+'px,'+dy*.3+'px) scale(1)',offset:.4},{opacity:0,transform:'translate('+dx+'px,'+(dy+10)+'px) scale(.2)'}],{duration:360,delay:(i%3)*8,easing:'cubic-bezier(.15,.65,.25,1)'}));}
 await Promise.all(jobs);nodes.forEach(n=>n.remove());
}
async function clearFX(frame){const ids=frame.clear,count=ids.length>24?1:ids.length>10?2:4;await Promise.all(ids.map(i=>bubblePop(i,colors[frame.before[i].c]||'#c7a4fa',count)));}

async function flyFX(e,target){
 const from=center(e.from),to=center(target),dx=to.x-from.x,dy=to.y-from.y;
 const el=fxNode('fx-plane',from.x,from.y);if(!el)return;
 el.innerHTML='<img src="/puzzle-items/fly.svg" alt="">';
 const marker=fxNode('fx-target',to.x,to.y),nodes=[el],jobs=[];if(marker){nodes.push(marker);jobs.push(motion(marker,[{opacity:0,transform:'translate(-50%,-50%) scale(1.25)'},{opacity:.8,offset:.35},{opacity:0,transform:'translate(-50%,-50%) scale(.7)'}],{duration:reduced?130:600}))}
 sound.play('fly');
 // The original plane leaves its socket; one visible plane follows an arc to the goal.
 jobs.push(motion(artAt(e.from),[{opacity:0},{opacity:0}],{duration:reduced?130:600}));
 const duration=reduced?130:Math.min(760,460+Math.hypot(dx,dy)*.5),frames=[];
 for(let step=0;step<=12;step++){const t=step/12,arc=Math.sin(Math.PI*t)*Math.min(65,25+Math.abs(dx)*.15);frames.push({offset:t,transform:'translate('+ (dx*t-22)+'px,'+(dy*t-arc-22)+'px) rotate('+(-12+24*t)+'deg) scale('+(1+Math.sin(Math.PI*t)*.2)+')',opacity:t===1?.8:1})}
 jobs.push(motion(el,frames,{duration,easing:'cubic-bezier(.35,.05,.45,1)'}));
 if(!reduced)for(let j=1;j<=3;j++){const tail=fxNode('fx-flight-trail',from.x,from.y);if(!tail)continue;nodes.push(tail);jobs.push(motion(tail,frames.map(f=>({...f,opacity:f.offset>.85?0:.24,transform:f.transform+' scale(.35)'})),{duration,delay:j*25}))}
 await Promise.all(jobs);nodes.forEach(n=>n?.remove());sound.play('impact');await sparkleAt(target,'#fff2aa',8);
}
async function effectFX(events,frame){if(!document.createElement)return;const jobs=[],nodes=[];
 for(const e of events.slice(0,16)){const from=center(e.from);sound.play(e.type);
  if(e.type==='fly'){for(const target of e.targets)jobs.push(flyFX(e,target));continue}
  if(e.type==='prism'){for(const target of e.targets.slice(0,16)){const to=center(target),dx=to.x-from.x,dy=to.y-from.y,el=fxNode('fx-ray',from.x,from.y);if(!el)continue;nodes.push(el);el.style.cssText+=';width:'+Math.hypot(dx,dy)+'px;transform:rotate('+Math.atan2(dy,dx)+'rad)';jobs.push(motion(el,[{opacity:0},{opacity:1,offset:.3},{opacity:0}],{duration:reduced?130:340}));jobs.push(sparkleAt(target,'#fff0b0',2))}}
  else if(e.type==='bomb'){const el=fxNode('fx-burst',from.x,from.y),size=pitch()*(e.radius!==undefined?e.radius*2+1:frame.combo==='bomb+bomb'?5:3);if(!el)continue;nodes.push(el);el.style.cssText+=';margin-left:'+(-size/2)+'px;margin-top:'+(-size/2)+'px;width:'+size+'px;height:'+size+'px';jobs.push(motion(el,[{transform:'scale(.15)',opacity:.9},{transform:'scale(.65)',opacity:1,offset:.35},{transform:'scale(1.05)',opacity:0}],{duration:reduced?130:380}));jobs.push(sparkleAt(e.from,'#ffdf9d',10))}
  else if(e.type==='row'||e.type==='col'){const wide=e.wide??(frame.combo?.includes('bomb')?1:0);for(let n=-wide;n<=wide;n++){const line=e.type==='row'?Math.floor(e.from/8)+n:e.from%8+n;if(line<0||line>=8)continue;const el=fxNode('fx-beam '+e.type,0,0);if(!el)continue;nodes.push(el);el.style.cssText=e.type==='row'?'left:0;right:0;top:'+(from.y+n*pitch()-3)+'px':'top:0;bottom:0;left:'+(from.x+n*pitch()-3)+'px';jobs.push(motion(el,[{opacity:0,transform:e.type==='row'?'scaleX(.05)':'scaleY(.05)'},{opacity:1,offset:.35},{opacity:0,transform:'scale(1)'}],{duration:reduced?130:350}));}for(const target of e.targets.filter((_,i)=>i%2===0).slice(0,8))jobs.push(sparkleAt(target,'#fff4c4',2))}
 }
 await Promise.all(jobs);nodes.forEach(el=>el?.remove());
}
async function obstacleFX(frame){
 if(!document.createElement)return;const jobs=[],nodes=[];
 const cleaned=frame.beforeDust?.filter((yes,i)=>yes&&!frame.dust[i]).length||0;
 if(cleaned)sound.play(state.rules>=4?'box':'ice');
 for(let i=0;i<64;i++){
  const unlocked=frame.beforeLocks?.[i]&&!frame.locks[i],ice=frame.beforeDust?.[i]&&!frame.dust[i];if(!unlocked&&!ice)continue;
  const p=center(i);
  if(unlocked){const el=fxNode('fx-obstacle unlock',p.x-16,p.y-16);if(el){nodes.push(el);el.textContent='✧';jobs.push(motion(el,[{opacity:1,transform:'scale(.8)'},{opacity:0,transform:reduced?'scale(1)':'translateY(-18px) scale(1.6)'}],{duration:reduced?100:280}));}}
  if(ice){const count=reduced?0:cleaned>12?2:4;for(let k=0;k<count;k++){const el=fxNode(state.rules>=4?'fx-box-splinter':'fx-ice-shard',p.x,p.y);if(!el)continue;nodes.push(el);const dx=(k%2?1:-1)*pitch()*(.25+k*.07),dy=(k<2?-1:1)*pitch()*.35;jobs.push(motion(el,[{opacity:1,transform:'translate(-50%,-50%) rotate('+k*70+'deg) scale(.5)'},{opacity:.95,transform:'translate('+dx*.5+'px,'+dy*.5+'px) rotate('+(k*70+50)+'deg) scale(1)',offset:.4},{opacity:0,transform:'translate('+dx+'px,'+(dy+14)+'px) rotate('+(k*70+120)+'deg) scale(.3)'}],{duration:340}));}}
 }
 await Promise.all(jobs);nodes.forEach(el=>el.remove());
}

function renderBoosters(){
 const bag=C.bag(data.boostBag);if(armedBoost&&!bag[armedBoost])armedBoost=null;$('board').classList.toggle('boost-armed',!!armedBoost);for(const type of C.BOOSTERS){const b=$('boost-'+type);b.disabled=busy||bag[type]===0||!state||state.left===0||C.complete(state);b.setAttribute('aria-pressed',String(armedBoost===type));b.setAttribute('aria-label',boostNames[type]+' · '+bag[type]+T('개',' owned'));$('boost-count-'+type).textContent=bag[type];}
 $('boostStatus').textContent=armedBoost?boostNames[armedBoost]+T(' · 사용할 칸을 누르세요. 다시 누르면 취소해요.',' · Select a cell. Tap the item again to cancel.'):state?.boosted?T('보유 아이템 사용 판 · 이동 소모 없음 · 기록은 기기에 저장','Assisted run · No moves spent · Records stay on this device'):T('아이템 → 퍼즐 칸 순서로 누르세요 · 게임 중 무작위 획득','Tap an item, then a cell · Earn random drops while playing');
}
function commitOutcome(outcome,consume,drop){
 const prior=data,before=state,latest=C.progress(read(KEY,data));
 if(latest.active&&latest.active.seed===state.seed&&latest.active.level===state.level&&latest.active.turn!==state.turn){$('message').textContent=T('다른 창에서 진행했어요. 지도로 돌아가 이어서 풀어 주세요.','Progress changed in another tab. Return to the map and resume.');return false;}
 const bag=C.bag(latest.boostBag);if(consume&&bag[consume]<=0)return false;if(consume)bag[consume]--;if(drop)bag[drop.type]=Math.min(9999,bag[drop.type]+1);
 data={...latest,sound:data.sound,boostBag:bag};state=outcome.state;if(consume){state.boosted=true;state.online=before.online?{...before.online,moves:[...before.online.moves,['boost',consume,outcome.pair[0]]]}:null}else if(state.online)state.online.moves.push(outcome.pair);
 data.active=state;if(!save()){state=before;data=prior;return false;}return true;
}
async function lootFX(drop){const p=center(drop.cell),el=fxNode('fx-loot',p.x,p.y);if(!el)return;el.innerHTML='<img src="/puzzle-boosters/'+drop.type+'.svg" alt=""><strong>+1</strong>';sound.play('created');await motion(el,[{opacity:0,transform:'translate(-50%,-20%) scale(.5)'},{opacity:1,transform:'translate(-50%,-80%) scale(1.15)',offset:.3},{opacity:0,transform:'translate(-50%,-140%) scale(.8)'}],{duration:reduced?200:650});el.remove();}
async function swap(a,b,tool=null){if(busy||!state)return;const outcome=tool?C.boost(state,tool,a):C.turn(state,a,b);outcome.pair=[a,b];const drop=null;selected=null;hintPair=[];selection();$('message').textContent='';clearTimeout(chainTimer);$('chain').textContent='';
 if(!outcome.valid){if(C.adjacent(a,b)&&C.active(state.board[a])&&C.active(state.board[b])&&!(state.rules>=4&&(state.dust[a]||state.dust[b]))&&!state.locks[a]&&!state.locks[b]){busy=true;hud();sound.play('invalid');await swapMotion(a,b,true);releaseMotion();busy=false;hud()}return}
 if(!commitOutcome(outcome,tool,drop)){armedBoost=null;hud();return}armedBoost=null;sound.unlock();sound.play(tool?'created':'swap');busy=true;const id=++epoch;hud();$('lesson').hidden=true;if(!tool&&a!==b){await swapMotion(a,b);moveArtwork([{from:a,to:b,new:false},{from:b,to:a,new:false}]);}if(outcome.shuffled){const cells=Array.from($('board').children);await Promise.all(cells.map((c,i)=>motion(c.querySelector('.tile-art'),[{transform:'scale(1)',opacity:1},{transform:'scale(.4) rotate(20deg)',opacity:.1,offset:.5}],{duration:reduced?100:280,delay:reduced?0:i%8*8})));board();releaseMotion();await Promise.all(cells.map(c=>motion(c.querySelector('.tile-art'),[{transform:'scale(.4) rotate(-20deg)',opacity:.1},{transform:'scale(1)',opacity:1}],{duration:reduced?100:280})));}else board(outcome.swapped);releaseMotion();if(id!==epoch)return;
 for(let k=0;k<outcome.frames.length;k++){
  const f=outcome.frames[k],prepared=f.before.map(t=>({...t}));for(const created of f.created||[])prepared[created.i]=created.tile;
  board(prepared,f.beforeDust||f.dust,f.beforeLocks||f.locks);releaseMotion();
  await effectFX((f.effects||[]).filter(e=>e.type==='prism'||e.type==='fly'),f);if(id!==epoch)return;
  await effectFX((f.effects||[]).filter(e=>e.type!=='prism'&&e.type!=='fly'),f);if(id!==epoch)return;
  if(k>0)$('chain').textContent=T('연쇄 ','CASCADE ')+(k+1);tone(k);
  if(f.created?.length)sound.play('created');await Promise.all([k===0&&drop?lootFX(drop):Promise.resolve(),clearFX(f),obstacleFX(f),...f.clear.filter(i=>!f.effects?.some(e=>e.type==='fly'&&e.from===i)).map(i=>motion(artAt(i),[{opacity:1,transform:'scale(1)'},{opacity:1,transform:'scale(.92,1.08)',offset:.18},{opacity:1,transform:'scale(1.22)',offset:.43},{opacity:0,transform:'scale(1.35)',offset:.64},{opacity:0,transform:'scale(.2)'}],{duration:reduced?120:280})),...(f.created||[]).map(({i})=>motion(artAt(i),[{transform:'scale(.65)'},{transform:'scale(1.18)',offset:.6},{transform:'scale(1)'}],{duration:reduced?120:320}))]);
  if(id!==epoch)return;if(state.rules>=4&&(f.opened?.length||f.released?.length)){board(prepared,f.dust,f.locks);await Promise.all([...(f.opened||[]),...(f.released||[])].map(i=>motion(artAt(i),[{opacity:0,transform:'scale(.65)'},{opacity:1,transform:'scale(1.12)',offset:.65},{opacity:1,transform:'scale(1)'}],{duration:reduced?90:180})));}
  if(id!==epoch)return;moveArtwork(f.falls||[]);board(f.after,f.dust,f.locks);releaseMotion();const step=pitch();await Promise.all((f.falls||[]).filter(v=>v.from!==v.to).map(v=>{const dy=(Math.floor(v.from/8)-Math.floor(v.to/8))*step;return motion(artAt(v.to),[{transform:'translateY('+dy+'px) scale(1)',opacity:1,easing:'cubic-bezier(.42,0,.75,.45)'},{transform:'translateY(0) scale(1.06,.94)',opacity:1,offset:.78,easing:'ease-out'},{transform:'translateY(-2px) scale(.98,1.02)',opacity:1,offset:.9},{transform:'translateY(0) scale(1)',opacity:1}],{duration:reduced?120:Math.min(520,230+Math.sqrt(Math.abs(dy)/step)*95),delay:reduced?0:(v.to%8)*5,easing:'linear'})}));sound.play('land');if(id!==epoch)return
 }
 releaseMotion();busy=false;board();hud();if(outcome.reshuffled)$('message').textContent=T('가능한 교환이 없어 무료로 판을 섞었어요.','No available moves. Board reshuffled for free.');chainTimer=setTimeout(()=>{$('chain').textContent=''},900);if(drop)$('message').textContent=boostNames[drop.type]+T(' +1 획득 · 보유 개수에 저장했어요.',' +1 earned · Saved to your inventory.');if(tool)$('message').textContent=boostNames[tool]+T(' 사용 완료 · 1개 차감',' used · 1 item spent');if(outcome.won||outcome.lost)finish()
}
function choose(i){if(!state||busy||C.complete(state)||state.left===0)return;if(armedBoost){if(state.rules>=5&&armedBoost==='tap'&&state.locks[i]){$('message').textContent=T('자물쇠는 같은 종류의 블록을 맞춰야 풀려요. 아이템은 사용하지 않았어요.','Match the locked tile with its type to unlock it. Your item was not spent.');return;}swap(i,i,armedBoost);return}if(state.locks[i]||state.board[i].c===-2||state.rules>=4&&state.dust[i]){if(state.rules>=4&&state.dust[i])$('message').textContent=T('상자 바로 옆 블록을 깨거나 아이템으로 상자를 열어 주세요.','Clear a neighboring block or hit the box with an item.');return;}hintPair=[];if(selected===null&&state.board[i].s){swap(i,i);return}else if(selected===null)selected=i;else if(selected===i)selected=null;else if(C.adjacent(selected,i)){const from=selected;swap(from,i);return}else selected=i;selection()}
function finish(){window.DailyAnalytics?.gameFinish('friends');$('resultRankStatus').textContent='';const won=C.complete(state),rating=C.stars(state),n=state.level;let delta=0,credited=false;
 if(won){const prior=data.stages[n];data.stages[n]={stars:Math.max(prior?.stars||0,rating),score:Math.max(prior?.score||0,state.score)};data.active=null;data.boostBag={};save();tone(3,true)}else{data.active=null;save()}
 $('resultMascot').src='/puzzle-pals/'+(won?'compound':'timer')+'.svg';$('resultKicker').textContent='LEVEL '+n;$('resultTitle').textContent=won?T('도구함이 반짝반짝!','A sparkling toolbox!'):T('조금만 더! 다시 해볼까요?','So close! Try again?');$('resultStars').textContent=won?'★'.repeat(rating)+'☆'.repeat(3-rating):'☆ ☆ ☆';$('resultScore').textContent=state.score.toLocaleString()+T('점',' pts');$('resultNote').textContent=T('친구 도전 전용 기록 · 하트·GP·일반 스테이지 보상은 변하지 않아요.','Friend challenge only · Hearts, GP and normal stage rewards are unchanged.');$('nextLevel').hidden=true;$('nextLevel').textContent=n===C.LEVEL_COUNT?T(C.LEVEL_COUNT+'개 스테이지 완료 · 지도 보기','All '+C.LEVEL_COUNT+' complete · Level map'):T('다음 스테이지 →','Next level →');$('resultDialog').showModal();if(won){const completedState=state,nextLabel=$('nextLevel').textContent;$('nextLevel').disabled=$('retry').disabled=true;$('nextLevel').textContent=T('클리어 확인 중…','Verifying clear…');completing=Promise.resolve().then(()=>window.PuzzleRank?.submit(completedState)).catch(()=>{$('resultRankStatus').textContent=T('완료 확인 대기 중이에요. 연결 후 다시 시도해 주세요.','Clear verification pending. Reconnect and retry.');}).finally(()=>{completing=null;$('nextLevel').textContent=nextLabel;$('nextLevel').disabled=$('retry').disabled=false;});}}
for(const type of C.BOOSTERS)$('boost-'+type).onclick=()=>{if(busy||!state||C.bag(data.boostBag)[type]===0)return;armedBoost=armedBoost===type?null:type;selected=null;hintPair=[];selection();renderBoosters();};
$('board').addEventListener('pointerdown',e=>{const b=e.target.closest('[data-cell]');if(!b||b.disabled||busy||e.isPrimary===false||e.button>0)return;gesture={i:+b.dataset.cell,x:e.clientX,y:e.clientY,id:e.pointerId};b.setPointerCapture?.(e.pointerId);e.preventDefault()});
$('board').addEventListener('pointerup',e=>{if(!gesture||e.pointerId!==gesture.id)return;const g=gesture;gesture=null;lastPointer=Date.now();const dx=e.clientX-g.x,dy=e.clientY-g.y;if(armedBoost){choose(g.i);return}if(Math.max(Math.abs(dx),Math.abs(dy))>14){const b=g.i+(Math.abs(dx)>Math.abs(dy)?dx>0?1:-1:dy>0?8:-8);if(C.adjacent(g.i,b))swap(g.i,b)}else choose(g.i)});
$('board').addEventListener('pointercancel',()=>gesture=null);$('board').addEventListener('click',e=>{if(e.detail!==0&&Date.now()-lastPointer<600)return;const b=e.target.closest('[data-cell]');if(b)choose(+b.dataset.cell)});
$('board').addEventListener('keydown',e=>{const b=e.target.closest('[data-cell]');if(!b||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();const from=+b.dataset.cell,to=from+({ArrowLeft:-1,ArrowRight:1,ArrowUp:-8,ArrowDown:8}[e.key]);if(C.adjacent(from,to)&&state.board[to].c!==-2)$('board').children[to].focus()});
$('mapRange').innerHTML=Array.from({length:Math.ceil(C.LEVEL_COUNT/MAP_SIZE)},(_,i)=>'<option value="'+i+'">'+(i*MAP_SIZE+1)+'–'+Math.min(C.LEVEL_COUNT,(i+1)*MAP_SIZE)+'</option>').join('');
$('mapRange').onchange=e=>{mapPage=Math.max(0,Math.min(Math.ceil(C.LEVEL_COUNT/MAP_SIZE)-1,Number(e.target.value)||0));renderMap()};$('mapPrev').onclick=()=>{if(mapPage>0){mapPage--;renderMap()}};$('mapNext').onclick=()=>{if(mapPage<Math.ceil(C.LEVEL_COUNT/MAP_SIZE)-1){mapPage++;renderMap()}};$('mapCurrent').onclick=()=>{mapPage=Math.floor(((data.active?.level||C.unlock(data))-1)/MAP_SIZE);renderMap()};
$('continue').onclick=()=>data.active?start(data.active.level,true):start(window.FriendPuzzle.level);$('levelMap').onclick=e=>{const b=e.target.closest('[data-level]');if(b&&!b.disabled)start(+b.dataset.level,data.active?.level===+b.dataset.level)};$('backMap').onclick=map;
$('hint').onclick=()=>{if(busy||!state)return;armedBoost=null;renderBoosters();const pair=C.candidates(state.board,state.locks,state.rules>=4?state.dust:null)[0];if(pair){selected=null;hintPair=pair;selection();$('message').textContent=T('반짝이는 두 칸을 서로 바꿔 보세요.','Swap the two highlighted cells.')}};
$('restart').onclick=()=>{if(!busy)$('restartDialog').showModal()};$('confirmRestart').onclick=()=>{$('restartDialog').close();start(state.level)};$('cancelRestart').onclick=()=>$('restartDialog').close();
$('retry').onclick=()=>{const n=state.level;$('resultDialog').close();start(n)};$('nextLevel').onclick=()=>{const n=state.level;$('resultDialog').close();if(n===C.LEVEL_COUNT)map();else start(n+1)};$('resultMap').onclick=()=>{$('resultDialog').close();map()};$('resultDialog').addEventListener('cancel',e=>{e.preventDefault();$('resultDialog').close();map()});
$('animation').onclick=()=>{if(busy)return;reduced=!reduced;try{localStorage.setItem('haru-puzzle-reduced-motion',JSON.stringify(reduced))}catch{}hud()};
$('sound').onclick=()=>{data.sound=!data.sound;sound.settings({sfx:data.sound});sound.unlock();save();hud();tone()};
$('music').onclick=()=>{musicOn=!musicOn;try{localStorage.setItem('haru-puzzle-music',JSON.stringify(musicOn))}catch{}sound.settings({music:musicOn});sound.unlock();hud()};$('share').onclick=window.FriendPuzzle.share;
window.addEventListener('storage',e=>{if(e.key===WALLET){if(!$('map').hidden)renderMap()}else if(e.key===KEY&&!busy){data=C.progress(read(KEY,data));if(!$('map').hidden)renderMap();else if(state)renderBoosters()}});
window.addEventListener('pagehide',()=>{sound.setVisible(false);if(state&&!C.complete(state)&&state.left>0)storeActive()});document.addEventListener('visibilitychange',()=>sound.setVisible(!document.hidden));window.addEventListener('pageshow',()=>sound.setVisible(!document.hidden));
if('serviceWorker'in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{});renderMap();
})();
