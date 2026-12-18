'use strict';
const mode=document.querySelector('#mode'),collision=document.querySelector('#collision');
const run=document.querySelector('#run'),abort=document.querySelector('#abort');
const status=document.querySelector('#status'),result=document.querySelector('#result');
const reader=new FileReader(),blob=new Blob(['AB'],{type:'text/plain'});
const controls=[mode,collision,run,abort];
function show(value){return value instanceof ArrayBuffer?[...new Uint8Array(value)].join(','):value;}
console.log('initial',reader.readyState,reader.result===null,reader.error===null);
reader.onload=()=>{
 const value=show(reader.result);
 result.textContent=String(value);status.textContent='成功';
 console.log('load',reader.readyState,value);
};
reader.onerror=()=>{status.textContent='失敗';console.log('error',reader.error.name);};
reader.onabort=()=>{status.textContent='中断';console.log('abort',reader.readyState,reader.result===null);};
reader.onloadend=()=>{
 console.log('end',reader.readyState,reader.result===null);
 controls.forEach(c=>c.disabled=false);
};
function start(cancel){
 controls.forEach(c=>c.disabled=true);
 result.textContent='';status.textContent='読込中';
 reader[mode.value](blob);
 console.log('start',reader.readyState,reader.result===null);
 if(collision.checked){
  try{reader.readAsText(blob);}
  catch(e){console.log('collision',e.name);}
 }
 if(cancel)reader.abort();
}
run.addEventListener('click',()=>start(false));
abort.addEventListener('click',()=>start(true));
