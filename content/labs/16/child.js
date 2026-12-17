'use strict';
const peer=document.querySelector('meta[name=peer]').content;
const popup=location.pathname==='/popup';
const sender=popup?window.opener:window.parent;
window.addEventListener('message',event=>{
 if(!sender||event.origin!==peer||event.source!==sender)return;
 const reply=event.data==='ping'?{kind:'pong',value:7}:event.data==='barrier'?{kind:'pong',value:9}:event.data==='bad'?{kind:'unexpected'}:null;
 if(reply)sender.postMessage(reply,peer);
});
if(popup&&sender)sender.postMessage('ready',peer);
