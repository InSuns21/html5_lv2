// Serialized as a fixed hash-authorized script in worker.html. Not an application
// module in the parent. Its only code execution surface is the opaque Blob Worker.
export function candidateFrameMain(parentOrigin,limits,format,workerMain){
 if(parent===window)return;
 const send=parent.postMessage.bind(parent);
 let worker=null,urls=[],timer=null,runId=null,count=0,limited=false;
 function cleanup(){
  clearTimeout(timer);
  if(worker){worker.terminate();worker=null;}
  for(const url of urls)URL.revokeObjectURL(url);
  urls=[];
 }
 function relay(kind,text=''){
  if(limited)return;
  if(kind==='log'||kind==='error'){
   if(count>=limits.logs){limited=true;cleanup();send({runId,kind:'limit',text:'ログ上限に達しました'},parentOrigin);return;}
   count++;
  }
  send({runId,kind,text:String(text).slice(0,limits.line)},parentOrigin);
 }
 function receive(e){
  const d=e.data;
  if(e.source!==parent||e.origin!==parentOrigin||!d||typeof d!=='object'||Array.isArray(d)||Object.keys(d).length!==3||
   !['kind','runId','source'].every(k=>Object.hasOwn(d,k))||d.kind!=='start'||typeof d.runId!=='string'||!/^[0-9a-f]{32}$/.test(d.runId))return;
  const s=d.source;
  if(!s||typeof s!=='object'||Array.isArray(s)||Object.keys(s).length!==3||
   !['html','css','js'].every(k=>Object.hasOwn(s,k)&&typeof s[k]==='string')||s.html!==''||s.css!==''||
   !s.js.trim()||s.js.length>limits.source||new TextEncoder().encode(s.js).length>limits.source)return;
  window.removeEventListener('message',receive);runId=d.runId;
  relay('ready');
  try{
   const sourceUrl=URL.createObjectURL(new Blob([s.js],{type:'text/javascript'}));urls.push(sourceUrl);
   const boot='('+workerMain.toString()+')('+JSON.stringify(sourceUrl)+','+JSON.stringify(runId)+','+JSON.stringify(limits)+',('+format.toString()+'),true);';
   const bootUrl=URL.createObjectURL(new Blob([boot],{type:'text/javascript'}));urls.push(bootUrl);
   worker=new Worker(bootUrl);
   worker.addEventListener('message',event=>{
    const v=event.data;
    if(!v||typeof v!=='object'||Array.isArray(v)||Object.keys(v).length!==3||!['runId','kind','text'].every(k=>Object.hasOwn(v,k))||
     v.runId!==runId||!['log','error','status','limit'].includes(v.kind)||typeof v.text!=='string'||v.text.length>limits.line)return;
    if(v.kind==='limit'){limited=true;cleanup();send({runId,kind:'limit',text:'ログ上限に達しました'},parentOrigin);}
    else relay(v.kind,v.text);
   });
   worker.addEventListener('error',event=>{event.preventDefault();relay('error',event.message||'Worker実行エラー');});
   timer=setTimeout(cleanup,limits.workerMs);
  }catch(error){cleanup();relay('error',format(error));}
 }
 window.addEventListener('message',receive);
 window.addEventListener('pagehide',cleanup,{once:true});
}
