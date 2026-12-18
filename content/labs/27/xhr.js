'use strict';
const peer=document.querySelector('meta[name="peer"]').content;
document.querySelector('#peer').textContent=peer;
const state=document.querySelector('#state'),output=document.querySelector('#output'),eventLog=document.querySelector('#events');
const buttons=[...document.querySelectorAll('[data-action]')];
let generation=0,active=null;
function busy(value){buttons.forEach(b=>b.disabled=value);}
function reset(){
 generation++;
 if(active)active.abort();
 active=null;busy(false);state.textContent='未実行';output.textContent='';eventLog.textContent='';
}
document.querySelector('#reset').addEventListener('click',reset);
function measure(e){return {loaded:e.loaded,total:e.total,lengthComputable:e.lengthComputable};}
function run(action){
 reset();const runId=generation;
 const isCurrent=()=>runId===generation;
 const events=[];
 function record(name){
  if(!isCurrent())return;
  if(events.length<100)events.push(name);
  eventLog.textContent=events.join('\n');
 }
 function finish(result){
  if(!isCurrent())return;
  output.textContent=JSON.stringify(result,null,2);
  active=null;state.textContent='完了';busy(false);
 }
 busy(true);state.textContent='通信中';
 if(action==='fetch404'){
  const controller=new AbortController();active=controller;
  fetch('/api/status/404',{signal:controller.signal}).then(r=>{
   record('fulfilled');finish({outcome:'fulfilled',status:r.status,ok:r.ok});
  }).catch(e=>{if(isCurrent()){record('rejected');finish({outcome:'rejected',name:e.name});}});
  return;
 }
 const paths={json:'/api/json',binary:'/api/json',http404:'/api/status/404',timeout:'/api/slow',abort:'/api/slow',upload:'/api/upload',allow:peer+'/api/cors/allow',deny:peer+'/api/cors/deny'};
 const xhr=new XMLHttpRequest();active=xhr;
 const uploading=action==='upload';
 const result={outcome:null,status:0,readyState:0,response:null,header:null,upload:null,download:null};
 record('before open: '+xhr.readyState);
 xhr.onreadystatechange=()=>record('readystatechange: '+xhr.readyState);
 xhr.open(uploading?'POST':'GET',paths[action]);
 xhr.responseType=action==='binary'?'arraybuffer':'json';
 xhr.timeout=action==='timeout'?50:3000;
 if(uploading){
  xhr.setRequestHeader('Content-Type','application/octet-stream');
  xhr.upload.onprogress=e=>record('upload progress: '+e.loaded);
  xhr.upload.onload=e=>{result.upload=measure(e);record('upload load');};
 }
 xhr.onloadstart=()=>record('loadstart');
 xhr.onprogress=e=>record('download progress: '+e.loaded);
 for(const name of ['load','error','timeout','abort']){
  xhr.addEventListener(name,e=>{
   if(!isCurrent())return;
   result.outcome=name;result.status=xhr.status;result.readyState=xhr.readyState;
   result.header=xhr.getResponseHeader('X-Lab');
   if(name==='load'){
    result.download=measure(e);
    result.response=action==='binary'?{bytes:xhr.response.byteLength,value:JSON.parse(new TextDecoder().decode(xhr.response)).value}:xhr.response;
   }
   record(name);
  });
 }
 xhr.onloadend=()=>{
  record('loadend');
  // abort() sets UNSENT after dispatching its terminal events.
  queueMicrotask(()=>finish({...result,afterEndReadyState:xhr.readyState}));
 };
 xhr.send(uploading?new Uint8Array(4096).fill(65):null);
 if(action==='abort')xhr.abort();
}
buttons.forEach(b=>b.addEventListener('click',()=>run(b.dataset.action)));
