'use strict';
const peer=document.querySelector('meta[name=peer]').content;
const output=document.querySelector('#output'),state=document.querySelector('#state');
const frames=document.querySelector('#frames');
let cancel=()=>{},serial=0;
function reset(){
 serial++;cancel();cancel=()=>{};frames.replaceChildren();output.textContent='';state.textContent='未実行';
}
function line(value){output.textContent+=String(value)+'\n';}
function xhr(url,extra=false){
 const id=serial,req=new XMLHttpRequest();
 req.open('GET',url);req.timeout=5000;
 if(extra)req.setRequestHeader('X-Fixture','demo');
 req.onload=()=>{if(id!==serial)return;line('status='+req.status+' '+req.responseText);line('X-Fixture='+req.getResponseHeader('X-Fixture'));state.textContent='完了';};
 req.onerror=()=>{if(id===serial){line('error: status='+req.status);state.textContent='通信エラー';}};
 req.ontimeout=()=>{if(id===serial)state.textContent='タイムアウト';};
 cancel=()=>req.abort();req.send();
}
function websocket(){
 const id=serial,ws=new WebSocket(peer.replace('http:','ws:')+'/ws');
 ws.onopen=()=>{if(id===serial){line('open: '+ws.readyState);ws.send('hello');}};
 ws.onmessage=e=>{if(id===serial){line('message: '+e.data);ws.close(1000);}};
 ws.onclose=e=>{if(id===serial){line('close: '+e.code);state.textContent='完了';}};
 ws.onerror=()=>{if(id===serial)state.textContent='通信エラー';};
 cancel=()=>ws.close();
}
function sse(){
 const id=serial,es=new EventSource(peer+'/api/sse');
 es.onopen=()=>{if(id===serial)line('open: '+es.readyState);};
 es.onmessage=e=>{if(id!==serial)return;line(e.lastEventId+': '+e.data);if(e.lastEventId==='3'){es.close();state.textContent='完了';}};
 es.onerror=()=>{if(id===serial){es.close();state.textContent='通信エラー';}};
 cancel=()=>es.close();
}
function frame(){
 const id=serial,iframe=document.createElement('iframe');iframe.title='別オリジンの固定フレーム';
 const receive=e=>{if(id!==serial||e.origin!==peer||e.source!==iframe.contentWindow||e.data!=='fixture-pong')return;line(e.data);state.textContent='完了';};
 window.addEventListener('message',receive);
 iframe.onload=()=>{if(id===serial)iframe.contentWindow.postMessage('fixture-ping',peer);};
 cancel=()=>window.removeEventListener('message',receive);
 iframe.src=peer+'/frame';frames.append(iframe);
}
const actions={same:()=>xhr('/api/json'),allow:()=>xhr(peer+'/api/cors/allow'),deny:()=>xhr(peer+'/api/cors/deny'),preflight:()=>xhr(peer+'/api/cors/allow',true),status:()=>xhr('/api/status/404'),ws:websocket,sse,frame};
for(const button of document.querySelectorAll('button[data-run]'))button.addEventListener('click',()=>{reset();state.textContent='実行中';actions[button.dataset.run]();});
document.querySelector('#reset').addEventListener('click',reset);
window.addEventListener('pagehide',reset);
