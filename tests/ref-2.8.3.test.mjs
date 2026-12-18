import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../content/reference/2.8.3.json',import.meta.url),'utf8'));
const detail=JSON.parse(readFileSync(new URL('../plan/scope-detail.json',import.meta.url),'utf8'));
const blocks=doc.sections.flatMap(s=>s.blocks);
const codes=blocks.filter(b=>b.type==='code');
test('REF-2.8.3 official detail, terminology, syntax and lab',()=>{
 assert.deepEqual([...new Set(blocks.flatMap(b=>b.scopeDetailIds??[]))].sort(),detail.items.filter(d=>d.scope==='2.8.3').map(d=>d.id).sort());
 for(const term of ['ApplicationCache','status','update()','swapCache()','checking','error','noupdate','downloading','progress','updateready','cached','obsolete','Navigator','onLine'])assert.ok(JSON.stringify(doc).includes(term),term);
 assert.equal(codes.length,4);for(const b of codes){new vm.Script(b.code);assert.equal(b.labId,'LAB-33');}
 assert.ok(blocks.some(b=>b.type==='labLink'&&b.labId==='LAB-33'));
});
test('REF-2.8.3 historical fixed models, not a live AppCache implementation',()=>{
 const expected=[
 ['start-background-update switch','InvalidStateError detach','start-background-update InvalidStateError','InvalidStateError InvalidStateError'],
 ['initial first','unchanged keep','update new-ready','missing obsolete','failed failed']
 ];
 for(let i=0;i<2;i++){const logs=[];vm.runInNewContext(codes[i].code,{console:{log:(...args)=>logs.push(args.join(' '))}});assert.deepEqual(logs,expected[i]);}
});
