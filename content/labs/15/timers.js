"use strict";
const order=document.querySelector('#order'),repeat=document.querySelector('#repeat');
function busy(value){order.disabled=value;repeat.disabled=value;}
order.addEventListener('click',()=>{busy(true);console.log('A');const canceled=setTimeout(()=>console.log('X'),0);clearInterval(canceled);setTimeout(()=>{console.log('T');busy(false);},0);Promise.resolve().then(()=>console.log('M'));console.log('B');});
repeat.addEventListener('click',()=>{busy(true);let n=0;const id=setInterval(()=>{console.log(++n);if(n===3){clearInterval(id);busy(false);}},20);});
