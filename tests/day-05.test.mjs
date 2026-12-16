import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {examples,expected} from './fixtures/day-05.mjs';
test('DAY-05 authored code examples match all predicted values',()=>{
 assert.equal(examples.length,expected.length);
 for(const [i,code] of examples.entries()){
  const logs=[];vm.runInNewContext(code,{console:{log:(...args)=>logs.push(args)}},{timeout:1000});
  assert.deepEqual(logs,expected[i],'DAY-05 code example '+(i+1));
 }
});
