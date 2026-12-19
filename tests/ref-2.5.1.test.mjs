import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../content/reference/2.5.1.json',import.meta.url),'utf8'));
const detail=JSON.parse(readFileSync(new URL('../plan/scope-detail.json',import.meta.url),'utf8'));
const items=doc.sections.flatMap(s=>s.items);
const byId=id=>items.find(i=>i.id==='REF-2.5.1-'+id);
test('REF-2.5.1 scope, old anchors, contracts and example syntax',()=>{
 assert.equal(doc.referenceVersion,2);
 assert.deepEqual(doc.sections.map(s=>s.id),[1,2,3,4,5,6].map(i=>'REF-2.5.1-s'+i));
 assert.deepEqual([...new Set(items.flatMap(i=>i.scopeDetailIds))].sort(),detail.items.filter(d=>d.scope==='2.5.1').map(d=>d.id).sort());
 for(const d of detail.items.filter(d=>d.scope==='2.5.1'))for(const term of d.terms)assert.ok(JSON.stringify(doc).includes(term.replace(/\(\)$/,'')),term);
 for(const i of items.filter(i=>i.example)){new vm.Script(i.example.code);assert.equal(i.example.labId,'LAB-23');}
 assert.equal(byId('get-item').returns.type,'DOMString | null');
 assert.equal(byId('key').returns.type,'DOMString | null');
 assert.equal(byId('set-item').exceptions[0].name,'QuotaExceededError');
 assert.equal(byId('local-storage').exceptions[0].name,'SecurityError');
 assert.equal(byId('storage-event').event.type,'StorageEvent');
 for(const id of ['event-key','old-value','new-value','event-url','storage-area'])assert.equal(byId(id).value.readOnly,true);
});
