import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../content/reference/2.5.4.json',import.meta.url),'utf8'));
const detail=JSON.parse(readFileSync(new URL('../plan/scope-detail.json',import.meta.url),'utf8'));
const items=doc.sections.flatMap(s=>s.items);
const item=id=>items.find(i=>i.id==='REF-2.5.4-'+id);
const codes=['sharing','integer-conversion','endian-comparison','blob-url'].map(id=>item(id).example);
test('REF-2.5.4 official detail, terminology, syntax and lab',()=>{
 assert.deepEqual([...new Set(items.flatMap(b=>b.scopeDetailIds??[]))].sort(),detail.items.filter(d=>d.scope==='2.5.4').map(d=>d.id).sort());
 for(const term of ['TypedArray','ArrayBuffer','DataView','big endian','little endian','Blob','Blob URL'])assert.ok(JSON.stringify(doc).includes(term),term);
 assert.equal(doc.referenceVersion,2);
 assert.equal(new Set(items.map(i=>i.id)).size,items.length);
 assert.deepEqual(doc.sections.map(s=>s.id),[1,2,3,4].map(n=>'REF-2.5.4-s'+n));
 for(const i of items){assert.ok(i.relatedIds.includes('DAY-26'));assert.ok(i.relatedIds.includes('LAB-26'));if(i.example){new vm.Script(i.example.code);assert.equal(i.example.labId,'LAB-26');}}
 assert.equal(item('get-uint16').parameters[1].defaultValue,'false');
 assert.equal(item('set-uint16').returns.type,'undefined');
 assert.equal(item('typed-length').value.readOnly,true);
});
test('REF-2.5.4 numeric views, conversion and endian fixed values',()=>{
 const expected=[
 [['10,99,30,40,50,60','99,30,40','20,77,40'],[true,false],[2,4,2,2],[true,false],['RangeError']],
 [['255,0,2,3,128'],['0,255,2,4,128'],['-1,0,2,3,-128']],
 [[4660,13330],['18,205,171,0'],['18,171,205,0'],['RangeError'],[undefined]]
 ];
 for(let i=0;i<3;i++){const logs=[];vm.runInNewContext(codes[i].code,{console:{log:(...args)=>logs.push(args)}});assert.deepEqual(logs,expected[i]);}
});
