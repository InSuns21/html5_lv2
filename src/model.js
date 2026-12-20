// Pure routing/catalog utilities shared with tests. Route slugs are stable across builds.
export const categories = Object.freeze({
 home:{label:'ホーム'}, lessons:{label:'講義',kind:'lesson'},
 references:{label:'API・用語',kind:'reference'}, labs:{label:'コード実験',kind:'lab'},
 quizzes:{label:'問題演習',kind:'quiz'}, cheatsheets:{label:'チートシート',kind:'cheatsheet'}, mocks:{label:'模試',kind:'mock'}
});
export const categoryFor = kind => Object.keys(categories).find(key=>categories[key].kind===kind);
export const slug = id => id.toLowerCase();
export const hrefFor = (id, section) => '#'+slug(id)+(section?'/'+encodeURIComponent(section):'');
export function parseRoute(hash,catalog) {
 let raw;
 try { raw=decodeURIComponent(hash.replace(/^#/,'')||'home'); }
 catch { return {type:'missing',slug:''}; }
 const [route,section,...rest]=raw.split('/');
 if(rest.length || !route)return {type:'missing',slug:route};
 if(Object.hasOwn(categories,route) && !section)return {type:'index',category:route};
 const entry=catalog.entries.find(x=>slug(x.id)===route.toLowerCase());
 return entry ? {type:'document',entry,section,category:categoryFor(entry.kind)} : {type:'missing',slug:route};
}
export function filterEntries(entries,query) {
 const words=query.normalize('NFKC').toLowerCase().trim().split(/\s+/).filter(Boolean);
 return entries.filter(e=>{
  const hay=[e.id,e.title,...e.scope,...(e.terms??[]),...(e.referenceItems??[]).flatMap(i=>[i.name,...i.aliases,...i.scopeDetailIds])].join(' ').normalize('NFKC').toLowerCase();
  return words.every(w=>hay.includes(w));
 });
}
export function groupByScope(entries,scopes) {
 const groups=new Map();
 for(const s of scopes){
  if(!groups.has(s.domain)) groups.set(s.domain,{id:s.domain,label:s.group,entries:[]});
  const group=groups.get(s.domain);
  group.entries.push(...entries.filter(e=>e.scope[0]===s.id));
 }
 return [...groups.values()].filter(g=>g.entries.length);
}
export function neighbors(entries,id) {
 const i=entries.findIndex(e=>e.id===id);
 return i<0 ? {} : {previous:entries[i-1],next:entries[i+1]};
}

export const referenceKindLabels=Object.freeze({interface:'インターフェース',constructor:'コンストラクター',method:'メソッド',property:'プロパティ',event:'イベント',concept:'用語・概念',syntax:'構文',operator:'演算子',rule:'規則',header:'ヘッダー'});
export function referenceIndex(doc){
 if(doc?.kind!=='reference')return [];
 if(doc.referenceVersion!==2)throw Error('Unsupported reference version');
 return doc.sections.flatMap(s=>s.items.map(i=>({id:i.id,name:i.name,kind:i.kind,aliases:[...i.aliases],scopeDetailIds:[...i.scopeDetailIds]})));
}
export function filterReferenceItems(entries,query){
 const words=query.normalize('NFKC').toLowerCase().trim().split(/\s+/).filter(Boolean);
 if(!words.length)return [];
 return entries.filter(e=>e.kind==='reference'&&e.ready).flatMap(entry=>(entry.referenceItems??[]).filter(item=>{
  const hay=[entry.id,entry.title,...entry.scope,item.id,item.name,item.kind,referenceKindLabels[item.kind],...item.aliases,...item.scopeDetailIds].join(' ').normalize('NFKC').toLowerCase();
  return words.every(w=>hay.includes(w));
 }).map(item=>({entry,item})));
}
export function resolveReferenceTarget(entries,key){
 const entry=entries.find(e=>e.id===key);
 if(entry)return {id:entry.id,title:entry.id+' '+entry.title};
 for(const e of entries){const i=e.referenceItems?.find(i=>i.id===key);if(i)return {id:e.id,section:i.id,title:i.name};}
 return null;
}
