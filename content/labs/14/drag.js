"use strict";
const src=document.querySelector('#src'),dst=document.querySelector('#dst');
src.addEventListener('dragstart',e=>{e.dataTransfer.setData('text/plain','A');console.log('dragstart');});
dst.addEventListener('dragover',e=>e.preventDefault());
dst.addEventListener('drop',e=>{e.preventDefault();const value=e.dataTransfer.getData('text/plain');dst.textContent=value;console.log('drop',value);});
src.addEventListener('dragend',()=>console.log('dragend'));
document.querySelector('#simulate').addEventListener('click',()=>{const data=new DataTransfer();src.dispatchEvent(new DragEvent('dragstart',{dataTransfer:data}));console.log('over accepted',!dst.dispatchEvent(new DragEvent('dragover',{dataTransfer:data,cancelable:true})));dst.dispatchEvent(new DragEvent('drop',{dataTransfer:data,cancelable:true}));src.dispatchEvent(new DragEvent('dragend',{dataTransfer:data}));});
