import test from 'node:test';
import assert from 'node:assert/strict';
import {loadCorpus} from '../scripts/validate.mjs';
import {validateCorpus} from '../scripts/schema.mjs';
const c=await loadCorpus(), docs=new Map(c.documents.map(d=>[d.id,d]));
const norm=s=>s.normalize('NFKC').toLowerCase().replaceAll('()','').replaceAll(String.fromCharCode(96),'').replace(/[\s…・]/g,'');
const body=b=>JSON.stringify(Object.fromEntries(['text','items','rows','headers','code','context','alt','prompt','answer','reason'].filter(k=>b[k]!==undefined).map(k=>[k,b[k]])));
const blocks=(id,detail)=>docs.get(id).sections.flatMap(s=>s.blocks).filter(b=>b.scopeDetailIds?.includes(detail));
const aliases={'CSS selector':['CSSセレクター'],'refresh rate':['リフレッシュレート'],'origin':['オリジン'],'big endian':['ビッグエンディアン'],'structured clone':['構造化複製'],'for/in':['for...in']};
const has=(s,t)=>[t,...(aliases[t]??[])].some(v=>s.includes(norm(v)));
test('all six content categories are completed and structurally valid',()=>{
 assert.deepEqual(validateCorpus(c),[]);
 for(const [k,n] of Object.entries({lesson:36,quiz:36,reference:28,cheatsheet:28,lab:34,mock:4})){
  const group=c.documents.filter(d=>d.kind===k);assert.equal(group.length,n,k);
  for(const d of group){assert.equal(c.states[d.id],'plan_done',d.id);assert.equal(d.status,'verified',d.id);}
 }
});
for(const d of c.details.items)test(d.id+' independent lesson, REF and cheat content evidence',()=>{
 const ls=d.lessonIds.flatMap(id=>{const b=blocks(id,d.id);assert.ok(b.length,id);return b;});
 const cs=blocks(d.cheatsheetId,d.id);assert.ok(cs.some(b=>b.type==='cloze'),d.cheatsheetId);
 const rs=docs.get(d.referenceId).sections.flatMap(s=>s.items).filter(i=>i.scopeDetailIds.includes(d.id));assert.ok(rs.length,d.referenceId);
 const r=norm(JSON.stringify(rs.map(({id,scopeDetailIds,relatedIds,sourceIds,...content})=>content)));
 const l=norm(ls.map(body).join(' ')), ch=norm(cs.map(body).join(' '));
 for(const term of d.terms){assert.ok(r.includes(norm(term)), 'REF '+term);assert.ok(has(l,term),'lesson '+term);assert.ok(has(ch,term),'cheat '+term);}
 for(const id of d.quizIds)assert.ok(docs.get(id).scope.includes(d.scope),id);
});
test('mock suite covers all official scopes and contains 180 questions',()=>{
 const mocks=c.documents.filter(d=>d.kind==='mock');const scopes=new Set(mocks.flatMap(d=>d.questions.flatMap(q=>q.scope)));
 assert.deepEqual([...scopes].sort(),c.coverage.items.map(i=>i.id).sort());
 for(const d of mocks){assert.equal(d.questions.length,45,d.id);assert.equal(d.minutes,80,d.id);}
});
