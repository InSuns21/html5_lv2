'use strict';
const output=document.querySelector('#output'),state=document.querySelector('#state');
const actions=[...document.querySelectorAll('[data-action]')];
let cancel=null,generation=0;
function reset(){
 generation++;const stop=cancel;cancel=null;stop?.();
 output.textContent='';state.textContent='未実行';actions.forEach(b=>b.disabled=false);
}
function run(mode){
 reset();const token=generation;
 const valid=()=>token===generation;
 const log=(...parts)=>{if(valid())output.textContent+=(output.textContent?'\n':'')+parts.join(' ');};
 const finish=ok=>{if(!valid())return;const stop=cancel;cancel=null;stop?.();state.textContent=ok?'完了':'失敗';actions.forEach(b=>b.disabled=false);};
 state.textContent='実行中';actions.forEach(b=>b.disabled=true);
 const timeout=setTimeout(()=>{log('timeout');finish(false);},8000);
 if(mode==='xhr'){
  const xhr=new XMLHttpRequest();cancel=()=>{clearTimeout(timeout);if(xhr.readyState!==4)xhr.abort();};
  xhr.open('GET','/format');
  xhr.onload=()=>{if(!valid())return;log('load',xhr.status,xhr.getResponseHeader('Content-Type'));
   log('raw',xhr.responseText.includes('data: 地図'),xhr.responseText.includes('event: progress'),xhr.responseText.includes('data: unfinished'));
   log('done',xhr.readyState);finish(xhr.status===200);};
  xhr.onerror=()=>{if(valid()){log('error');finish(false);}};xhr.send();return;
 }
 const es=new EventSource(mode==='format'?'/format':mode==='resume'?'/resume':'/invalid');
 cancel=()=>{clearTimeout(timeout);es.close();};
 let count=0;
 log('connecting',es.readyState);
 es.onopen=()=>log('open',es.readyState);
 const receive=e=>{if(valid()){count++;log(e.type,JSON.stringify(e.lastEventId),JSON.stringify(e.data));}};
 es.onmessage=receive;es.addEventListener('progress',receive);
 es.onerror=()=>{
  if(!valid())return;
  const rs=es.readyState;
  if(mode==='format'){log('eof',rs);es.close();log('closed',es.readyState);finish(rs===0&&count===3);return;}
  log('error',rs);
  if(rs===EventSource.CLOSED)finish(mode==='invalid'?count===0:count===2);
 };
}
for(const button of actions)button.addEventListener('click',()=>run(button.dataset.action));
document.querySelector('#reset').addEventListener('click',reset);
window.addEventListener('pagehide',reset);
