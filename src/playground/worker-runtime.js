// Shared classic-worker bootstrap, serialized into a Blob. No external closure dependencies.
export function workerMain(sourceUrl,runId,limits,format,restrictChildren=false){
 const post=self.postMessage.bind(self);let count=0,limited=false;
 const emit=(kind,text='')=>{
  if(limited)return;
  if(kind==='log'||kind==='error'){
   if(count>=limits.logs){limited=true;post({runId,kind:'limit',text:'ログ上限に達しました'});return;}
   count++;
  }
  post({runId,kind,text:String(text).slice(0,limits.line)});
 };
 for(const level of ['log','info','warn','error','debug'])console[level]=(...args)=>emit('log',level+': '+args.slice(0,16).map(format).join(' '));
 self.addEventListener('unhandledrejection',e=>{e.preventDefault();emit('error','未処理の拒否: '+format(e.reason));});
 try{
  // Candidate defense-in-depth; this is not a hard resource quota or security boundary.
  if(restrictChildren)for(const name of ['Worker','SharedWorker']){
   Object.defineProperty(self,name,{value:undefined,writable:false,configurable:false});
  }
  // Separate classic script: its directive prologue and global declarations are preserved.
  importScripts(sourceUrl);
  emit('status','同期処理終了・時間上限まで非同期ログを収集');
 }catch(e){emit('error',format(e));}
}
