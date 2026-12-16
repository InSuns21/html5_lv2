import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {formatValue} from '../src/playground/model.js';
import {examples} from './fixtures/lab-06.mjs';
function run(source){
 const logs=[];vm.runInNewContext(source,{console:{log:(...args)=>logs.push('log: '+args.map(formatValue).join(' '))}},{timeout:1000});return logs;
}
for(const {example,source} of examples)test(example.id+' matches complete expected log',()=>assert.deepEqual(run(source),example.expected.logLines));
test('LAB-06 edited closure loop and strict with rejection',()=>{
 const closure=examples.find(x=>x.example.id==='LAB-06-closures');
 assert.deepEqual(run(closure.source.replace('for (var i','for (let i')),closure.example.expected.alternatives.letLoop);
 const legacy=examples.find(x=>x.example.id==='LAB-06-legacy');
 assert.throws(()=>run('"use strict"; '+legacy.source),{name:'SyntaxError'});
});
