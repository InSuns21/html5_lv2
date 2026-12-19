import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../content/reference/2.5.2.json',import.meta.url),'utf8'));
const scope=JSON.parse(readFileSync(new URL('../plan/scope-detail.json',import.meta.url),'utf8')).items.filter(x=>x.scope==='2.5.2');
const items=doc.sections.flatMap(s=>s.items);
const item=id=>items.find(i=>i.id==='REF-2.5.2-'+id);
test('REF-2.5.2 v2 detail, stable anchors, syntax and contracts',()=>{
 assert.equal(doc.referenceVersion,2);
 assert.deepEqual(doc.sections.map(s=>s.id),[1,2,3,4,5,6].map(n=>'REF-2.5.2-s'+n));
 assert.deepEqual([...new Set(items.flatMap(i=>i.scopeDetailIds))].sort(),scope.map(d=>d.id).sort());
 for(const d of scope)for(const term of d.terms)assert.ok(JSON.stringify(doc).includes(term.replace(/\(\)$/,'')),term);
 assert.equal(new Set(items.map(i=>i.id)).size,items.length);
 for(const i of items){assert.ok(i.relatedIds.includes('DAY-24'));assert.ok(i.relatedIds.includes('LAB-24'));if(i.example){new vm.Script(i.example.code);assert.equal(i.example.labId,'LAB-24');}}
 assert.equal(item('open').returns.type,'IDBOpenDBRequest');
 assert.equal(item('open').parameters[1].required,false);
 assert.equal(item('transaction').parameters[1].defaultValue,'readonly');
 assert.equal(item('get').returns.type,'IDBRequest');
 assert.ok(item('add').exceptions.some(e=>e.name==='ConstraintError'&&e.condition.includes('非同期')));
 assert.equal(item('request-ready-state').value.type,'IDBRequestReadyState');
 assert.equal(item('upgrade').event.type,'IDBVersionChangeEvent');
 assert.equal(item('close').returns.type,'undefined');
});
