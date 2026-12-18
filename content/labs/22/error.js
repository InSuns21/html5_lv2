'use strict';
function wav() {
  const rate=8000, samples=rate*3;
  const bytes=new ArrayBuffer(44+samples*2), v=new DataView(bytes);
  const tag=(offset,text)=>[...text].forEach((c,i)=>v.setUint8(offset+i,c.charCodeAt(0)));
  tag(0,'RIFF'); v.setUint32(4,bytes.byteLength-8,true); tag(8,'WAVE');
  tag(12,'fmt '); v.setUint32(16,16,true); v.setUint16(20,1,true); v.setUint16(22,1,true);
  v.setUint32(24,rate,true); v.setUint32(28,rate*2,true); v.setUint16(32,2,true);
  v.setUint16(34,16,true); tag(36,'data'); v.setUint32(40,samples*2,true);
  return new Blob([bytes],{type:'audio/wav'});
}

const audio=document.querySelector('#audio'),resource=document.querySelector('#resource');
const load=document.querySelector('#load'),status=document.querySelector('#status');
let url;
function read(){
  load.disabled=true; resource.disabled=true; status.textContent='読込中';
  const old=url;
  url=URL.createObjectURL(resource.value==='valid'?wav():new Blob(['invalid'],{type:'audio/wav'}));
  audio.src=url; audio.load();
  if(old)URL.revokeObjectURL(old);
}
function finish(text){status.textContent=text;load.disabled=false;resource.disabled=false;}
audio.addEventListener('error',()=>{
  console.log('error',audio.error.code,audio.readyState===audio.HAVE_NOTHING);
  finish('読込失敗');
});
audio.addEventListener('loadedmetadata',()=>{
  console.log('ready',audio.duration,audio.error===null,audio.readyState>=audio.HAVE_METADATA);
  finish('読込完了');
});
load.addEventListener('click',read);
window.addEventListener('pagehide',()=>{if(url)URL.revokeObjectURL(url);});
read();
