'use strict';
const el=id=>document.getElementById(id);
const show=(id,value)=>{el(id).textContent=JSON.stringify(value,null,2);};
const actions=['sum','error','clone','transfer','invalid'];
let worker=null,state='未作成',counter=0,pending=null,timer=null;
function setState(value){state=value;el('state').textContent=value;el('start').disabled=worker!==null;el('stop').disabled=worker===null;for(const id of actions)el(id).disabled=state!=='待機中';}
function stop(value='終了'){clearTimeout(timer);timer=null;const old=worker;worker=null;pending=null;old?.terminate();setState(value);}
function arm(){clearTimeout(timer);const current=worker;timer=setTimeout(()=>{if(worker===current){show('failure',{timeout:true});stop('失敗');}},5000);}
function start(){const w=new Worker('/worker.js');worker=w;setState('起動中');arm();w.onmessage=event=>{if(worker!==w)return;const data=event.data;if(data.kind==='ready')show('environment',{documentType:data.documentType,windowType:data.windowType,selfType:data.selfType});else if(data.kind==='sum')show('result',{sum:data.sum});else if(data.kind==='clone')show('clone-result',{senderX:pending.x,workerX:data.x});else if(data.kind==='transfer')show('transfer-result',{senderByteLength:pending.byteLength,workerBytes:data.bytes});else return;pending=null;clearTimeout(timer);timer=null;setState('待機中');};w.onerror=event=>{if(worker!==w)return;event.preventDefault();show('failure',{messageIncludes:event.message.includes('worker-lab-error'),filenameEnds:event.filename.endsWith('/worker.js'),linenoPositive:event.lineno>0});stop('失敗');};}
function send(kind,value,transfer=[]){if(state!=='待機中')return;pending=value;setState('処理中');arm();worker.postMessage({kind,value},transfer);}
el('start').onclick=start;el('stop').onclick=()=>stop();el('sum').onclick=()=>send('sum',null);el('error').onclick=()=>send('error',null);
el('clone').onclick=()=>{const obj={x:5};send('clone',obj);obj.x=99;};
el('transfer').onclick=()=>{const buffer=new Uint8Array([7,8,9]).buffer;send('transfer',buffer,[buffer]);};
el('invalid').onclick=()=>{try{worker.postMessage(()=>1);}catch(error){show('invalid-result',{name:error.name});}};
el('increment').onclick=()=>{el('counter').textContent=String(++counter);};
el('reset').onclick=()=>{stop('未作成');for(const id of ['environment','result','failure','clone-result','transfer-result','invalid-result'])el(id).textContent='';counter=0;el('counter').textContent='0';};
window.addEventListener('pagehide',()=>stop());setState('未作成');