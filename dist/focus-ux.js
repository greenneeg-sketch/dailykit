/* Personal tool pins; all choices stay on this browser. */
(()=>{
 const en=document.documentElement.lang==='en',button=document.getElementById('pinTool');
 if(!button)return;
 const id=document.body.dataset.tool;
 const update=()=>{const saved=favorites.includes(id);button.textContent=en?(saved?'★ Saved to My tools':'☆ Save to My tools'):(saved?'★ 내 도구에 저장됨':'☆ 내 도구에 저장');button.setAttribute('aria-pressed',String(saved));};
 button.onclick=()=>{favorites=idList('haru-favorites');favorites=favorites.includes(id)?favorites.filter(v=>v!==id):[id,...favorites];set('haru-favorites',favorites);update();toast(en?(favorites.includes(id)?'Saved. Find it on the home page.':'Removed from My tools.'):(favorites.includes(id)?'첫 화면의 내 도구에 저장했어요.':'내 도구에서 해제했어요.'));};
 window.addEventListener("dailykit-progress-synced",update);
 update();
})();
