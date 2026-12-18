import {hrefFor} from './model.js';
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
export function renderSections(doc){
 const fragment=document.createDocumentFragment();
 for(const s of doc.sections??[]){
   const section=node('section',null,{id:s.id});
   section.append(node('h2',s.title,{tabindex:'-1'}));
   for(const b of s.blocks)section.append(renderBlock(b));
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
