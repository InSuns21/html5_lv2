'use strict';
const peer=document.querySelector('meta[name=peer]').content;
window.addEventListener('message',event=>{
 if(event.origin===peer&&event.source===parent&&event.data==='fixture-ping')parent.postMessage('fixture-pong',peer);
});
