/* A movable shortcut; coordinates are stored only on this device. */
(()=>{
 const orb=document.querySelector('.fortune-orb');if(!orb)return;
 const en=document.documentElement.lang==='en',key='haru-fortune-position-v1',margin=8;
 let gesture=null,blockUntil=0;
 const nativeTouch='ontouchstart' in window;
 orb.title=en?'Drag to move. Arrow keys move; Home resets.':'끌어서 이동 · 방향키로 이동 · Home 키로 위치 초기화';
 function place(x,y){
  const r=orb.getBoundingClientRect(),w=document.documentElement.clientWidth,h=window.innerHeight;
  x=Math.max(margin,Math.min(x,Math.max(margin,w-r.width-margin)));
  y=Math.max(margin,Math.min(y,Math.max(margin,h-r.height-margin)));
  orb.style.left=x+'px';orb.style.top=y+'px';orb.style.right='auto';
  return{x,y};
 }
 function save(p){try{localStorage.setItem(key,JSON.stringify(p))}catch{}}
 try{const p=JSON.parse(localStorage.getItem(key));if(p&&Number.isFinite(p.x)&&Number.isFinite(p.y))place(p.x,p.y)}catch{}
 orb.addEventListener('dragstart',e=>e.preventDefault());
 orb.addEventListener('pointerdown',e=>{
  if((nativeTouch&&e.pointerType==='touch')||!e.isPrimary||(e.pointerType==='mouse'&&e.button!==0))return;
  const r=orb.getBoundingClientRect();gesture={id:e.pointerId,x:e.clientX,y:e.clientY,left:r.left,top:r.top,moved:false};
 });
 orb.addEventListener('pointermove',e=>{
  if(!gesture||gesture.touch||gesture.id!==e.pointerId)return;
  const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;
  if(!gesture.moved&&Math.hypot(dx,dy)<6)return;
  if(!gesture.moved){gesture.moved=true;orb.setPointerCapture(e.pointerId);orb.classList.add('is-dragging')}
  e.preventDefault();place(gesture.left+dx,gesture.top+dy);
 });
 function finish(e){
  if(!gesture||gesture.touch||gesture.id!==e.pointerId)return;
  if(gesture.moved){blockUntil=Date.now()+600;const r=orb.getBoundingClientRect();save({x:r.left,y:r.top})}
  gesture=null;orb.classList.remove('is-dragging');
  if(orb.hasPointerCapture(e.pointerId))orb.releasePointerCapture(e.pointerId);
 }
 orb.addEventListener('pointerup',finish);orb.addEventListener('pointercancel',finish);orb.addEventListener('lostpointercapture',finish);
 // Touch Events keep the original touch target even when a finger leaves the link.
 // Non-passive move handling prevents native page panning from cancelling the drag.
 if(nativeTouch){
  orb.addEventListener('touchstart',e=>{
   if(e.touches.length!==1){gesture=null;return}
   const t=e.touches[0],r=orb.getBoundingClientRect();
   gesture={id:t.identifier,x:t.clientX,y:t.clientY,left:r.left,top:r.top,moved:false,touch:true};
  },{passive:true});
  orb.addEventListener('touchmove',e=>{
   if(!gesture||!gesture.touch)return;
   const t=Array.from(e.touches).find(t=>t.identifier===gesture.id);if(!t)return;
   if(e.cancelable)e.preventDefault();
   const dx=t.clientX-gesture.x,dy=t.clientY-gesture.y;
   if(!gesture.moved&&Math.hypot(dx,dy)<6)return;
   gesture.moved=true;orb.classList.add('is-dragging');place(gesture.left+dx,gesture.top+dy);
  },{passive:false});
  const endTouch=e=>{
   if(!gesture||!gesture.touch)return;
   if(!Array.from(e.changedTouches).some(t=>t.identifier===gesture.id))return;
   if(gesture.moved){if(e.cancelable)e.preventDefault();blockUntil=Date.now()+700;const r=orb.getBoundingClientRect();save({x:r.left,y:r.top})}
   gesture=null;orb.classList.remove('is-dragging');
  };
  orb.addEventListener('touchend',endTouch,{passive:false});
  orb.addEventListener('touchcancel',endTouch,{passive:false});
 }
 orb.addEventListener('click',e=>{if(Date.now()<blockUntil){e.preventDefault();e.stopPropagation()}},true);
 orb.addEventListener('keydown',e=>{
  const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
  if(e.key==='Home'){e.preventDefault();orb.style.left='';orb.style.top='';orb.style.right='';try{localStorage.removeItem(key)}catch{}return}
  if(!delta)return;e.preventDefault();const r=orb.getBoundingClientRect(),step=e.shiftKey?30:10;save(place(r.left+delta[0]*step,r.top+delta[1]*step));
 });
 window.addEventListener('resize',()=>{if(!orb.style.left)return;const r=orb.getBoundingClientRect();save(place(r.left,r.top))});
})();
