'use strict';
const peer=document.querySelector('meta[name=peer]').content;
const by=id=>document.getElementById(id),frames=by('frames'),output=by('output');
by('peer').textContent=peer;
let primary=null,other=null,popup=null,generation=0;
const write=value=>{output.textContent+=value+'\n';};
function frameButtons(enabled){for(const b of document.querySelectorAll('[data-frame]'))b.disabled=!enabled;}
function closePopup(report=false){
 if(popup&&!popup.closed){popup.close();if(report)write('ポップアップ: close');}
 popup=null;by('ping').disabled=true;by('close').disabled=true;
}
function reset(){
 generation++;primary=null;other=null;frames.replaceChildren();frameButtons(false);
 closePopup();output.textContent='';by('state').textContent='未実行';
}
function valid(data){return data!==null&&typeof data==='object'&&data.kind==='pong'&&[7,9].includes(data.value);}
window.addEventListener('message',event=>{
 if(event.origin!==peer){write('拒否: origin');return;}
 if(event.source===popup&&popup!==null&&event.data==='ready'){
  write('ポップアップ: ready');by('ping').disabled=false;return;
 }
 if(event.source!==primary?.contentWindow&&!(popup!==null&&event.source===popup)){write('拒否: source');return;}
 if(!valid(event.data)){write('拒否: data');return;}
 write('受理: '+event.data.value);
});
by('prepare').onclick=()=>{
 reset();const token=generation;let loaded=0;
 function create(title){
  const frame=document.createElement('iframe');frame.title=title;
  frame.onload=()=>{if(token===generation&&++loaded===2){frameButtons(true);by('state').textContent='準備完了';}};
  frame.src=peer+'/child';frames.append(frame);return frame;
 }
 primary=create('信頼するiframe');other=create('別のiframe');
};
by('dom').onclick=()=>{try{void primary.contentWindow.document;write('DOM: unexpected');}catch(e){write('DOM: '+e.name);}};
by('origin').onclick=()=>window.postMessage({kind:'pong',value:7},location.origin);
by('source').onclick=()=>other.contentWindow.postMessage('ping',peer);
by('data').onclick=()=>primary.contentWindow.postMessage('bad',peer);
by('good').onclick=()=>primary.contentWindow.postMessage('ping',peer);
by('target').onclick=()=>{
 primary.contentWindow.postMessage('ping',location.origin);
 primary.contentWindow.postMessage('barrier',peer);
};
by('open').onclick=()=>{
 closePopup();popup=window.open(peer+'/popup','_blank','popup,width=420,height=280');
 if(!popup){write('ポップアップ: blocked');return;}
 by('close').disabled=false;
};
by('ping').onclick=()=>{if(popup&&!popup.closed)popup.postMessage('ping',peer);};
by('close').onclick=()=>closePopup(true);
by('reset').onclick=reset;window.addEventListener('pagehide',reset);
