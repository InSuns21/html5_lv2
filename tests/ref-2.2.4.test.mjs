import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../content/reference/2.2.4.json',import.meta.url),'utf8'));
const detail=JSON.parse(readFileSync(new URL('../plan/scope-detail.json',import.meta.url),'utf8'));
const items=doc.sections.flatMap(s=>s.items);
const by=id=>items.find(i=>i.id==='REF-2.2.4-'+id);
test('REF-2.2.4 v2 coverage, old anchors, contracts and examples',()=>{
 assert.equal(doc.referenceVersion,2);
 assert.deepEqual(doc.sections.map(s=>s.id),[1,2,3,4].map(n=>'REF-2.2.4-s'+n));
 assert.deepEqual([...new Set(items.flatMap(i=>i.scopeDetailIds))].sort(),detail.items.filter(d=>d.scope==='2.2.4').map(d=>d.id).sort());
 for(const d of detail.items.filter(d=>d.scope==='2.2.4'))for(const term of d.terms)assert.ok(JSON.stringify(doc).includes(term.replace(/\(\)$/,'')),term);
 assert.equal(by('query-selector').returns.type,'Element | null');
 assert.equal(by('query-selector-all').returns.type,'NodeList');
 for(const key of ['query-selector','query-selector-all'])assert.equal(by(key).exceptions[0].name,'SyntaxError');
 assert.equal(by('length').value.readOnly,true);
 for(const i of items.filter(i=>i.example)){new vm.Script(i.example.code);assert.equal(i.example.labId,'LAB-12');}
});
