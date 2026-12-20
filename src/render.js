import {hrefFor,referenceKindLabels,resolveReferenceTarget} from './model.js';
import {codeElement} from './syntax.js';
export function node(tag, text, attrs={}) {
 const el=document.createElement(tag);
 if(text!==undefined && text!==null)el.textContent=String(text);
 for(const [key,val] of Object.entries(attrs))if(val!==undefined&&val!==null)el.setAttribute(key,String(val));
 return el;
}
export function link(id,text,section) {
 return node('a',text,{href:hrefFor(id,section)});
}
function codeBlock(b){
 const wrap=node('div');
 wrap.append(node('p',b.language+' / '+b.context,{class:'meta'}));
 const pre=node('pre');pre.tabIndex=0;pre.setAttribute('aria-label','コード');
 pre.append(codeElement(b.code,b.language));wrap.append(pre);
 if(b.labId)wrap.append(link(b.labId,'関連するコード実験'));
 return wrap;
}
function renderBlock(b){
 switch(b.type){
 case 'paragraph': return node('p',b.text);
 case 'note': return node('p',b.text,{class:'note'});
 case 'list': {const list=node('ul');for(const v of b.items)list.append(node('li',v));return list;}
 case 'table': {
   const wrap=node('div',null,{class:'table-scroll',tabindex:'0',role:'region','aria-label':'比較表'}),table=node('table'),head=node('thead'),hrow=node('tr'),body=node('tbody');
   for(const h of b.headers)hrow.append(node('th',h,{scope:'col'}));head.append(hrow);
   for(const row of b.rows){const tr=node('tr');for(const cell of row)tr.append(node('td',cell));body.append(tr);}
   table.append(head,body);wrap.append(table);return wrap;
 }
 case 'diagram': {const fig=node('figure'),pre=node('pre',b.text,{'aria-hidden':'true'});fig.append(pre,node('figcaption',b.alt));return fig;}
 case 'code':return codeBlock(b);
 case 'labLink':return link(b.labId,b.text);
 case 'cloze':{
   const d=node('details',null,{class:'cloze',id:b.id});
   d.append(node('summary',b.prompt),node('p',b.answer,{class:'cloze-answer'}),node('p',b.reason));
   if(b.relatedIds.length){const related=node('p',null,{class:'meta'});related.append('関連: ');for(const id of b.relatedIds)related.append(link(id,id),' ');d.append(related);}
   if(b.labId)d.append(link(b.labId,'関連するコード実験'));
   return d;
 }
 default:return node('p','未対応の教材ブロック',{class:'note'});
 }
}
function experimentLinks(catalog,key){
 const targets=catalog?.labIntegration?.[key];
 if(!Array.isArray(targets))return null;
 const modes={worker:'Worker候補',iframe:'固定DOM候補',local:'専用環境',device:'実機',legacy:'歴史説明'};
 const wrap=node('div',null,{class:'meta','data-experiment-links':key});
 const list=node('ul');
 for(const t of targets){
  if(catalog.labTargets?.[t.id]!==t.docId||!catalog.entries.some(e=>e.id===t.docId&&e.ready)||!Object.hasOwn(modes,t.mode))continue;
  const a=link(t.docId,'実験例：'+t.title,t.id);a.dataset.labExample=t.id;
  const li=node('li');li.append(a,'（'+modes[t.mode]+'）');list.append(li);
 }
 if(!list.childElementCount)return null;
 wrap.append(node('p','関連実験で予測・実行条件・理由・条件変更を確認できます。掲載コードと同一とは限りません。通常公開版は読解専用です。'),list);
 return wrap;
}
export function renderSections(doc,catalog){
 const fragment=document.createDocumentFragment();
 for(const s of doc.sections??[]){
   const section=node('section',null,{id:s.id});
   section.append(node('h2',s.title,{tabindex:'-1'}));
   for(const [n,b] of s.blocks.entries()){section.append(renderBlock(b));if(doc.kind==='lesson'&&['code','labLink'].includes(b.type)){const related=experimentLinks(catalog,s.id+':'+n);if(related)section.append(related);}}
   fragment.append(section);
 }
 return fragment;
}
export function renderSources(sources){
 const section=node('section',null,{id:'sources'});section.append(node('h2','出典',{tabindex:'-1'}));
 const list=node('ul',null,{class:'source-list'});
 for(const s of sources??[]){
   const li=node('li');let valid=false;try{valid=new URL(s.url).protocol==='https:';}catch{}
   li.append(valid?node('a',s.title,{href:s.url,rel:'noreferrer noopener'}):node('span',s.title));
   li.append('（確認日: '+s.checked+'）');list.append(li);
 }
 section.append(list);return section;
}

