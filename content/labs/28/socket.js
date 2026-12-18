'use strict';
const output=document.querySelector('#output'),state=document.querySelector('#state');
const actions=[...document.querySelectorAll('[data-action]')];
let active=null,generation=0;
const url=path=>location.origin.replace(/^http:/,'ws:')+path;
function reset(){
 generation++;
 const previous=active;active=null;
 if(previous&&previous.readyState<2)previous.close();
 output.textContent='';state.textContent='未実行';actions.forEach(button=>button.disabled=false);
}
function run(mode){
 reset();const token=generation;
 const log=(...parts)=>{if(token===generation)output.textContent+=(output.textContent?'\n':'')+parts.join(' ');};
 const finish=ok=>{if(token===generation){active=null;state.textContent=ok?'完了':'失敗';actions.forEach(button=>button.disabled=false);}};
 state.textContent='実行中';actions.forEach(button=>button.disabled=true);
 const ws=new WebSocket(url(mode==='rejected'?'/rejected':'/ws'));active=ws;
 let phase=0,failed=false;
 const fail=error=>{if(token!==generation)return;failed=true;log('unexpected',error?.name??'error');if(ws.readyState<2)ws.close();};
 ws.onerror=()=>{if(token!==generation)return;log('error');if(mode!=='rejected')failed=true;};
 ws.onclose=e=>{if(token!==generation)return;
  if(mode==='lifecycle')log('close',ws.readyState,e.code,e.reason,e.wasClean);
  else if(mode==='rejected')log('close',ws.readyState,e.code,e.wasClean);
  else log('close',ws.readyState,e.code);
  finish(!failed&&(mode==='rejected'?e.code===1006:e.code===1000));
 };
 if(mode==='lifecycle'||mode==='rejected')log('connecting',ws.readyState);
 if(mode==='lifecycle'){
  try{ws.send('before');}catch(e){log('early',e.name);}
  ws.onopen=()=>{if(token!==generation)return;log('open',ws.readyState);ws.send('地図');log('queued',ws.bufferedAmount);};
  ws.onmessage=e=>{if(token!==generation)return;log('message',e.data);ws.close(1000,'done');log('closing',ws.readyState);};
 }else if(mode==='binary'){
  ws.onopen=()=>{if(token!==generation)return;ws.send(new Uint8Array([1,2,3]));};
  ws.onmessage=async e=>{if(token!==generation)return;try{
   if(phase===0){
    phase=1;const data=e.data;
    const bytes=new Uint8Array(await data.arrayBuffer());
    if(token!==generation)return;
    log('blob',data instanceof Blob,data.size,[...bytes].join(','));
    ws.binaryType='arraybuffer';ws.send(new Uint8Array([4,5,6]));
   }else{
    const data=e.data;log('arraybuffer',data instanceof ArrayBuffer,data.byteLength,[...new Uint8Array(data)].join(','));ws.close(1000);
   }
  }catch(e){fail(e);}};
 }else if(mode==='invalid'){
  ws.onopen=()=>{if(token!==generation)return;
   try{ws.close(1006);}catch(e){log('code',e.name);}
   try{ws.close(1000,'あ'.repeat(42));}catch(e){log('reason',e.name);}
   log('state',ws.readyState);ws.close(1000);
  };
 }else ws.onopen=()=>fail(new Error('unexpected open'));
}
for(const button of actions)button.addEventListener('click',()=>run(button.dataset.action));
document.querySelector('#reset').addEventListener('click',reset);
window.addEventListener('pagehide',reset);
