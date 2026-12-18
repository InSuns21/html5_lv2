"use strict";
const byId=id=>document.getElementById(id);
const log=byId('log'),status=byId('status');
const controls=['crud','upgrade','policy','hold','clear'].map(byId);
let running=false;
function report(...values){log.textContent+=values.map(String).join(' ')+'\n';}
function request(q){
 return new Promise((resolve,reject)=>{
  q.onsuccess=()=>resolve(q.result);
  q.onerror=()=>reject(q.error);
 });
}
function settled(tx){
 return new Promise(resolve=>{
  tx.oncomplete=()=>resolve('complete');
  tx.onabort=()=>resolve('abort '+(tx.error?.name??'explicit'));
 });
}
async function create(name){
 const q=indexedDB.open(name,1);
 report('open',q.readyState);
 q.onupgradeneeded=e=>{
  report('upgradeneeded',e.oldVersion,e.newVersion,q.transaction.mode);
  q.result.createObjectStore('items',{keyPath:'id'});
 };
 const db=await request(q);
 report('opened',q.readyState,db.version);
 return db;
}
async function putInitial(db){
 const tx=db.transaction('items','readwrite'),done=settled(tx);
 tx.objectStore('items').add({id:1,value:'A'}).onsuccess=e=>report('add key',e.target.result);
 const result=await done;report('initial',result);
 if(result!=='complete')throw new Error(result);
}
async function snapshot(db){
 const tx=db.transaction('items'),done=settled(tx);
 const store=tx.objectStore('items');
 const a=request(store.get(1)),b=request(store.get(2)),c=request(store.get(99));
 const rows=await Promise.all([a,b,c]);
 if(await done!=='complete')throw new Error('read aborted');
 report('read',rows[0]?.value,rows[1]?.value,rows[2]);
}
async function crud(name,connections){
 const db=await create(name);connections.add(db);
 await putInitial(db);
 const tx=db.transaction('items','readwrite'),done=settled(tx),store=tx.objectStore('items');
 store.put({id:1,value:'B'}).onsuccess=()=>report('put success');
 store.add({id:2,value:'C'}).onsuccess=()=>report('second success');
 const duplicate=store.add({id:1,value:'duplicate'});
 duplicate.onerror=e=>{
  report('request error',duplicate.error.name);
  if(byId('policy').value==='recover'){e.preventDefault();report('preventDefault');}
 };
 report('transaction',await done);
 await snapshot(db);
}
async function upgrade(name,connections){
 const first=await create(name);connections.add(first);
 await putInitial(first);
 first.onversionchange=e=>{
  report('versionchange',e.oldVersion,e.newVersion);
  if(byId('hold').value==='close')first.close();
 };
 const q=indexedDB.open(name,2);
 q.onblocked=e=>{
  report('blocked',e.oldVersion,e.newVersion);
  first.close();
 };
 q.onupgradeneeded=e=>{
  report('upgradeneeded',e.oldVersion,e.newVersion,q.transaction.mode);
  q.result.createObjectStore('extra');
 };
 const second=await request(q);connections.add(second);
 report('opened',q.readyState,second.version,[...second.objectStoreNames].sort().join(','));
 await snapshot(second);
 try{const old=await request(indexedDB.open(name,1));connections.add(old);}
 catch(e){report('lower version',e.name);}
}
async function run(operation){
 if(running)return;
 running=true;controls.forEach(c=>c.disabled=true);log.textContent='';status.textContent='実行中';
 const name='html5lv2-lab24-'+crypto.randomUUID(),connections=new Set();
 let error=null;
 try{await operation(name,connections);}
 catch(e){error=e;report('error',e.name,e.message);}
 finally{
  for(const db of connections)db.close();
  try{await request(indexedDB.deleteDatabase(name));report('deleted');}
  catch(e){error=e;report('cleanup error',e.name);}
  running=false;controls.forEach(c=>c.disabled=false);
  status.textContent=error?'失敗':'完了';
 }
}
byId('crud').addEventListener('click',()=>run(crud));
byId('upgrade').addEventListener('click',()=>run(upgrade));
byId('clear').addEventListener('click',()=>{log.textContent='';status.textContent='待機中';});
