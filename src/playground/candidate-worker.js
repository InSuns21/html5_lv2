import {LIMITS,normalizeSource,isRunnerEvent} from './model.js';
import {isCandidateLocation,CANDIDATE_RUNNER} from './candidate-policy.js';
// This module is not present in normal dist. No arbitrary HTML/DOM execution.
export function createCandidateWorker({mount,mode,source,onEvent}){
 if(!isCandidateLocation(location)||mode!=='worker')throw new Error('公開候補のWorker専用です');
 const normalized=normalizeSource(mode,source);
 const runId=Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('');
 const frame=document.createElement('iframe');
 frame.setAttribute('sandbox','allow-scripts');
 frame.setAttribute('referrerpolicy','no-referrer');
 frame.setAttribute('allow',"geolocation 'none'; camera 'none'; microphone 'none'; accelerometer 'none'; gyroscope 'none'; magnetometer 'none'; payment 'none'; usb 'none'");
 frame.title='公開候補の隔離Worker実行コンテキスト';frame.hidden=true;
 let active=true,loaded=false,started=false,timer=null,received=0;
 function stop(reason='停止しました'){
  if(!active)return;
  active=false;clearTimeout(timer);
  window.removeEventListener('message',receive);window.removeEventListener('pagehide',pageHide);
  frame.removeEventListener('load',load);frame.remove();
  onEvent({kind:'status',text:reason,finished:true});
 }
 function pageHide(){stop('ページ移動により終了しました');}
 function load(){
  if(!active)return;
  if(loaded){stop('予期しない隔離文書の移動により停止しました');return;}
  loaded=true;
  // The opaque document has no serializable target origin. Restrict to this exact
  // WindowProxy, fixed frame URL, one initialization, and a fresh run ID.
  frame.contentWindow.postMessage({kind:'start',runId,source:normalized},'*');
 }
 function receive(e){
  if(!active||!loaded||e.source!==frame.contentWindow||e.origin!=='null'||!isRunnerEvent(e.data,runId))return;
  const d=e.data;
  if(d.kind==='ready'){
   if(started)return;
   started=true;clearTimeout(timer);
   timer=setTimeout(()=>stop('時間上限で停止しました'),LIMITS.workerMs+250);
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
 frame.addEventListener('load',load);window.addEventListener('message',receive);
 window.addEventListener('pagehide',pageHide,{once:true});
 timer=setTimeout(()=>stop('隔離コンテキストの起動に失敗しました'),LIMITS.readyMs);
 frame.src=CANDIDATE_RUNNER;mount.append(frame);
 return {stop};
}
