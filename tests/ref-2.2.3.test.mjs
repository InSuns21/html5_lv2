import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../content/reference/2.2.3.json',import.meta.url),'utf8'));
const detail=JSON.parse(readFileSync(new URL('../plan/scope-detail.json',import.meta.url),'utf8'));
const items=doc.sections.flatMap(s=>s.items);
const item=id=>items.find(i=>i.id==='REF-2.2.3-'+id);
test('REF-2.2.3 all seven official details, unique items, contracts and example syntax',()=>{
 assert.equal(doc.referenceVersion,2);assert.deepEqual([...new Set(items.flatMap(i=>i.scopeDetailIds))].sort(),detail.items.filter(d=>d.scope==='2.2.3').map(d=>d.id).sort());
 for(const d of detail.items.filter(d=>d.scope==='2.2.3'))for(const term of d.terms)assert.ok(JSON.stringify(doc).includes(term),term);
 assert.equal(new Set(items.map(i=>i.id)).size,items.length);for(const i of items){assert.ok(i.relatedIds.includes('CHEAT-2.2.3'));if(i.example)new vm.Script(i.example.code);}
 assert.equal(item('open').returns.type,'WindowProxy | null');assert.equal(item('prompt').returns.type,'DOMString | null');assert.equal(item('post-message').returns.type,'undefined');assert.equal(item('post-message').exceptions[1].name,'DataCloneError');assert.equal(item('scroll-y').value.type,'double');assert.equal(item('set-timeout').returns.type,'long');
});
