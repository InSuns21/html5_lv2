import {node,link} from '../render.js';
import {MAX_BYTES,findRecord,latest,summarize,weakRecords} from './model.js';
const button=(label)=>node('button',label,{type:'button'});
function feedback(store,el,error){
 el.textContent=error?String(error.message??error):store.status().message||'学習履歴を保存しました。';
}
export function renderLessonProgress(doc,store){
 const wrap=node('div',null,{class:'actions progress-controls'}), toggle=button('学習完了にする'), label=node('span',null,{role:'status',class:'meta'});
 function draw(){
  const done=latest(findRecord(store.snapshot(),'lesson',doc.id))?.value===true;
  toggle.textContent=done?'学習完了を取り消す':'学習完了にする';
  label.textContent=store.status().message||(done?'学習完了':'未完了');
  toggle.disabled=store.status().mode==='blocked';
 }
 toggle.addEventListener('click',()=>{try{const done=latest(findRecord(store.snapshot(),'lesson',doc.id))?.value===true;store.record({kind:'lesson',id:doc.id,documentId:doc.id,value:!done});draw();}catch(e){feedback(store,label,e);}});
 wrap.append(toggle,label);draw();return wrap;
}
export function attachClozeProgress(root,doc,store){
 const holes=new Set(doc.sections.flatMap(s=>s.blocks.filter(b=>b.type==='cloze').map(b=>b.id)));
 for(const detail of root.querySelectorAll('details.cloze')){
  if(!holes.has(detail.id))continue;
  const wrap=node('div',null,{class:'actions progress-controls'}),known=button('覚えた'),weak=button('要復習'),status=node('span',null,{role:'status',class:'meta'});
  function draw(){
   const r=findRecord(store.snapshot(),'cloze',detail.id),v=latest(r)?.value;
   known.setAttribute('aria-pressed',String(v==='known'));weak.setAttribute('aria-pressed',String(v==='weak'));
   status.textContent=store.status().message||(r?(v==='known'?'覚えた':'要復習')+' / 復習 '+r.count+'回':'未評価');
   known.disabled=weak.disabled=store.status().mode==='blocked';
  }
  for(const [control,value] of [[known,'known'],[weak,'weak']])control.addEventListener('click',()=>{try{store.record({kind:'cloze',id:detail.id,documentId:doc.id,value});draw();}catch(e){feedback(store,status,e);}});
  wrap.append(known,weak,status);detail.append(wrap);draw();
 }
}
export function renderProgressHome(catalog,store){
 const section=node('section',null,{id:'study-progress'}), content=node('div'), controls=node('div',null,{class:'actions progress-controls'}), message=node('p',null,{role:'status',class:'meta'});
 section.append(node('h2','学習履歴'),content,controls,message);
 const exportBtn=button('JSONをエクスポート'),importInput=node('input',null,{type:'file',accept:'.json,application/json',id:'progress-import'}),reset=button('学習履歴を削除');
 const importLabel=node('label','JSONから復元',{for:'progress-import'});
 controls.append(exportBtn,importLabel,importInput,reset);
 function draw(){
  const data=store.snapshot(),ready=catalog.entries.filter(e=>e.kind==='lesson'&&e.ready).map(e=>e.id),s=summarize(data,ready);
  content.replaceChildren(node('p','学習完了 '+s.completed+' / '+s.total+'（公開済み講義）'));
  if(s.next){const next=catalog.entries.find(e=>e.id===s.next);content.append(link(next.id,'次の講義: '+next.title));}
  content.append(node('h3','弱点復習'));
  const weak=weakRecords(data).filter(r=>catalog.entries.some(e=>e.id===r.documentId&&e.ready));
  if(!weak.length)content.append(node('p','要復習の記録はありません。',{class:'muted'}));
  else{
   const list=node('ul');
   for(const r of weak){const entry=catalog.entries.find(e=>e.id===r.documentId),li=node('li');li.append(link(entry.id,entry.title+' / '+r.id,r.kind==='cloze'||entry.kind==='quiz'?r.id:undefined));list.append(li);}
   content.append(list);
  }
  message.textContent=store.status().message||'履歴はこのブラウザに保存されます。';
 }
 exportBtn.addEventListener('click',()=>{
  if(store.status().mode==='blocked'){message.textContent='読み込めない履歴はエクスポートできません。';return;}
  const url=URL.createObjectURL(new Blob([store.exportJSON()],{type:'application/json'})),a=node('a',null,{href:url,download:'html5lv2-progress.json'});
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
 });
 importInput.addEventListener('change',async()=>{
  const file=importInput.files?.[0];importInput.value='';if(!file)return;
  if(file.size>MAX_BYTES){message.textContent='ファイルの上限は1 MiBです。';return;}
  if(!confirm('現在の学習履歴を置き換えますか？'))return;
  try{store.importJSON(await file.text());draw();feedback(store,message);}catch(e){feedback(store,message,e);}
 });
 reset.addEventListener('click',()=>{if(!confirm('学習履歴を削除しますか？'))return;store.reset();draw();feedback(store,message);});
 draw();return section;
}
