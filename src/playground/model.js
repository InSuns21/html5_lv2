export const LIMITS=Object.freeze({source:65536,line:2048,logs:100,workerMs:2500,readyMs:5000});
export const SOURCE_KEYS=Object.freeze(['html','css','js']);
export function isLoopback(origin){
 try{const u=new URL(origin);return ['http:','https:'].includes(u.protocol)&&['localhost','127.0.0.1','[::1]'].includes(u.hostname)&&u.origin===origin;}catch{return false;}
}
export function normalizeSource(mode,source){
 if(!source||typeof source!=='object'||Array.isArray(source)||!['worker','iframe'].includes(mode))throw new TypeError('実行ソースが不正です');
 const out={html:'',css:'',js:''};
 for(const key of Object.keys(source)){
  if(!SOURCE_KEYS.includes(key)||typeof source[key]!=='string'||source[key].length>LIMITS.source||new TextEncoder().encode(source[key]).length>LIMITS.source)throw new TypeError('ソースの形式またはサイズが不正です');
  out[key]=source[key];
 }
 if(mode==='worker'&&(!out.js.trim()||out.html||out.css))throw new TypeError('WorkerはJavaScriptのみ実行できます');
 if(mode==='iframe'&&!Object.values(out).some(s=>s.trim()))throw new TypeError('実行ソースが空です');
 return out;
}
export function isRunnerEvent(data,runId){
 return !!data&&typeof data==='object'&&!Array.isArray(data)&&Object.keys(data).length===3&&['runId','kind','text'].every(k=>Object.hasOwn(data,k))&&
  data.runId===runId&&['ready','log','error','status','limit'].includes(data.kind)&&typeof data.text==='string'&&data.text.length<=LIMITS.line;
}
// Bounded pedagogical display, not a native DevTools object inspector.
// This function is also serialized into the isolated worker; no external references.
export function formatValue(value){
 const seen=new WeakSet(), cap=s=>s.length>512?s.slice(0,512)+'…':s;
 function render(v,depth){
  if(v===null)return 'null';
  if(typeof v==='string')return JSON.stringify(cap(v));
  if(typeof v==='number')return Object.is(v,-0)?'-0':String(v);
  if(typeof v==='bigint')return cap(String(v))+'n';
  if(typeof v==='undefined'||typeof v==='boolean'||typeof v==='symbol')return cap(String(v));
  if(typeof v==='function')return '[Function]';
  if(seen.has(v))return '[Circular]';
  if(depth>=3)return '[Object]';
  seen.add(v);
  try{
   if(v instanceof Error)return cap(v.name+': '+v.message);
   if(Array.isArray(v)){
    const parts=[];
    for(let i=0;i<Math.min(v.length,12);i++){
     const d=Object.getOwnPropertyDescriptor(v,String(i));
     parts.push(!d?'<empty>':Object.hasOwn(d,'value')?render(d.value,depth+1):'[Accessor]');
    }
    return '['+parts.join(', ')+(v.length>12?', …':'')+']';
   }
   const keys=Object.keys(v),parts=[];
   for(const k of keys.slice(0,12)){
    const d=Object.getOwnPropertyDescriptor(v,k);
    parts.push(JSON.stringify(cap(k))+': '+(d&&Object.hasOwn(d,'value')?render(d.value,depth+1):'[Accessor]'));
   }
   return '{'+parts.join(', ')+(keys.length>12?', …':'')+'}';
  }catch{return '[Uninspectable]';}
  finally{seen.delete(v);}
 }
 try{return cap(render(value,0));}catch{return '[Uninspectable]';}
}
