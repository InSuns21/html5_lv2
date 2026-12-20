import {categories,categoryFor,parseRoute,hrefFor,filterEntries,groupByScope,neighbors,filterReferenceItems,referenceKindLabels} from './model.js';
import {node,link,renderSections,renderSources,renderReference} from './render.js';
import {renderLab} from './playground/ui.js';
import {renderQuiz,renderMock,attachCheatTools} from './practice/ui.js';
import {createProgress,STORAGE_KEY} from './progress/model.js';
import {renderProgressHome,renderLessonProgress,attachClozeProgress} from './progress/ui.js';
const progress=createProgress();
window.addEventListener('storage',event=>{if(event.key===STORAGE_KEY)progress.refresh();});
const main=document.querySelector('main'), sidebar=document.querySelector('#sidebar'), toc=document.querySelector('#toc'), panel=document.querySelector('#toc-panel');
const status=document.querySelector('#status'), nav=document.querySelector('#primary-nav'), theme=document.querySelector('#theme');
const narrow=matchMedia('(max-width:760px)');
const themeModes=['auto','light','dark'], themeLabels={auto:'自動',light:'明',dark:'暗'};
let themeMode='auto';
try{const saved=localStorage.getItem('html5lv2.theme');if(themeModes.includes(saved))themeMode=saved;}catch{}
function applyTheme(){
 if(themeMode==='auto')delete document.documentElement.dataset.theme;
 else document.documentElement.dataset.theme=themeMode;
 theme.textContent='テーマ: '+themeLabels[themeMode];
 theme.setAttribute('aria-label','テーマ: '+themeLabels[themeMode]+'（切り替え）');
}
applyTheme();
theme.addEventListener('click',()=>{themeMode=themeModes[(themeModes.indexOf(themeMode)+1)%themeModes.length];applyTheme();try{localStorage.setItem('html5lv2.theme',themeMode);}catch{}});
document.querySelector('#skip').addEventListener('click',e=>{e.preventDefault();main.focus();main.scrollIntoView({block:'start'});});
narrow.addEventListener('change',()=>{panel.open=!narrow.matches;});
let catalog,seq=0,lastDoc=null,disposeLab=null,disposePractice=null;
async function json(path){
 const response=await fetch(path,{credentials:'same-origin'});
 if(!response.ok)throw new Error('HTTP '+response.status);
 return response.json();
}
function setToc(items,docId){
 toc.replaceChildren();
 for(const item of items){
  const a=docId?link(docId,item.title,item.id):node('a',item.title,{href:'#'+item.id});
  if(!docId)a.addEventListener('click',e=>{e.preventDefault();document.getElementById(item.id)?.scrollIntoView({block:'start'});});
  toc.append(a);
 }
 sidebar.hidden=!items.length;panel.open=!narrow.matches;
}
function startPage(title,category){
 main.replaceChildren(node('h1',title,{tabindex:'-1'}));setToc([]);
 for(const a of nav.querySelectorAll('a')){if(a.dataset.route===category)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');}
 document.title=title+' | HTML5 Lv2';
}
function indexList(entries){
 const list=node('ul',null,{class:'index-list'});
 for(const e of entries){
  const li=node('li'),label=node('div');
  label.append(link(e.id,e.id+'  '+e.title));
  if(e.scope.length)label.append(node('span',e.scope.join(' / '),{class:'scope'}));
  li.append(label,node('span',e.ready?'学習可能':'準備中',{class:'state'}));list.append(li);
 }
 return list;
}
function renderHome(){
 startPage('HTML5 レベル2 学習サイト','home');
 main.append(node('p','JavaScriptとブラウザAPIを、知識・コード読解・実験・穴埋めで学ぶ。'));
 const lessons=catalog.entries.filter(e=>e.kind==='lesson');
 const ready=lessons.filter(e=>e.ready);
 main.append(node('h2','学習を始める'));
 if(ready.length){
  const a=link(ready[0].id,'最初の公開済み講義へ');a.className='primary-action';main.append(a);
 }else{
  main.append(node('p','教材本文は準備中です。学習順と出題範囲を確認できます。',{class:'muted'}));
  const a=node('a','講義一覧へ',{href:'#lessons',class:'primary-action'});main.append(a);
 }
 main.append(node('p','公開済み講義 '+ready.length+' / 計画 '+lessons.length+'（学習履歴ではなく教材の整備状況）',{class:'meta'}));
 main.append(node('h2','学習メニュー'));
 const list=node('ul',null,{class:'index-list'});
 for(const [route,c] of Object.entries(categories)){
  if(!c.kind)continue;
  const rows=catalog.entries.filter(e=>e.kind===c.kind),li=node('li');
  li.append(node('a',c.label,{href:'#'+route}),node('span',rows.filter(e=>e.ready).length+' / '+rows.length,{class:'state'}));list.append(li);
 }
 main.append(list,renderProgressHome(catalog,progress));
}
function renderIndex(category){
 const cat=categories[category], rows=catalog.entries.filter(e=>e.kind===cat.kind);
 startPage(cat.label,category);
 const grouped=['references','cheatsheets'].includes(category);
 const form=node('div',null,{class:'search-form'}),label=node('label','教材を検索（名称・公式ID・技術用語）',{for:'catalog-search'}),input=node('input',null,{id:'catalog-search',type:'search',autocomplete:'off',placeholder:'例: 2.5.1 localStorage'}), results=node('div',null,{id:'results'});
 form.append(label,input);main.append(form,results);
 function draw(){
  const entries=filterEntries(rows,input.value), items=category==='references'?filterReferenceItems(rows,input.value):[];
  results.replaceChildren();
  if(!entries.length&&!items.length){results.append(node('p','該当する教材はありません。'));status.textContent='0件の教材';return;}
  if(items.length){
   const list=node('ul',null,{class:'index-list'});
   for(const {entry,item} of items){const li=node('li'),label=node('div');label.append(link(entry.id,item.name,item.id),node('span',entry.id+' / '+referenceKindLabels[item.kind],{class:'scope'}));li.append(label);list.append(li);}
   results.append(node('h2','個別項目'),list);
  }
  if(grouped){
   for(const group of groupByScope(entries,catalog.scopes)){
    const s=node('section',null,{id:'scope-'+group.id});s.append(node('h2',group.id+' '+group.label),indexList(group.entries));results.append(s);
   }
  }else results.append(indexList(entries));
  status.textContent=entries.length+'件の教材';
 }
 input.addEventListener('input',draw);draw();
}
function renderRelated(entry){
 const peers=catalog.entries.filter(e=>e.kind===entry.kind), {previous,next}=neighbors(peers,entry.id);
 const bar=node('nav',null,{class:'section-nav','aria-label':'関連する教材'});
 if(previous)bar.append(link(previous.id,'← '+previous.id));
 bar.append(node('a',categories[categoryFor(entry.kind)].label+'一覧',{href:'#'+categoryFor(entry.kind)}));
 if(next)bar.append(link(next.id,next.id+' →'));
 main.append(bar);
 if(entry.kind==='lesson'||entry.kind==='reference'){
  const opposite=entry.kind==='lesson'?'reference':'lesson';
  const linked=catalog.entries.filter(e=>e.ready&&e.kind===opposite&&e.scope.some(s=>entry.scope.includes(s)));
  if(linked.length){
   const group=node('nav',null,{'aria-label':opposite==='reference'?'関連API・用語':'関連講義'});
   group.append(node('h2',opposite==='reference'?'関連API・用語':'関連講義'),indexList(linked));
   main.append(group);
  }
 }
}
async function renderDoc(route,ticket){
 const {entry,section,category}=route;
 if(lastDoc?.id===entry.id&&section&&document.getElementById(section)){
  const el=document.getElementById(section);if(el.matches('details.cloze'))el.open=true;el.scrollIntoView({block:'start'});(el.querySelector('h2,h3,summary')??el).focus?.({preventScroll:true});return;
 }
 startPage(entry.id+' '+entry.title,category);lastDoc=null;
 if(entry.scope.length)main.append(node('p','公式範囲: '+entry.scope.join(' / '),{class:'meta'}));
 if(!entry.ready){
  main.append(node('p','この教材は準備中です。公開済みの本文はありません。',{class:'note'}));renderRelated(entry);return;
 }
 const doc=await json('./data/content/'+encodeURIComponent(entry.id)+'.json');
 if(ticket!==seq)return;
 if(doc.id!==entry.id||doc.status!=='verified')throw new Error('教材IDまたは状態の不一致');
 lastDoc=entry;
 if(doc.kind==='reference'){
  if(doc.referenceVersion!==2)throw new Error('APIリファレンスの形式が不正です');
  main.append(renderReference(doc,catalog),renderSources(doc.sources));
  setToc([...doc.sections.flatMap(s=>s.items.map(i=>({id:i.id,title:i.name}))),{id:'sources',title:'出典'}],entry.id);
 }else if(['lesson','cheatsheet'].includes(doc.kind)){
  main.append(renderSections(doc,catalog),renderSources(doc.sources));
  if(doc.kind==='lesson')main.append(renderLessonProgress(doc,progress));
  if(doc.kind==='cheatsheet'){attachClozeProgress(main,doc,progress);disposePractice=attachCheatTools(main,doc,progress);}
  setToc([...doc.sections.map(s=>({id:s.id,title:s.title})),{id:'sources',title:'出典'}],entry.id);
 }else if(doc.kind==='lab'){
  const sourceData=await json('./data/lab-sources/'+encodeURIComponent(entry.id)+'.json');
  if(ticket!==seq)return;
  const lab=renderLab(doc,sourceData);disposeLab=lab.dispose;
  main.append(lab.element,renderSources(doc.sources));
  setToc([...doc.examples.map(e=>({id:e.id,title:e.title??e.id})),{id:'sources',title:'出典'}],entry.id);
 }else if(doc.kind==='quiz'){
  main.append(renderQuiz(doc,progress,catalog));
  setToc([...doc.questions.map((q,i)=>({id:q.id,title:'第'+(i+1)+'問'})),{id:'sources',title:'出典'}],entry.id);
 }else if(doc.kind==='mock'){
  const mock=renderMock(doc,progress,catalog);main.append(mock.element);disposePractice=mock.dispose;
 }
 renderRelated(entry);
 if(section){
  const el=document.getElementById(section);
  if(el){if(el.matches('details.cloze'))el.open=true;el.scrollIntoView({block:'start'});(el.querySelector('h2,h3,summary')??el).focus?.({preventScroll:true});}
  else status.textContent='指定した節は見つかりません。';
 }
}
async function route(){
 if(!catalog)return;
 const ticket=++seq, result=parseRoute(location.hash,catalog);
 const sameSection=result.type==='document'&&lastDoc?.id===result.entry.id&&result.section&&document.getElementById(result.section);
 if(!sameSection){if(disposeLab){disposeLab();disposeLab=null;}if(disposePractice){disposePractice();disposePractice=null;}}
 main.setAttribute('aria-busy','true');
 try{
  if(result.type==='index'){
   lastDoc=null;if(result.category==='home')renderHome();else renderIndex(result.category);
  }else if(result.type==='document')await renderDoc(result,ticket);
  else{lastDoc=null;startPage('ページが見つかりません',null);main.append(node('a','ホームに戻る',{href:'#home'}));}
  if(ticket!==seq)return;
  if(!result.section){window.scrollTo(0,0);main.querySelector('h1')?.focus({preventScroll:true});}
  status.textContent=document.title;
 }catch(error){
  if(ticket!==seq)return;
  lastDoc=null;startPage('教材を読み込めませんでした',null);main.append(node('p','通信や教材データを確認し、再読み込みしてください。'));
 }finally{if(ticket===seq)main.setAttribute('aria-busy','false');}
}
window.addEventListener('hashchange',route);
try{catalog=await json('./data/catalog.json');await route();}
catch{startPage('教材索引を読み込めませんでした',null);main.append(node('p','ローカル開発では npm run preview を実行してください。'));main.setAttribute('aria-busy','false');}
