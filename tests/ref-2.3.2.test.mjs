import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../content/reference/2.3.2.json',import.meta.url),'utf8'));
const detail=JSON.parse(readFileSync(new URL('../plan/scope-detail.json',import.meta.url),'utf8'));
const items=doc.sections.flatMap(s=>s.items);
test('REF-2.3.2 v2 stable sections, official coverage, examples and contracts',()=>{
 assert.equal(doc.referenceVersion,2);
 assert.deepEqual(doc.sections.map(s=>s.id),[1,2,3,4].map(n=>'REF-2.3.2-s'+n));
 assert.deepEqual([...new Set(items.flatMap(i=>i.scopeDetailIds))].sort(),detail.items.filter(d=>d.scope==='2.3.2').map(d=>d.id).sort());
 for(const term of ['SVG','XML','vector graphics','Canvas'])assert.ok(JSON.stringify(doc).includes(term),term);
 const byId=slug=>items.find(i=>i.id==='REF-2.3.2-'+slug);
 assert.deepEqual(byId('create-element-ns').exceptions.map(e=>e.name),['InvalidCharacterError','NamespaceError']);
 assert.equal(byId('create-element-ns').returns.type,'Element');
 assert.equal(byId('bbox').returns.type,'DOMRect');
 assert.equal(byId('client-rect').returns.type,'DOMRect');
 assert.equal(byId('set-attribute').returns.type,'undefined');
 for(const i of items){assert.ok(i.relatedIds.includes('DAY-21')&&i.relatedIds.includes('LAB-21'));if(i.example){new vm.Script(i.example.code);assert.equal(i.example.labId,'LAB-21');}}
 assert.ok(items.filter(i=>i.kind==='syntax').length>=13);
});
