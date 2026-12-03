/* Daily mission progress and claims are verified by the server, never browser counters. */
(()=>{'use strict';const en=document.documentElement.lang==='en',T=(a,b)=>en?b:a,$=id=>document.getElementById(id),pre=en?'/en':'';let ctx=null,state=null,busy=false,again=false,epoch=0;
const current=()=>ctx?.profile()?ctx.user():null,ids=['puzzle_three','daily_pick','five_clears'];
const labels={puzzle_three:T('퍼즐 3단계 완료','Clear 3 puzzle levels'),five_clears:T('게임 합계 5회 완료','Complete 5 game challenges')};
function node(tag,text,cls){const el=document.createElement(tag);if(text!==undefined)el.textContent=text;if(cls)el.className=cls;return el}
function status(text,bad=false){if($('missionStatus')){$('missionStatus').textContent=text;$('missionStatus').classList.toggle('member-error',bad)}}
function paint(){if(!$('missionGrid'))return;const u=current(),list=state?.missions||ids.map((id,i)=>({id,game:i===0?'puzzle':i===1?'daily_pick':'all',progress:0,target:i===0?3:i===1?1:5,reward:i===1?5:10,claimed:false}));
 $('missionGuest').hidden=!!u;$('missionRefresh').hidden=!u;$('missionRefresh').disabled=busy;
 $('missionDay').textContent=state?state.day+T(' · 한국 시간 자정에 갱신',' · Resets at midnight, Korea time'):T('한국 시간 자정마다 새로 시작해요.','A fresh start at midnight, Korea time.');
 $('missionGrid').replaceChildren(...list.filter(m=>ids.includes(m.id)).map(m=>{const progress=Math.max(0,Math.min(m.target,Number(m.progress)||0)),ready=progress>=m.target,card=node('article',undefined,'mission-card'+(m.claimed?' claimed':''));
 const heading=node('h3',labels[m.id]||(m.game==='sudoku'?T('스도쿠 1단계 완료','Clear 1 Sudoku level'):m.game==='apple-stage'?T('사과게임 1판 완료','Complete 1 Apple stage game'):T('스도쿠·사과게임 미션','Sudoku or Apple mission'))),reward=node('strong','+'+m.reward+' GP','mission-reward'),count=node('p',T('진행 ','Progress ')+progress+' / '+m.target,'member-small'),bar=node('progress');bar.max=m.target;bar.value=progress;bar.setAttribute('aria-label',heading.textContent+' '+progress+'/'+m.target);
 const actions=node('div',undefined,'mission-actions'),play=node('a',T('게임 열기','Play'),'member-text');play.hidden=!u;play.href=pre+'/'+(m.game==='sudoku'?'sudoku':m.game==='apple-stage'?'apple':'puzzle')+'/';actions.append(play);
 if(u){const b=node('button',m.claimed?T('수령 완료','Claimed'):ready?T('보상 받기','Claim reward'):T('진행 중','In progress'),'member-secondary');b.type='button';b.disabled=busy||m.claimed||!ready;b.onclick=()=>claim(m.id);actions.append(b)}
 card.append(heading,reward,count,bar,actions);return card}));}
async function request(id=null){const u=current();if(!u){reset();return}if(busy){if(!id)again=true;return;}busy=true;const stamp=epoch;paint();try{const r=await ctx.client.rpc('dk_missions',id?{p_claim:id}:{});if(r.error)throw r.error;if(current()?.id!==u.id||stamp!==epoch)return;state=r.data;window.DailyPasses?.refresh?.();if(id)ctx.balance(Number(state.balance));status(state.amount?T('미션 완료! +','Mission complete! +')+state.amount+' GP':state.reason==='not_ready'?T('아직 목표를 달성하지 못했어요.','Complete the goal first.'):state.reason==='already'?T('이미 받은 보상이에요.','Already claimed.'):T('진행 상황을 확인했어요.','Progress updated.'));if(state.amount){window.DailyGP?.invalidate?.();window.DailyActivity?.refresh?.();}}
 catch{if(current()?.id===u.id&&stamp===epoch)status(T('미션을 확인하지 못했어요. 새로고침 후 다시 시도해 주세요.','Could not load missions. Refresh and retry.'),true)}finally{busy=false;paint();if((again||stamp!==epoch)&&current()){again=false;refresh();}}}
const refresh=()=>request(),claim=id=>ids.includes(id)?request(id):undefined;
function reset(){epoch++;state=null;status('');paint()}
function attach(value){ctx=value;if($('missionRefresh'))$('missionRefresh').onclick=refresh;paint();if($('missionGrid')){setInterval(()=>{if(!document.hidden)refresh()},60000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()})}}
window.DailyMissions={attach,refresh:()=> $('missionGrid')?refresh():Promise.resolve(),reset};
})();
