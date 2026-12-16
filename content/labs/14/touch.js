"use strict";
const target=document.querySelector('#target');
for(const type of ['touchstart','touchend']) target.addEventListener(type,e=>console.log(type,e.touches.length,e.changedTouches[0].identifier));
target.addEventListener('app:changed',e=>console.log('detail',e.detail.value));
document.querySelector('#touch').addEventListener('click',()=>{if(typeof Touch!=='function'||typeof TouchEvent!=='function'){console.log('unsupported');return;}const point=new Touch({identifier:7,target,clientX:10,clientY:20});target.dispatchEvent(new TouchEvent('touchstart',{touches:[point],targetTouches:[point],changedTouches:[point]}));target.dispatchEvent(new TouchEvent('touchend',{touches:[],targetTouches:[],changedTouches:[point]}));});
document.querySelector('#custom').addEventListener('click',()=>target.dispatchEvent(new CustomEvent('app:changed',{detail:{value:42}})));
