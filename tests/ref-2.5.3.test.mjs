import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {examples,expected} from './fixtures/day-25.mjs';
const doc=JSON.parse(readFileSync(new URL('../content/reference/2.5.3.json',import.meta.url),'utf8'));
const scope=JSON.parse(readFileSync(new URL('../plan/scope-detail.json',import.meta.url),'utf8')).items.filter(x=>x.scope==='2.5.3');
const items=doc.sections.flatMap(s=>s.items);
const item=id=>items.find(i=>i.id==='REF-2.5.3-'+id);
test('REF-2.5.3 v2 official detail, legacy, syntax and contracts',()=>{
 assert.equal(doc.referenceVersion,2);
 assert.deepEqual(doc.sections.map(s=>s.id),[1,2,3,4,5,6].map(n=>'REF-2.5.3-s'+n));
 assert.deepEqual([...new Set(items.flatMap(i=>i.scopeDetailIds))].sort(),scope.map(d=>d.id).sort());
 for(const d of scope)for(const term of d.terms)assert.ok(JSON.stringify(doc).includes(term.replace(/\(\)$/,'')),term);
 assert.equal(new Set(items.map(i=>i.id)).size,items.length);
 for(const i of items){assert.ok(i.relatedIds.includes('DAY-25'));assert.ok(i.relatedIds.includes('LAB-25'));if(i.example){new vm.Script(i.example.code);assert.equal(i.example.labId,'LAB-25');}}
 for(const id of ['blob-close','file-last-modified-date']){assert.ok(item(id).tags.includes('legacy'));assert.ok(item(id).sourceIds.includes('file-2013'));}
 assert.equal(item('file-list-item').returns.type,'File | null');
 assert.equal(item('read-as-text').parameters[1].required,false);
 assert.equal(item('read-as-text').returns.type,'undefined');
 assert.ok(item('read-as-text').exceptions.some(e=>e.name==='InvalidStateError'));
 assert.equal(item('reader-error').value.type,'DOMException | null');
});
test('REF-2.5.3 byte semantics in Node, including original regression',async()=>{
 const logs=[];await new Function('console','return '+examples[1])({log:(...args)=>logs.push(args.map(String).join(' '))});
 assert.deepEqual(logs,expected[1]);
 const run=async id=>{const out=[];await new Function('console',item(id).example.code.replace(/^\(async /,'return (async '))({log:(...args)=>out.push(args.map(String).join(' '))});return out;};
 assert.deepEqual(await run('blob-size'),['3 5']);
 assert.deepEqual(await run('blob-slice'),['3 あ 5 1 0']);
 assert.deepEqual(await run('new-file'),['true note.txt 0']);
 assert.deepEqual(await run('blob-text'),['地図']);
 assert.deepEqual(await run('blob-array-buffer'),['65,66']);
});
