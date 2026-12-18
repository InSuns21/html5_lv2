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

const audio=document.querySelector('#audio'),play=document.querySelector('#play');
const reload=document.querySelector('#reload'),status=document.querySelector('#status');
const url=URL.createObjectURL(wav());
function busy(value) { play.disabled=value; reload.disabled=value; }
audio.addEventListener('loadedmetadata',()=>{
  console.log('load',audio.duration,audio.paused,audio.currentTime,audio.played.length);
  status.textContent='読込完了'; busy(false);
});
audio.addEventListener('error',()=>{
  status.textContent='読込失敗'; busy(true);
  console.log('error',audio.error?.code);
});
play.addEventListener('click',async()=>{
  busy(true);
  try {
    await audio.play();
    await new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>{cleanup();reject(new Error('timeupdate timeout'));},5000);
      function cleanup(){clearTimeout(timer);audio.removeEventListener('timeupdate',observe);}
      function observe(){if(audio.currentTime>0.1){cleanup();resolve();}}
      audio.addEventListener('timeupdate',observe); observe();
    });
    const paused=new Promise(resolve=>audio.addEventListener('pause',resolve,{once:true}));
    audio.pause(); await paused;
    console.log('pause',audio.paused,audio.currentTime>0,audio.played.length>0);
    status.textContent='一時停止';
    // 同じ音声の再読込を先に行ってから再実験する。
    reload.disabled=false;
  }catch(error){audio.pause();console.log('rejected',error.name);status.textContent='再生できません';busy(false);}
});
reload.addEventListener('click',()=>{busy(true);status.textContent='読込中';audio.load();});
window.addEventListener('pagehide',()=>{audio.pause();URL.revokeObjectURL(url);});
audio.src=url; audio.load();
