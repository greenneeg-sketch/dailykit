/* install-controller:start */
(()=>{
 const en=document.documentElement.lang==='en',tr=(ko,english)=>en?english:ko;
 const buttons=$$('.install-trigger'),mode=window.matchMedia('(display-mode: standalone)');
 let installed=mode.matches||navigator.standalone===true,busy=false;
 function paint(){buttons.forEach(b=>{b.disabled=installed||busy;if(b.classList.contains('home-install-button')){b.querySelector('span').textContent=installed?tr('사용 중','Installed'):tr('앱 추가','Install app');b.setAttribute('aria-label',installed?tr('하루도구 앱 사용 중','Daily Kit app is running'):tr('하루도구 앱 추가','Install Daily Kit app'));}})}
 function guide(){const d=$('#installDialog');if(!d)return;
 const ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 const ps=[...d.querySelectorAll('p')];
 if(ios){const texts=[tr('① 브라우저의 공유 버튼(□↑) 또는 메뉴를 누르세요.','1. Open your browser’s Share button or menu.'),tr('② ‘홈 화면에 추가’를 선택한 뒤 ‘추가’를 누르세요.','2. Choose “Add to Home Screen”, then tap “Add”.'),tr('메뉴가 보이지 않으면 Safari에서 이 페이지를 열어 주세요. 아이폰에서는 직접 추가해야 합니다.','If this option is missing, open this page in Safari. iPhone requires this manual step.')];ps.forEach((p,i)=>{if(texts[i])p.textContent=texts[i]})}
 if(!d.open)d.showModal();
 }
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;paint()});
 window.addEventListener('appinstalled',()=>{installed=true;installPrompt=null;paint();const d=$('#installDialog');if(d?.open)d.close()});
 mode.addEventListener?.('change',e=>{installed=e.matches||navigator.standalone===true;paint()});
 buttons.forEach(b=>b.onclick=async()=>{if(installed||busy)return;if(!installPrompt){guide();return}const pending=installPrompt;installPrompt=null;busy=true;paint();try{await pending.prompt();const result=await pending.userChoice;if(result?.outcome==='accepted')installed=true}catch{guide()}finally{busy=false;paint()}});
 $$('.close,.close-dialog').forEach(b=>b.onclick=()=>$('#installDialog')?.close());paint();
})();
/* install-controller:end */
