'use strict';
const peer=document.querySelector('meta[name="peer"]').content;
document.querySelector('#peer').textContent=peer;
document.querySelector('#own').textContent=location.origin;
const state=document.querySelector('#state'),output=document.querySelector('#output');
const buttons=[...document.querySelectorAll('[data-action]')];
const scenarios={
 simple:{path:'/api/simple'},
 preflight:{path:'/api/preflight',headers:{'X-Trace':'demo'}},
 blocked:{path:'/api/blocked',headers:{'X-Blocked':'demo'}},
 exposed:{path:'/api/exposed'},
 hidden:{path:'/api/hidden'},
 omit:{path:'/api/wildcard',credentials:'omit'},
 wildcard:{path:'/api/wildcard',credentials:'include'},
 explicit:{path:'/api/explicit',credentials:'include'},
 noCredentials:{path:'/api/hidden',credentials:'include'}
};
let generation=0,active=null;
function busy(value){for(const b of buttons)b.disabled=value;}
function reset(){generation++;active?.abort();active=null;busy(false);state.textContent='未実行';output.textContent='';}
document.querySelector('#reset').addEventListener('click',reset);
async function run(action){
 reset();const current=generation,scenario=scenarios[action];
 if(!scenario)return;
 const controller=new AbortController();active=controller;
 busy(true);state.textContent='通信中';
 let result;
 try{
  const response=await fetch(peer+scenario.path,{method:'GET',headers:scenario.headers,credentials:scenario.credentials??'omit',signal:controller.signal});
  const body=await response.json();
  result={outcome:'fulfilled',status:response.status,quota:response.headers.get('X-Quota'),value:body.value};
 }catch(error){result={outcome:'rejected',name:error.name};}
 if(current!==generation)return;
 active=null;output.textContent=JSON.stringify(result,null,2);state.textContent='完了';busy(false);
}
for(const button of buttons)button.addEventListener('click',()=>run(button.dataset.action));
