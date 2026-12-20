import test from 'node:test';
import assert from 'node:assert/strict';
import {loadCorpus} from '../scripts/validate.mjs';
import {validateCorpus} from '../scripts/schema.mjs';
import {publicData} from '../scripts/build.mjs';
import {referenceIndex,filterReferenceItems,resolveReferenceTarget,hrefFor,parseRoute} from '../src/model.js';
const corpus=await loadCorpus();
const docs=corpus.documents.filter(d=>d.kind==='reference');
const {catalog,verified}=publicData(corpus);
test('all 28 completed references cover every allocated detail in v2',()=>{
 assert.deepEqual(validateCorpus(corpus),[]);
 assert.equal(docs.length,28);
 assert.deepEqual(docs.map(d=>d.id).sort(),corpus.coverage.items.map(x=>x.referenceId).sort());
 const covered=new Set();
 for(const d of docs){
  assert.equal(d.referenceVersion,2,d.id);
  assert.equal(corpus.states[d.id],'plan_done',d.id);
  assert.equal(d.status,'verified',d.id);
  assert.ok(d.sources.some(s=>s.url.includes('html5exam.jp')),d.id);
  const details=new Set(d.sections.flatMap(s=>s.items.flatMap(i=>i.scopeDetailIds)));
  assert.deepEqual([...details].sort(),corpus.details.items.filter(i=>i.referenceId===d.id).map(i=>i.id).sort(),d.id);
  for(const id of details)covered.add(id);
 }
 assert.equal(covered.size,115);
});
for(const d of docs)test(d.id+' real public projection, name/alias search and anchor/link resolution',()=>{
 const entry=catalog.entries.find(e=>e.id===d.id);
 assert.ok(entry.ready);
 const projected=verified.get(d.id);
 assert.deepEqual(projected.sections.map(s=>s.id),d.sections.map(s=>s.id));
 assert.deepEqual(entry.referenceItems,referenceIndex(d));
 const route=s=>{const r=parseRoute(hrefFor(d.id,s),catalog);assert.equal(r.entry.id,d.id);assert.equal(r.section,s);};
 for(const s of d.sections){
  assert.ok(!Object.hasOwn(s,'blocks'));route(s.id);
  for(const i of s.items){
   route(i.id);
   const pi=projected.sections.find(p=>p.id===s.id).items.find(p=>p.id===i.id);
   for(const key of ['name','kind','summary','aliases','syntax','syntaxLanguage','constraints','notes','tags','relatedIds','sourceIds','scopeDetailIds','parameters','returns','value','event','exceptions','example'])assert.deepEqual(pi[key],i[key],i.id+' '+key);
   for(const term of [i.name,...i.aliases])assert.ok(filterReferenceItems([entry],term).some(x=>x.item.id===i.id),i.id+' search '+term);
   const target=resolveReferenceTarget(catalog.entries,i.id);
   assert.equal(target.id,d.id);assert.equal(target.section,i.id);
   for(const key of i.relatedIds){const t=resolveReferenceTarget(catalog.entries,key);assert.ok(t,i.id+' '+key);assert.ok(verified.has(t.id),i.id+' unpublished '+key);}
   for(const sid of i.sourceIds){const source=d.sources.find(s=>s.id===sid);assert.ok(source,i.id+' '+sid);assert.equal(new URL(source.url).protocol,'https:');}
  }
 }
});
