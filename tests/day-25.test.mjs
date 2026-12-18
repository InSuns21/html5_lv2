import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {doc,examples,expected} from './fixtures/day-25.mjs';
test('DAY-25 syntax, legacy distinction and scope coverage',()=>{
 assert.equal(examples.length,expected.length);
 assert.equal(new Set(doc.sections.map(s=>s.id)).size,doc.sections.length);
 for(const source of examples)new vm.Script(source);
 const details=new Set(doc.sections.flatMap(s=>s.blocks.flatMap(b=>b.scopeDetailIds||[])));
 for(const id of ['selection','blob','reader'])assert.ok(details.has('2.5.3-'+id));
 const legacy=doc.sections.flatMap(s=>s.blocks).find(b=>b.type==='note'&&b.text.includes('Blob.close()'));
 assert.ok(legacy.text.includes('lastModifiedDate')&&legacy.sourceIds.includes('file-2013'));
});
test('DAY-25 Blob and File example has matching Node byte semantics',async()=>{
 const logs=[];
 await new Function('console','return '+examples[1])({log:(...args)=>logs.push(args.map(String).join(' '))});
 assert.deepEqual(logs,expected[1]);
});
