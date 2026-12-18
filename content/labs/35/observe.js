const output=document.querySelector('#output'),state=document.querySelector('#state');
let generation=0;
document.querySelector('#observe').addEventListener('click',async()=>{
 const current=++generation;state.textContent='実行中';output.textContent='';
 try{
  const result={protocol:location.protocol,secure:isSecureContext,subtle:typeof crypto.subtle,random:typeof crypto.getRandomValues};
  if(crypto.subtle){const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('abc'));result.digest=Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('');}
  const response=await fetch('/probe');result.response=await response.json();
  if(current===generation){output.textContent=JSON.stringify(result,null,2);state.textContent='完了';}
 }catch(error){if(current===generation){output.textContent=error.name;state.textContent='失敗';}}
});
document.querySelector('#reset').addEventListener('click',()=>{generation++;output.textContent='';state.textContent='未実行';});
