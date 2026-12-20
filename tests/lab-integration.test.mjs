import test from 'node:test';
import assert from 'node:assert/strict';
import {loadCorpus} from '../scripts/validate.mjs';
import {buildLabIntegration} from '../scripts/lab-integration.mjs';
import {publicData} from '../scripts/build.mjs';
const c=await loadCorpus();
const v=new Map(c.documents.filter(d=>d.status==='verified'&&c.states[d.id]==='plan_done').map(d=>[d.id,d]));
test('all 36 lessons and 28 REF v2 documents have audited code/item decisions',()=>{
 const a=buildLabIntegration(v),keys=new Set();
 assert.equal(a.documents.filter(x=>x.startsWith('DAY-')).length,36);
 assert.equal(a.documents.filter(x=>x.startsWith('REF-')).length,28);
 const expected=[...v.values()].reduce((n,d)=>n+(d.kind==='lesson'?d.sections.reduce((m,s)=>m+s.blocks.filter(b=>['code','labLink'].includes(b.type)).length,0):d.kind==='reference'?d.sections.reduce((m,s)=>m+s.items.length,0):0),0);
 assert.equal(a.rows.length,expected);
 for(const row of a.rows){
  assert.ok(!keys.has(row.key));keys.add(row.key);assert.ok(row.decision);
  assert.equal(Object.hasOwn(a.links,row.key),row.targets.length>0);
  for(const t of row.targets){
   const e=v.get(t.docId).examples.find(e=>e.id===t.id);
   assert.ok(e);assert.equal(t.mode,e.mode);assert.equal(t.title,e.title);
   if(row.originalLab)assert.equal(t.docId,row.originalLab);
  }
 }
 assert.ok(a.rows.filter(x=>x.targets.length).length>200);
 assert.equal(new Set(a.rows.flatMap(x=>x.targets.map(t=>t.id))).size,[...v.values()].filter(d=>d.kind==='lab').reduce((n,d)=>n+d.examples.length,0));
 assert.ok(a.rows.some(x=>!x.targets.length));
 assert.deepEqual(publicData(c).catalog.labIntegration,a.links);
 const modes=new Set(a.rows.flatMap(x=>x.targets.map(t=>t.mode)));
 for(const mode of ['worker','iframe','local','device','legacy'])assert.ok(modes.has(mode),mode);
 console.log('LAB-PUBLIC-06 inventory',JSON.stringify({documents:a.documents.length,rows:a.rows.length,linked:a.rows.filter(x=>x.targets.length).length,excluded:a.rows.filter(x=>!x.targets.length).length,links:a.rows.reduce((n,x)=>n+x.targets.length,0),examples:new Set(a.rows.flatMap(x=>x.targets.map(t=>t.id))).size}));
});
