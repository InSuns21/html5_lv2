'use strict';
const source=document.querySelector('#source'),video=document.querySelector('#video');
const dest=document.querySelector('#dest'),color=document.querySelector('#color');
const start=document.querySelector('#start'),change=document.querySelector('#change');
const snapshot=document.querySelector('#snapshot'),status=document.querySelector('#status');
const src=source.getContext('2d'),dst=dest.getContext('2d');
const probe=document.createElement('canvas');probe.width=probe.height=32;
const inspect=probe.getContext('2d');
let stream,timer,current='red';
function paint(){src.fillStyle=current;src.fillRect(0,0,32,32);}
function name(ctx){
  const [r,g,b,a]=ctx.getImageData(16,16,1,1).data;
  if(a===0)return 'empty';
  if(r>200&&g<30&&b<30)return 'red';
  if(b>200&&g<30&&r<30)return 'blue';
  return 'other';
}
// 準備用: 更新後の実フレームがvideoに到達するまで待つ。
function observe(wanted){
  return new Promise((resolve,reject)=>{
    let id;
    const timeout=setTimeout(()=>{video.cancelVideoFrameCallback(id);reject(new Error('frame timeout'));},5000);
    function frame(){
      inspect.drawImage(video,0,0,32,32);
      if(name(inspect)===wanted){clearTimeout(timeout);resolve();}
      else id=video.requestVideoFrameCallback(frame);
    }
    id=video.requestVideoFrameCallback(frame);
  });
}
function ready(value){change.disabled=!value;snapshot.disabled=!value;color.disabled=!value;}
function stop(){
  clearInterval(timer); video.pause();
  stream?.getTracks().forEach(track=>track.stop());video.srcObject=null;
}
async function update(){
  ready(false);status.textContent='映像更新中';
  current=color.value;paint();
  try{
    await observe(current);
    console.log('video',current,name(dst));status.textContent='映像準備完了';ready(true);
  }catch(error){stop();console.log('rejected',error.name);status.textContent='映像を取得できません';start.disabled=false;color.disabled=false;}
}
start.addEventListener('click',async()=>{
  start.disabled=true;ready(false);current=color.value;paint();
  try{
    stream=source.captureStream(15);video.srcObject=stream;timer=setInterval(paint,70);
    await video.play();await update();
  }catch(error){stop();console.log('rejected',error.name);status.textContent='映像を開始できません';start.disabled=false;color.disabled=false;}
});
change.addEventListener('click',update);
snapshot.addEventListener('click',()=>{
  dst.drawImage(video,0,0,32,32);console.log('snapshot',name(dst));
});
window.addEventListener('pagehide',stop);
paint();console.log('initial',video.readyState,video.videoWidth,name(dst));
