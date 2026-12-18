import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {webcrypto,createHash} from 'node:crypto';
import {doc,examples,digest,expected} from './fixtures/day-35.mjs';
test('DAY-35 syntax, scope, source links and expected cases',()=>{
 assert.equal(examples.length,2);
 for(const source of examples)new vm.Script(source);
 const ids=new Set(doc.sections.flatMap(s=>s.blocks.flatMap(b=>b.scopeDetailIds||[])));
 for(const id of ['2.9.2-mixed','2.9.2-secure'])assert.ok(ids.has(id));
 assert.equal(createHash('sha256').update('abc').digest('hex'),digest);
});
test('DAY-35 digest and unavailable branch independently checked with Node WebCrypto',async()=>{
 for(const isSecureContext of [true,false]){
  const logs=[];const crypto=isSecureContext?webcrypto:{getRandomValues(){}};
  await vm.runInNewContext(examples[1],{window:{isSecureContext},crypto,TextEncoder,console:{log:(...args)=>logs.push(args.map(String).join(' '))}});
  assert.deepEqual(logs,expected[isSecureContext?'https':'http'][1]);
 }
});
