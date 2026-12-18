import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../content/reference/2.8.5.json',import.meta.url),'utf8'));
const detail=JSON.parse(readFileSync(new URL('../plan/scope-detail.json',import.meta.url),'utf8'));
const blocks=doc.sections.flatMap(s=>s.blocks);
const codes=blocks.filter(b=>b.type==='code');
test('REF-2.8.5 all four details, legacy names, syntax and lab',()=>{
 assert.deepEqual([...new Set(blocks.flatMap(b=>b.scopeDetailIds??[]))].sort(),detail.items.filter(d=>d.scope==='2.8.5').map(d=>d.id).sort());
 const text=JSON.stringify(doc);
 for(const d of detail.items.filter(d=>['2.8.5-network','2.8.5-document'].includes(d.id)))for(const term of d.terms)assert.ok(text.includes(term),term);
 assert.equal(codes.length,4);for(const b of codes){new vm.Script(b.code);assert.equal(b.labId,'LAB-32');}
 assert.ok(blocks.some(b=>b.type==='labLink'&&b.labId==='LAB-32'));
});
test('REF-2.8.5 exact fixed timing differences',()=>{
 const logs=[];vm.runInNewContext(codes[0].code,{console:{log:(...args)=>logs.push(args)}});
 assert.deepEqual(logs,[[15],[35,25],[80,40],[5,304]]);
});
