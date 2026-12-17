"use strict";
const position=document.querySelector('#position');
window.addEventListener('scroll',()=>{position.textContent=String(window.scrollY);});
document.querySelector('#inspect').addEventListener('click',()=>console.log('geometry',typeof window.innerWidth==='number',window.innerWidth>=document.documentElement.clientWidth,typeof window.outerWidth==='number',typeof window.screenX==='number'));
document.querySelector('#move').addEventListener('click',()=>{window.scrollTo(0,100);console.log('absolute',window.scrollY);window.scrollBy(0,40);console.log('relative',window.scrollY);window.scrollTo(0,20);console.log('absolute',window.scrollY);});
