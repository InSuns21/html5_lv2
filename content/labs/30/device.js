'use strict';
const el=id=>document.getElementById(id);
let geoEpoch=0,watchId=null,sensorEpoch=0,orientationListener=null,motionListener=null;
function stopGeo(){geoEpoch++;if(watchId!==null){navigator.geolocation.clearWatch(watchId);watchId=null;}}
function position(p){const c=p.coords;el('position').textContent=JSON.stringify({latitude:c.latitude,longitude:c.longitude,accuracy:c.accuracy,altitude:c.altitude,heading:c.heading,speed:c.speed},null,2);el('geo-state').textContent='取得成功';}
function startGeo(watch){stopGeo();el('position').textContent='';if(!navigator.geolocation){el('geo-state').textContent='未対応';return;}
 const epoch=geoEpoch;el('geo-state').textContent='取得中';
 const success=p=>{if(epoch===geoEpoch)position(p);};
 const failure=e=>{if(epoch===geoEpoch){el('geo-state').textContent='エラー '+e.code;el('position').textContent='';}};
 const options={enableHighAccuracy:false,timeout:10000,maximumAge:0};
 try{if(watch)watchId=navigator.geolocation.watchPosition(success,failure,options);else navigator.geolocation.getCurrentPosition(success,failure,options);}
 catch{if(epoch===geoEpoch)el('geo-state').textContent='取得不可';}
}
function stopSensors(){sensorEpoch++;if(orientationListener)window.removeEventListener('deviceorientation',orientationListener);if(motionListener)window.removeEventListener('devicemotion',motionListener);orientationListener=motionListener=null;}
const axis=v=>v===null?null:{x:v.x,y:v.y,z:v.z};
const rate=v=>v===null?null:{alpha:v.alpha,beta:v.beta,gamma:v.gamma};
function orientationData(e){return {alpha:e.alpha,beta:e.beta,gamma:e.gamma,absolute:e.absolute};}
function motionData(e){return {acceleration:axis(e.acceleration),accelerationIncludingGravity:axis(e.accelerationIncludingGravity),rotationRate:rate(e.rotationRate),interval:e.interval};}
function synthetic(){stopSensors();let a,b;
 try{const oe=new DeviceOrientationEvent('deviceorientation',{alpha:30,beta:20,gamma:-10,absolute:false});const me=new DeviceMotionEvent('devicemotion',{acceleration:{x:2,y:0,z:0},accelerationIncludingGravity:{x:2,y:0,z:9.8},rotationRate:{alpha:15,beta:0,gamma:0},interval:20});
 window.addEventListener('deviceorientation',e=>{a=orientationData(e);},{once:true});window.dispatchEvent(oe);
 window.addEventListener('devicemotion',e=>{b=motionData(e);},{once:true});window.dispatchEvent(me);
 el('sensor').textContent=JSON.stringify({orientation:a,motion:b},null,2);el('sensor-state').textContent='合成イベント（実測ではありません）';}catch{el('sensor').textContent='';el('sensor-state').textContent='合成イベント未対応';}}
async function startSensor(kind){stopSensors();el('sensor').textContent='';const epoch=sensorEpoch;const C=kind==='orientation'?window.DeviceOrientationEvent:window.DeviceMotionEvent;
 if(!C){el('sensor-state').textContent='未対応';return;}el('sensor-state').textContent='許可・イベント待機中';
 try{if(typeof C.requestPermission==='function'&&await C.requestPermission()!=='granted'){if(epoch===sensorEpoch)el('sensor-state').textContent='許可されませんでした';return;}
 if(epoch!==sensorEpoch)return;
 const listener=e=>{if(epoch!==sensorEpoch||!e.isTrusted)return;el('sensor').textContent=JSON.stringify(kind==='orientation'?orientationData(e):motionData(e),null,2);el('sensor-state').textContent='実機イベント（値がnullの場合があります）';};
 if(kind==='orientation'){orientationListener=listener;window.addEventListener('deviceorientation',listener);}else{motionListener=listener;window.addEventListener('devicemotion',listener);}
 }catch{if(epoch===sensorEpoch)el('sensor-state').textContent='取得不可';}}
el('once').onclick=()=>startGeo(false);el('watch').onclick=()=>startGeo(true);el('stop').onclick=()=>{stopGeo();el('geo-state').textContent='停止';};
el('synthetic').onclick=synthetic;el('orientation').onclick=()=>startSensor('orientation');el('motion').onclick=()=>startSensor('motion');el('sensor-stop').onclick=()=>{stopSensors();el('sensor-state').textContent='停止';};
function reset(){stopGeo();stopSensors();el('position').textContent=el('sensor').textContent='';el('geo-state').textContent=el('sensor-state').textContent='未実行';}
el('reset').onclick=reset;window.addEventListener('pagehide',reset);
