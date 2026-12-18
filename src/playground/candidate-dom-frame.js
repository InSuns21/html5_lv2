// Fixed, hash-authorized DOM document. Never receives HTML/CSS/JS in messages.
export function candidateDomFrameMain(parentOrigin,exampleId,source,limits,format){
 if(parent===window)return;
 const send=parent.postMessage.bind(parent);
 let runId=null,count=0,limited=false;
 function relay(kind,text=''){
  if(limited)return;
  if(kind==='log'||kind==='error'){
   if(count>=limits.logs){limited=true;send({runId,kind:'limit',text:'ログ上限に達しました'},parentOrigin);return;}
   count++;
  }
  send({runId,kind,text:String(text).slice(0,limits.line)},parentOrigin);
 }
 function receive(e){
  const d=e.data;
  if(e.source!==parent||e.origin!==parentOrigin||!d||typeof d!=='object'||Array.isArray(d)||Object.keys(d).length!==3||
   !['kind','runId','exampleId'].every(k=>Object.hasOwn(d,k))||d.kind!=='start'||d.exampleId!==exampleId||typeof d.runId!=='string'||!/^[0-9a-f]{32}$/.test(d.runId))return;
  window.removeEventListener('message',receive);runId=d.runId;
  for(const level of ['log','info','warn','error','debug']){
   console[level]=(...args)=>relay(level==='error'?'error':'log',level+': '+args.map(format).join(' '));
  }
  window.addEventListener('error',e=>relay('error',e.message||'DOM実行エラー'));
  window.addEventListener('unhandledrejection',e=>relay('error','未処理の拒否: '+format(e.reason)));
  relay('ready');
  try{
   if(source.css){const style=document.createElement('style');style.textContent=source.css;document.head.append(style);}
   const root=document.createElement('div');
   root.id='fixed-example';root.innerHTML=source.html;document.body.append(root);
   if(source.js){const script=document.createElement('script');script.textContent=source.js;document.body.append(script);}
  }catch(error){relay('error',format(error));}
 }
 window.addEventListener('message',receive);
}
