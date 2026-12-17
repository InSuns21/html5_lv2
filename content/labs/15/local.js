"use strict";
const output=document.querySelector('#output');let child=null;
function log(kind,value){output.textContent+=JSON.stringify({kind,value})+'\n';}
function dispose(){if(child&&!child.closed)child.close();child=null;}
document.querySelector('#alert').onclick=()=>log('alert',String(window.alert('通知')));
document.querySelector('#confirm').onclick=()=>log('confirm',window.confirm('承認しますか？'));
document.querySelector('#prompt').onclick=()=>log('prompt',window.prompt('入力してください',''));
document.querySelector('#open').onclick=()=>{dispose();child=window.open('/popup','lab15child');log('open',child!==null);};
document.querySelector('#status').onclick=()=>log('closed',child===null?null:child.closed);
document.querySelector('#close').onclick=()=>{const exists=child!==null&&!child.closed;if(exists)child.close();log('close-requested',exists);};
document.querySelector('#reset').onclick=()=>{dispose();output.textContent='';};
window.addEventListener('pagehide',dispose);
