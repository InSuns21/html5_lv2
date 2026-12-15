// Versioned, local-only study history. Stable content IDs are never recycled.
export const STORAGE_KEY='html5lv2.progress.v1';
export const MAX_BYTES=1024*1024, MAX_RECORDS=5000, MAX_HISTORY=30;
const safeId=s=>typeof s==='string'&&s.length<=128&&/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(s);
const object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const integer=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
const exact=(v,keys)=>object(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
const dayId=s=>/^DAY-\d{2}$/.test(s);
const practiceId=s=>/^(QUIZ-\d{2}|MOCK-[A-Z])$/.test(s);
const cheatId=s=>/^CHEAT-\d+\.\d+\.\d+$/.test(s);
const validTime=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(s)&&!Number.isNaN(Date.parse(s))&&new Date(s).toISOString()===s;
export const emptyHistory=()=>({version:1,records:[]});
function validIdentity(r){
 if(!safeId(r.id)||!safeId(r.documentId))return false;
 switch(r.kind){
 case 'lesson':return dayId(r.id)&&r.id===r.documentId;
 case 'question':return practiceId(r.documentId);
 case 'quiz':return /^QUIZ-\d{2}$/.test(r.id)&&r.id===r.documentId;
 case 'mock':return /^MOCK-[A-Z]$/.test(r.id)&&r.id===r.documentId;
 case 'cloze':return cheatId(r.documentId);
 default:return false;
 }
}
function validValue(kind,value){
 switch(kind){
 case 'lesson':case 'question':return typeof value==='boolean';
 case 'cloze':return value==='known'||value==='weak';
 case 'quiz':case 'mock':return exact(value,['correct','total'])&&integer(value.total,1,1000)&&integer(value.correct,0,value.total);
 default:return false;
 }
}
const key=r=>r.kind+':'+r.id;
const bytes=s=>new TextEncoder().encode(s).length;
export function validateHistory(data){
 if(!exact(data,['version','records'])||data.version!==1||!Array.isArray(data.records)||data.records.length>MAX_RECORDS)throw new Error('未対応または不正な履歴形式');
 const seen=new Set();
 for(const r of data.records){
  if(!exact(r,['kind','id','documentId','count','history'])||!validIdentity(r)||seen.has(key(r))||!Array.isArray(r.history)||!r.history.length||r.history.length>MAX_HISTORY||!integer(r.count,r.history.length,Number.MAX_SAFE_INTEGER))throw new Error('不正な履歴項目');
  seen.add(key(r));
  for(const e of r.history)if(!exact(e,['at','value'])||!validTime(e.at)||!validValue(r.kind,e.value))throw new Error('不正な学習記録');
 }
 if(bytes(JSON.stringify(data))>MAX_BYTES)throw new Error('履歴容量の上限を超えています');
 return data;
}
export function parseHistory(raw){
 if(typeof raw!=='string'||bytes(raw)>MAX_BYTES)throw new Error('履歴容量または形式が不正です');
 return validateHistory(JSON.parse(raw));
}
export function recordEvent(data,{kind,id,documentId,value},at=new Date().toISOString()){
 validateHistory(data);
 if(!validIdentity({kind,id,documentId})||!validTime(at)||!validValue(kind,value))throw new Error('不正な学習記録');
 const next=structuredClone(data),index=next.records.findIndex(r=>r.kind===kind&&r.id===id);
 const prev=next.records[index];
 if(prev&&prev.documentId!==documentId)throw new Error('教材IDの不一致');
 const item={kind,id,documentId,count:(prev?.count??0)+1,history:[...(prev?.history??[]),{at,value:structuredClone(value)}].slice(-MAX_HISTORY)};
 if(index===-1)next.records.push(item);else next.records[index]=item;
 return validateHistory(next);
}
export const latest=r=>r?.history.at(-1);
export const findRecord=(data,kind,id)=>data.records.find(r=>r.kind===kind&&r.id===id);
export const weakRecords=data=>data.records.filter(r=>r.kind==='cloze'&&latest(r).value==='weak'||r.kind==='question'&&latest(r).value===false);
export function summarize(data,readyLessons){
 const completed=readyLessons.filter(id=>latest(findRecord(data,'lesson',id))?.value===true).length;
 return {completed,total:readyLessons.length,next:readyLessons.find(id=>latest(findRecord(data,'lesson',id))?.value!==true),weak:weakRecords(data)};
}
// If storage is denied, keep session-only changes and disclose the loss of persistence.
// Corrupt existing storage is protected until an explicit import or reset.
export function createProgress(getStorage=()=>globalThis.localStorage){
 let data=emptyHistory(),mode='persistent',message='';
 function read(){
  const raw=getStorage().getItem(STORAGE_KEY);
  if(raw===null)return emptyHistory();
  try{return parseHistory(raw);}catch{throw new Error('invalid-history');}
 }
 function load(){
  try{data=read();mode='persistent';message='';}
  catch(e){mode=e.message==='invalid-history'?'blocked':'session';message=mode==='blocked'?'保存済み履歴を読み込めません。上書き防止のため、新規記録を停止しています。':'履歴を端末に保存できません。このページ内だけで保持します。';}
 }
 load();
 function persist(next){
  data=next;
  try{getStorage().setItem(STORAGE_KEY,JSON.stringify(next));mode='persistent';message='';}
  catch{mode='session';message='履歴を端末に保存できません。このページ内だけで保持します。JSONでバックアップしてください。';}
 }
 return {
  snapshot:()=>structuredClone(data),
  status:()=>({mode,message}),
  record(event,at){this.recordMany([event],at);},
  recordMany(events,at=new Date().toISOString()){
   if(!Array.isArray(events)||!events.length)throw new Error('記録がありません');
   if(mode==='blocked')throw new Error(message);
   if(mode==='persistent'){
    load();
    if(mode==='blocked')throw new Error(message);
   }
   let next=data;for(const event of events)next=recordEvent(next,event,at);
   persist(next);
  },
  exportJSON:()=>JSON.stringify(data),
  importJSON(raw){const next=parseHistory(raw);persist(next);},
  reset(){persist(emptyHistory());},
  refresh(){if(mode==='persistent')load();}
 };
}
