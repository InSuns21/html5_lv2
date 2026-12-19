import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../content/reference/2.6.3.json',import.meta.url),'utf8'));
const scope=JSON.parse(readFileSync(new URL('../plan/scope-detail.json',import.meta.url),'utf8'));
const items=doc.sections.flatMap(s=>s.items);
const byId=id=>items.find(i=>i.id==='REF-2.6.3-'+id);
test('REF-2.6.3 scope, contracts, old anchors and example syntax',()=>{
 assert.equal(doc.referenceVersion,2);
 assert.deepEqual(doc.sections.map(s=>s.id),[1,2,3,4].map(i=>'REF-2.6.3-s'+i));
 assert.deepEqual([...new Set(items.flatMap(i=>i.scopeDetailIds))].sort(),scope.items.filter(d=>d.scope==='2.6.3').map(d=>d.id).sort());
 for(const d of scope.items.filter(d=>d.scope==='2.6.3'))for(const term of d.terms)assert.ok(JSON.stringify(doc).includes(term),term);
 for(const i of items.filter(i=>i.example)){new vm.Script(i.example.code);assert.equal(i.example.labId,'LAB-29');}
 assert.equal(byId('constructor').returns.type,'EventSource');
 assert.equal(byId('constructor').parameters[1].required,false);
 assert.equal(byId('close').returns.type,'undefined');
 assert.equal(byId('message').event.type,'MessageEvent');
 assert.equal(byId('ready-state').value.readOnly,true);
});
