import {readScenario,readSwap,readUpdate} from './legacy.mjs';
const get=id=>document.getElementById(id);
const show=(id,value)=>{get(id).textContent=JSON.stringify(value,null,2);};
get('legacy-support').textContent=String('applicationCache' in window);
get('read').addEventListener('click',()=>show('legacy-output',readScenario(get('scenario').value)));
get('read-action').addEventListener('click',()=>{
 const associated=get('associated').checked,obsolete=get('obsolete').checked,newer=get('newer').checked;
 show('action-output',{swap:readSwap(associated,obsolete,newer),update:readUpdate(associated,obsolete)});
});
const CACHE='html5lv2-lab33-demo-v1',KEY=new URL('/cached-demo',location.href).href;
let events=[];
function readOnline(){get('online').textContent=String(navigator.onLine);}
readOnline();
for(const type of ['online','offline'])window.addEventListener(type,e=>{
 readOnline();events.push({type,onLine:navigator.onLine,trusted:e.isTrusted});events=events.slice(-8);show('events',events);
});
async function probe(path){
 try{
  const response=await fetch(path,{cache:'no-store',signal:AbortSignal.timeout(3000)});
  return {onLine:navigator.onLine,outcome:'response',status:response.status,ok:response.ok};
 }catch(e){return {onLine:navigator.onLine,outcome:'network-error',name:e.name};}
}
async function cacheAction(store){
 const cache=await caches.open(CACHE);
 if(store)await cache.put(KEY,new Response('offline-demo-v1',{headers:{'Content-Type':'text/plain'}}));
 const found=await cache.match(KEY);
 return {onLine:navigator.onLine,hit:Boolean(found),value:found?await found.text():null};
}
const buttons=[...document.querySelectorAll('[data-run]')];
async function run(action){
 buttons.forEach(b=>b.disabled=true);get('state').textContent='処理中';get('output').textContent='';
 try{
  if(action==='reset'){
   await caches.delete(CACHE);
   events=[];get('events').textContent='なし';readOnline();
   get('scenario').value='initial';get('associated').checked=true;get('obsolete').checked=false;get('newer').checked=true;
   get('legacy-output').textContent='';get('action-output').textContent='';get('state').textContent='未実行';return;
  }
  let value;
  if(action==='ok')value=await probe('/probe-ok');
  else if(action==='unavailable')value=await probe('/probe-unavailable');
  else if(action==='store'||action==='match')value=await cacheAction(action==='store');
  else throw new Error('Unknown action');
  show('output',value);get('state').textContent='完了';
 }catch(e){show('output',{error:e.name});get('state').textContent='エラー';}
 finally{buttons.forEach(b=>b.disabled=false);}
}
for(const b of buttons)b.addEventListener('click',()=>run(b.dataset.run));
