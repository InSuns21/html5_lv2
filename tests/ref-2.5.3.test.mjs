import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {examples,expected} from './fixtures/day-25.mjs';
const doc=JSON.parse(readFileSync(new URL('../content/reference/2.5.3.json',import.meta.url),'utf8'));
const scope=JSON.parse(readFileSync(new URL('../plan/scope-detail.json',import.meta.url),'utf8')).items.filter(x=>x.scope==='2.5.3');
const blocks=doc.sections.flatMap(s=>s.blocks);
test('REF-2.5.3 scope, legacy distinction, code parity and syntax',()=>{
 assert.deepEqual([...new Set(blocks.flatMap(b=>b.scopeDetailIds??[]))].sort(),scope.map(d=>d.id).sort());
 for(const d of scope)for(const term of d.terms)assert.ok(JSON.stringify(doc).includes(term.replace(/\(\)$/,'')),term);
 const codes=blocks.filter(b=>b.type==='code');
 assert.deepEqual(codes.map(b=>b.code),examples);
 for(const b of codes){new vm.Script(b.code);assert.equal(b.labId,'LAB-25');}
 assert.ok(blocks.some(b=>b.type==='labLink'&&b.labId==='LAB-25'));
 assert.ok(doc.sections[2].blocks.every(b=>b.sourceIds.includes('file-2013')));
 assert.ok(!codes.some(b=>b.code.includes('lastModifiedDate')||b.code.includes('.close()')));
});
test('REF-2.5.3 byte semantics in Node',async()=>{
 const logs=[];await new Function('console','return '+examples[1])({log:(...args)=>logs.push(args.map(String).join(' '))});
 assert.deepEqual(logs,expected[1]);
});
