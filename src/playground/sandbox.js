import {LIMITS,normalizeSource,isRunnerEvent,isLoopback,formatValue} from './model.js';
const CSP="default-src 'none'; script-src 'unsafe-inline' blob:; style-src 'unsafe-inline'; img-src data: blob:; media-src data: blob:; font-src data:; worker-src blob:; connect-src 'none'; frame-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'";
// Fixed bootstrap only. Source strings are delivered by postMessage, not interpolated into srcdoc.
function frameMain(parentOrigin,runId,mode,limits,format){
 const send=parent.postMessage.bind(parent);
 let worker=null,logCount=0,limited=false,urls=[];
 function cleanup(){
  if(worker){worker.terminate();worker=null;}
  for(const url of urls)URL.revokeObjectURL(url);
  urls=[];
 }
 function relay(kind,text=''){
  if(limited)return;
  if(kind==='log'||kind==='error'){
   if(logCount>=limits.logs){limited=true;cleanup();send({runId,kind:'limit',text:'ログ上限に達しました'},parentOrigin);return;}
   logCount++;
  }
  send({runId,kind,text:String(text).slice(0,limits.line)},parentOrigin);
 }
 function installConsole(target){
  for(const level of ['log','info','warn','error','debug']){
   target.console[level]=(...args)=>relay('log',level+': '+args.slice(0,16).map(format).join(' '));
  }
 }
 // This is executed inside a fresh worker, not the frame or the learner's page.
 function workerMain(sourceUrl,runId,limits,format){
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
   // Separate classic script: its directive prologue and global declarations are preserved.
   importScripts(sourceUrl);
   emit('status','同期処理終了・時間上限まで非同期ログを収集');
  }catch(e){emit('error',format(e));}
 }
 function runWorker(source){
  const userUrl=URL.createObjectURL(new Blob([source.js],{type:'text/javascript'}));urls.push(userUrl);
  const script='('+workerMain.toString()+')('+JSON.stringify(userUrl)+','+JSON.stringify(runId)+','+JSON.stringify(limits)+',('+format.toString()+'));';
  const bootUrl=URL.createObjectURL(new Blob([script],{type:'text/javascript'}));urls.push(bootUrl);
  worker=new Worker(bootUrl);
  worker.addEventListener('message',e=>{
   const d=e.data;
   if(!d||typeof d!=='object'||Object.keys(d).length!==3||!['runId','kind','text'].every(k=>Object.hasOwn(d,k))||d.runId!==runId||!['log','error','status','limit'].includes(d.kind)||typeof d.text!=='string'||d.text.length>limits.line)return;
   if(d.kind==='limit'){limited=true;cleanup();send({runId,kind:'limit',text:'ログ上限に達しました'},parentOrigin);}
   else relay(d.kind,d.text);
  });
  worker.addEventListener('error',e=>{e.preventDefault();relay('error',e.message||'Worker実行エラー');});
  setTimeout(cleanup,limits.workerMs);
 }
 function runDom(source){
  installConsole(window);
  window.addEventListener('error',e=>{e.preventDefault();relay('error',e.message||'実行エラー');});
  window.addEventListener('unhandledrejection',e=>{e.preventDefault();relay('error','未処理の拒否: '+format(e.reason));});
  const style=document.createElement('style');style.textContent=source.css;document.head.append(style);
  const root=document.createElement('div');root.id='lab-root';root.innerHTML=source.html;document.body.append(root);
  const script=document.createElement('script');script.textContent=source.js;document.body.append(script);
  relay('status','固定例を表示中');
 }
 function receive(e){
  const d=e.data;
  if(e.source!==parent||e.origin!==parentOrigin||!d||d.runId!==runId||d.kind!=='start'||!d.source)return;
  window.removeEventListener('message',receive);
  try{
   if(Object.keys(d.source).length!==3||!['html','css','js'].every(k=>Object.hasOwn(d.source,k)&&typeof d.source[k]==='string'&&d.source[k].length<=limits.source&&new TextEncoder().encode(d.source[k]).length<=limits.source))throw new TypeError('ソース形式が不正です');
   if(mode==='worker')runWorker(d.source);else runDom(d.source);
  }catch(e){relay('error',format(e));}
 }
 window.addEventListener('pagehide',cleanup,{once:true});
 window.addEventListener('message',receive);
 relay('ready');
}
export function createRunner({mount,mode,source,onEvent}){
 if(!isLoopback(location.origin))throw new Error('安全上の理由によりローカル専用です');
 const normalized=normalizeSource(mode,source);
 const runId=Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('');
 const iframe=document.createElement('iframe');
 iframe.setAttribute('sandbox','allow-scripts');
 iframe.setAttribute('referrerpolicy','no-referrer');
 iframe.setAttribute('allow',"geolocation 'none'; camera 'none'; microphone 'none'");
 iframe.title=mode==='worker'?'隔離Worker実行コンテキスト':'固定コード例のプレビュー';
 iframe.hidden=mode==='worker';
 iframe.className='lab-preview';
 const args=JSON.stringify([location.origin,runId,mode,LIMITS]).replace(/</g,'\\u003c');
 const boot='('+frameMain.toString()+')(...'+args+',('+formatValue.toString()+'));';
 iframe.srcdoc='<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="'+CSP+'"><title>隔離実行</title></head><body><script>'+boot+'<\/script></body></html>';
 let active=true,started=false,timer=null,received=0;
 function stop(reason='停止しました'){
  if(!active)return;
  active=false;clearTimeout(timer);window.removeEventListener('message',receive);iframe.remove();
  onEvent({kind:'status',text:reason,finished:true});
 }
 function receive(e){
  if(!active||e.source!==iframe.contentWindow||e.origin!=='null'||!isRunnerEvent(e.data,runId))return;
  const d=e.data;
  if(d.kind==='ready'){
   if(started)return;
   started=true;clearTimeout(timer);
   iframe.contentWindow.postMessage({kind:'start',runId,source:normalized},'*');
   if(mode==='worker')timer=setTimeout(()=>stop('時間上限で停止しました'),LIMITS.workerMs+250);
   onEvent({kind:'status',text:'実行中'});return;
  }
  if(!started)return;
  if(d.kind==='limit'){stop('ログ上限で停止しました');return;}
  if(d.kind==='log'||d.kind==='error'){
   if(received>=LIMITS.logs){stop('ログ上限で停止しました');return;}
   received++;
  }
  onEvent({kind:d.kind,text:d.text});
 }
 window.addEventListener('message',receive);
 timer=setTimeout(()=>stop('隔離コンテキストの起動に失敗しました'),LIMITS.readyMs);
 mount.append(iframe);
 return {stop};
}
