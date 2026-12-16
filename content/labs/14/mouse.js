"use strict";
const target=document.querySelector('#target');
for(const type of ['mousedown','mouseup','click']) target.addEventListener(type,e=>console.log(type,e.button));
target.addEventListener('wheel',e=>console.log('wheel',e.deltaY,e.deltaMode));
document.querySelector('#synthetic').addEventListener('click',()=>target.dispatchEvent(new WheelEvent('wheel',{deltaY:3,deltaMode:1})));