const referenceTags={deprecated:'非推奨',obsolete:'廃止',legacy:'旧仕様',supplement:'補足', 'environment-dependent':'環境依存'};
function referenceCode(text,language,label){
 const div=node('div',null,{class:'reference-code'});
 const row=node('div',null,{class:'reference-code-header'});
 const message=node('span','',{role:'status',class:'meta'});
 const copy=node('button','コピー',{type:'button','aria-label':label+'をコピー'});
 copy.addEventListener('click',async()=>{
  try{await navigator.clipboard.writeText(text);message.textContent='コピーしました。';}
  catch{message.textContent='コピーできませんでした。コードを選択してコピーしてください。';}
 });
 row.append(node('strong',label),copy,message);
 const pre=node('pre',null,{tabindex:'0','aria-label':label});pre.append(codeElement(text,language));div.append(row,pre);return div;
}
function referenceList(title,values){
 const section=node('div',null,{class:'reference-field'});
 section.append(node('h4',title));const ul=node('ul');
 for(const v of values)ul.append(node('li',v));
 section.append(ul);return section;
}
export function renderReference(doc,catalog){
 const fragment=document.createDocumentFragment();
 fragment.append(node('p',doc.summary));
 const index=node('nav',null,{'aria-label':'種類別索引',class:'reference-index'});
 index.append(node('h2','種類別索引'));
 const items=doc.sections.flatMap(s=>s.items);
 for(const [kind,label] of Object.entries(referenceKindLabels)){
  const group=items.filter(i=>i.kind===kind);if(!group.length)continue;
  const ul=node('ul');for(const i of group){const li=node('li');li.append(link(doc.id,i.name,i.id));ul.append(li);}
  index.append(node('h3',label),ul);
 }
 fragment.append(index);
 for(const s of doc.sections){
  const section=node('section',null,{id:s.id});section.append(node('h2',s.title,{tabindex:'-1'}));
  for(const i of s.items){
   const article=node('article',null,{id:i.id,class:'reference-item'});
   article.append(node('h3',i.name,{tabindex:'-1'}),node('p',[referenceKindLabels[i.kind],...(i.tags??[]).map(t=>referenceTags[t])].join(' / '),{class:'meta'}),node('p',i.summary));
   if(i.aliases.length)article.append(node('p','別名: '+i.aliases.join(' / '),{class:'meta'}));
   if(i.syntax)article.append(referenceCode(i.syntax,i.syntaxLanguage,'構文'));
   if(i.parameters){
    if(i.parameters.length)article.append(node('h4','引数'),renderBlock({type:'table',headers:['名前','型','必須・既定値','説明'],rows:i.parameters.map(p=>[p.name,p.type,p.required?'必須':'任意'+(p.defaultValue!==undefined?'（既定値: '+p.defaultValue+'）':''),p.description])}));
    else article.append(node('p','引数: なし'));
   }
   const fields=node('dl',null,{class:'reference-fields'});
   const add=(label,value)=>fields.append(node('dt',label),node('dd',value));
   if(i.returns)add('戻り値',i.returns.type+' — '+i.returns.description);
   if(i.value)add('値',i.value.type+'（'+(i.value.readOnly?'読み取り専用':'読み書き可能')+'）— '+i.value.description);
   if(i.event){add('イベント型',i.event.type);add('通知対象',i.event.target);add('通知条件',i.event.description);}
   if(fields.childNodes.length)article.append(fields);
   if(i.exceptions?.length)article.append(referenceList('例外',i.exceptions.map(e=>e.name+' — '+e.condition)));
   if(i.constraints.length)article.append(referenceList('制約・注意点',i.constraints));
   if(i.notes?.length)article.append(referenceList('試験上の注意',i.notes));
   if(i.example){article.append(node('p',i.example.context,{class:'meta'}),referenceCode(i.example.code,i.example.language,'最小例'));if(i.example.labId)article.append(link(i.example.labId,'関連するコード実験'));const examples=experimentLinks(catalog,i.id);if(examples)article.append(examples);}
   const related=node('p',null,{class:'meta'});related.append('関連: ');
   for(const key of i.relatedIds){const t=resolveReferenceTarget(catalog.entries,key);related.append(t?link(t.id,t.title,t.section):node('span',key),' ');}
   article.append(related,node('p','公式明細: '+i.scopeDetailIds.join(' / '),{class:'meta'}));
   const sources=node('p',null,{class:'meta'});sources.append('出典: ');
   for(const id of i.sourceIds){const source=doc.sources.find(s=>s.id===id);if(!source)continue;let valid=false;try{valid=new URL(source.url).protocol==='https:';}catch{}sources.append(valid?node('a',source.title,{href:source.url,rel:'noreferrer noopener'}):node('span',source.title),' ');}
   article.append(sources);section.append(article);
  }
  fragment.append(section);
 }
 return fragment;
}
