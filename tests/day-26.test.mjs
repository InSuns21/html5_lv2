import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {doc,examples,expected} from './fixtures/day-26.mjs';
test('DAY-26 syntax and scope detail coverage',()=>{
 assert.equal(examples.length,expected.length);
 assert.equal(new Set(doc.sections.map(s=>s.id)).size,doc.sections.length);
 for(const source of examples)new vm.Script(source);
 const details=new Set(doc.sections.flatMap(s=>s.blocks.flatMap(b=>b.scopeDetailIds||[])));
 for(const id of ['views','endian','blob-url'])assert.ok(details.has('2.5.4-'+id));
});
test('DAY-26 numeric views and Blob snapshot produce expected results',async()=>{
 for(const [i,source] of examples.slice(0,5).entries()){
  const logs=[];await new Function('console','return '+source)({log:(...args)=>logs.push(args.map(String).join(' '))});
  assert.deepEqual(logs,expected[i], 'example '+(i+1));
 }
});
