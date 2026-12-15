import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeSource,isLoopback,isRunnerEvent,formatValue,LIMITS} from '../src/playground/model.js';
test('execution is restricted to exact loopback origins',()=>{
 for(const origin of ['http://127.0.0.1:4173','http://localhost:4173','http://[::1]:4173'])assert.equal(isLoopback(origin),true);
 for(const origin of ['https://example.com','https://localhost.example.com','null','http://127.0.0.1:4173/path','file://localhost'])assert.equal(isLoopback(origin),false);
});
test('source schema is allowlisted and bounded',()=>{
 assert.deepEqual(normalizeSource('worker',{js:'console.log(1)'}),{js:'console.log(1)',html:'',css:''});
 assert.throws(()=>normalizeSource('worker',{js:'x',html:'<p>x</p>'}));
 assert.throws(()=>normalizeSource('iframe',{js:'x',other:'y'}));
 assert.throws(()=>normalizeSource('worker',{js:'x'.repeat(LIMITS.source+1)}));
 assert.throws(()=>normalizeSource('legacy',{js:'x'}));
});
test('only bounded, matching runner events are accepted',()=>{
 const good={runId:'a',kind:'log',text:'ok'};
 assert.equal(isRunnerEvent(good,'a'),true);
 for(const bad of [{...good,runId:'b'},{...good,kind:'start'},{...good,text:{}},{...good,text:'x'.repeat(LIMITS.line+1)},{...good,extra:true},null])assert.equal(isRunnerEvent(bad,'a'),false);
});
test('log formatting handles special values, cycles, accessors and caps',()=>{
 const obj={a:NaN,b:undefined};obj.self=obj;
 assert.equal(formatValue(-0),'-0');assert.equal(formatValue(1n),'1n');assert.equal(formatValue('x'),'"x"');
 assert.match(formatValue(obj),/NaN/);assert.match(formatValue(obj),/undefined/);assert.match(formatValue(obj),/Circular/);
 const accessor={get x(){throw new Error('must not invoke');}};
 assert.match(formatValue(accessor),/Accessor/);
 assert.ok(formatValue('x'.repeat(10000)).length<=513);
});

test('source limit counts UTF-8 bytes and event keys must be own properties',()=>{
 assert.equal(normalizeSource('worker',{js:'x'.repeat(LIMITS.source)}).js.length,LIMITS.source);
 assert.throws(()=>normalizeSource('worker',{js:'あ'.repeat(21846)}));
 assert.equal(isRunnerEvent(Object.assign(Object.create({runId:'a'}),{kind:'log',text:'ok',extra:1}),'a'),false);
});
