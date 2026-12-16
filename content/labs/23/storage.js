"use strict";
const byId=id=>document.getElementById(id);
const key="lab23:value",jsonKey="lab23:json";
const area=byId("area"),state=byId("state"),events=byId("events");
byId("origin").textContent=location.origin;
function current(){return window[area.value];}
function read(){
 const s=current(),value=s.getItem(key);
 const keys=Array.from({length:s.length},(_,i)=>s.key(i)).sort();
 state.textContent=JSON.stringify({length:s.length,keys,value,json:s.getItem(jsonKey),valueType:value===null?"null":typeof value});
}
function action(fn){
 try{fn(current());read();}
 catch(error){state.textContent=error.name;}
}
const operations={
 set:s=>s.setItem(key,7),
 same:s=>{const value=s.getItem(key);if(value!==null)s.setItem(key,value);},
 update:s=>s.setItem(key,8),
 json:s=>s.setItem(jsonKey,JSON.stringify({name:"A",score:3})),
 remove:s=>s.removeItem(key),
 clear:s=>s.clear(),
 read:()=>{}
};
for(const [id,fn] of Object.entries(operations))byId(id).addEventListener("click",()=>action(fn));
area.addEventListener("change",()=>action(()=>{}));
byId("log-clear").addEventListener("click",()=>{events.textContent="";});
window.addEventListener("storage",e=>{
 try{
  const name=e.storageArea===localStorage?"localStorage":e.storageArea===sessionStorage?"sessionStorage":"unknown";
  const line=JSON.stringify({key:e.key,oldValue:e.oldValue,newValue:e.newValue,url:e.url,area:name});
  // Bound displayed logs; no remote transmission.
  const lines=events.textContent.split("\n").filter(Boolean);
  lines.push(line);
  events.textContent=lines.slice(-100).join("\n")+"\n";
  action(()=>{});
 }catch(error){state.textContent=error.name;}
});
action(()=>{});
