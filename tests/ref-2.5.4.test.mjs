import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../content/reference/2.5.4.json',import.meta.url),'utf8'));
const detail=JSON.parse(readFileSync(new URL('../plan/scope-detail.json',import.meta.url),'utf8'));
const blocks=doc.sections.flatMap(s=>s.blocks);
const codes=blocks.filter(b=>b.type==='code');
test('REF-2.5.4 official detail, terminology, syntax and lab',()=>{
 assert.deepEqual([...new Set(blocks.flatMap(b=>b.scopeDetailIds??[]))].sort(),detail.items.filter(d=>d.scope==='2.5.4').map(d=>d.id).sort());
 for(const term of ['TypedArray','ArrayBuffer','DataView','big endian','little endian','Blob','Blob URL'])assert.ok(JSON.stringify(doc).includes(term),term);
 assert.equal(codes.length,4);for(const b of codes){new vm.Script(b.code);assert.equal(b.labId,'LAB-26');}
 assert.ok(blocks.some(b=>b.type==='labLink'&&b.labId==='LAB-26'));
});
test('REF-2.5.4 numeric views, conversion and endian fixed values',()=>{
 const expected=[
 [['10,99,30,40,50,60','99,30,40','20,77,40'],[true,false],[2,4,2,2],[true,false],['RangeError']],
 [['255,0,2,3,128'],['0,255,2,4,128'],['-1,0,2,3,-128']],
 [[4660,13330],['18,205,171,0'],['18,171,205,0'],['RangeError'],[undefined]]
 ];
 for(let i=0;i<3;i++){const logs=[];vm.runInNewContext(codes[i].code,{console:{log:(...args)=>logs.push(args)}});assert.deepEqual(logs,expected[i]);}
});
