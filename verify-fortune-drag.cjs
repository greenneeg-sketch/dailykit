const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const handlers={},win={},storage={},style={};let capture=false;
const orb={style,classList:{add(){},remove(){}},addEventListener:(k,f)=>handlers[k]=f,getBoundingClientRect:()=>({left:parseFloat(style.left)||280,top:parseFloat(style.top)||100,width:74,height:74}),setPointerCapture(){capture=true},hasPointerCapture:()=>capture,releasePointerCapture(){capture=false}};
const c={document:{querySelector:()=>orb,documentElement:{lang:'ko',clientWidth:390}},window:{innerHeight:700,addEventListener:(k,f)=>win[k]=f},localStorage:{getItem:k=>storage[k]||null,setItem:(k,v)=>storage[k]=v,removeItem:k=>delete storage[k]},Date,Math,JSON,Number};vm.runInNewContext(fs.readFileSync('dist/fortune-drag.js','utf8'),c);
const event=(x,y)=>({isPrimary:true,pointerId:1,pointerType:'touch',clientX:x,clientY:y,preventDefault(){this.prevented=true}});
handlers.pointerdown(event(300,120));handlers.pointermove(event(302,122));handlers.pointerup(event(302,122));let click=event();handlers.click(click);assert.ok(!click.prevented);
handlers.pointerdown(event(300,120));handlers.pointermove(event(1000,2000));handlers.pointerup(event(1000,2000));assert.equal(style.left,'308px');assert.equal(style.top,'618px');assert.ok(storage['haru-fortune-position-v1']);click=event();click.stopPropagation=()=>{};handlers.click(click);assert.ok(click.prevented);
handlers.keydown({key:'ArrowLeft',preventDefault(){}});assert.equal(style.left,'298px');c.document.documentElement.clientWidth=320;win.resize();assert.equal(style.left,'238px');handlers.keydown({key:'Home',preventDefault(){}});assert.equal(style.left,'');assert.ok(!storage['haru-fortune-position-v1']);
for(const prefix of ['','en/'])assert.ok(fs.readFileSync('dist/'+prefix+'index.html','utf8').includes('/fortune-drag.js'));
console.log('PASS: tap navigation, drag threshold, viewport bounds, click suppression, persistence, resize, keyboard and reset');
// Run the iOS Touch Events path separately from pointer events.
c.window.ontouchstart=null;vm.runInNewContext(fs.readFileSync('dist/fortune-drag.js','utf8'),c);
const touch=(x,y)=>({identifier:7,clientX:x,clientY:y});
handlers.touchstart({touches:[touch(300,120)]});
let moved=false;handlers.touchmove({touches:[touch(180,220)],cancelable:true,preventDefault(){moved=true}});assert.ok(moved);assert.equal(style.left,'160px');assert.equal(style.top,'200px');
handlers.touchend({changedTouches:[touch(180,220)],cancelable:true,preventDefault(){}});assert.ok(storage['haru-fortune-position-v1']);
click=event();click.stopPropagation=()=>{};handlers.click(click);assert.ok(click.prevented);
console.log('PASS: mobile Touch Events drag, scroll prevention, position storage and synthetic click blocking');
