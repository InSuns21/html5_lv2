'use strict';
const pick=document.querySelector('#pick'),sample=document.querySelector('#sample');
const read=document.querySelector('#read'),clear=document.querySelector('#clear');
const files=document.querySelector('#files'),preview=document.querySelector('#preview'),status=document.querySelector('#status');
function show(){
 const list=pick.files;
 files.textContent=Array.from(list,f=>f.name+' | '+f.size+' bytes | '+(f.type||'(不明)')).join('\n');
 preview.textContent='';
 status.textContent=list.length?list.length+' 件を選択':'未選択';
 read.disabled=list.length===0;
 console.log('selection',list.length,list.item(list.length)===null,list[list.length]===undefined);
}
pick.addEventListener('change',show);
sample.addEventListener('click',()=>{
 const dt=new DataTransfer();
 dt.items.add(new File(['AあB'],'a.txt',{type:'text/plain',lastModified:0}));
 dt.items.add(new File(['XY'],'b.txt',{type:'text/plain',lastModified:0}));
 pick.files=dt.files;show();
});
clear.addEventListener('click',()=>{pick.value='';show();});
read.addEventListener('click',()=>{
 const f=pick.files.item(0);
 if(!f)return;
 if(f.size>1024){status.textContent='1 KiBを超えるため読み取りません';return;}
 // Treat input as text only, not markup. Never forward file contents or names to the parent log.
 const reader=new FileReader();
 for(const control of [pick,sample,read,clear])control.disabled=true;
 status.textContent='読込中';
 reader.onload=()=>{preview.textContent=reader.result;status.textContent='読込完了';};
 reader.onerror=()=>{status.textContent='読込失敗';};
 reader.onabort=()=>{status.textContent='中断';};
 reader.onloadend=()=>{for(const control of [pick,sample,read,clear])control.disabled=false;read.disabled=pick.files.length===0;console.log('read end',reader.readyState,reader.error===null);};
 reader.readAsText(f);
});
show();
