import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../content/reference/2.2.2.json',import.meta.url),'utf8'));
const detail=JSON.parse(readFileSync(new URL('../plan/scope-detail.json',import.meta.url),'utf8'));
const items=doc.sections.flatMap(s=>s.items);
const item=id=>items.find(i=>i.id==='REF-2.2.2-'+id);
test('REF-2.2.2 all six official details, unique items, contracts and minimal example syntax',()=>{
 assert.equal(doc.referenceVersion,2);
 assert.deepEqual([...new Set(items.flatMap(i=>i.scopeDetailIds))].sort(),detail.items.filter(d=>d.scope==='2.2.2').map(d=>d.id).sort());
 for(const d of detail.items.filter(d=>d.scope==='2.2.2'))for(const term of d.terms)assert.ok(JSON.stringify(doc).includes(term.replace(/\(\)$/,'')),term);
 assert.equal(new Set(items.map(i=>i.id)).size,items.length);
 for(const i of items){assert.ok(i.relatedIds.includes('CHEAT-2.2.2'));if(i.example)new vm.Script(i.example.code);}
 assert.equal(item('get-element-by-id').returns.type,'Element | null');assert.equal(item('insert-before').parameters[1].required,true);assert.equal(item('remove-child').exceptions[0].name,'NotFoundError');assert.equal(item('get-attribute').returns.type,'DOMString | null');assert.equal(item('request-submit').parameters[0].defaultValue,'null');assert.equal(item('check-validity').returns.type,'boolean');
});
