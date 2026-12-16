"use strict";
const x=document.querySelector('#text');
for(const type of ['keydown','keyup']) x.addEventListener(type,e=>console.log(type,e.key,e.code,e.repeat));
for(const type of ['input','change']) x.addEventListener(type,e=>console.log(type,e.target.value));
document.querySelector('#assign').addEventListener('click',()=>{x.value='B';console.log('assigned',x.value);});
