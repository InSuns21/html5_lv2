'use strict';
const byId=id=>document.getElementById(id);
const write=(id,value)=>{byId(id).textContent=JSON.stringify(value,null,2);};
let requested=false, timer=null, ticks=0, events=0;
function clearTimer(){if(timer!==null){clearInterval(timer);timer=null;}}
function syncVisibility(){
 write('visibility',{hidden:document.hidden,visibilityState:document.visibilityState,events});
 if(!requested||document.hidden){
  clearTimer();byId('state').textContent=requested?'非表示のため一時停止':'停止';
 }else{
  if(timer===null)timer=setInterval(()=>{byId('ticks').textContent=String(++ticks);},100);
  byId('state').textContent='実行中';
 }
}
document.addEventListener('visibilitychange',()=>{events++;syncVisibility();});
byId('start').addEventListener('click',()=>{requested=true;syncVisibility();});
byId('stop').addEventListener('click',()=>{requested=false;syncVisibility();});
window.addEventListener('pagehide',()=>{requested=false;clearTimer();});
window.addEventListener('pageshow',syncVisibility);
syncVisibility();
byId('measure').addEventListener('click',e=>{
 const start=performance.now();let sum=0;for(let i=1;i<=100000;i++)sum+=i;const end=performance.now();
 write('clock',{eventTimestamp:e.timeStamp,timeOrigin:performance.timeOrigin,wallTime:Date.now(),start,end,elapsed:end-start,sum});
});
byId('navigation').addEventListener('click',()=>{
 const n=performance.getEntriesByType('navigation')[0];
 if(!n){byId('nav').textContent='ナビゲーションエントリ未取得';return;}
 const old=performance.timing;
 write('nav',{entryType:n.entryType,type:n.type,startTime:n.startTime,
  dns:n.domainLookupEnd-n.domainLookupStart,connect:n.connectEnd-n.connectStart,
  responseWait:n.responseStart-n.requestStart,download:n.responseEnd-n.responseStart,
  domContentLoaded:n.domContentLoadedEventEnd-n.domContentLoadedEventStart,
  load:n.loadEventEnd===0?null:n.loadEventEnd-n.loadEventStart,
  total:n.loadEventEnd===0?null:n.loadEventEnd-n.startTime,
  legacyTotal:old&&old.loadEventEnd>0?old.loadEventEnd-old.navigationStart:null});
});
byId('load-image').addEventListener('click',()=>{
 const image=byId('sample');byId('load-image').disabled=true;
 byId('image-state').textContent='読み込み中';
 image.addEventListener('load',()=>{
  image.hidden=false;
  const r=performance.getEntriesByName(image.src,'resource').at(-1);
  if(!r){byId('image-state').textContent='画像は読み込み済み・計測エントリ未取得';return;}
  write('resource',{entryType:r.entryType,initiatorType:r.initiatorType,startTime:r.startTime,
   responseEnd:r.responseEnd,duration:r.duration,download:r.responseEnd-r.responseStart,width:image.naturalWidth,height:image.naturalHeight});
  byId('image-state').textContent='計測完了';
 },{once:true});
 image.addEventListener('error',()=>{byId('image-state').textContent='画像の読み込み失敗';},{once:true});
 image.src='/sample.svg';
});
byId('reset').addEventListener('click',()=>location.reload());
