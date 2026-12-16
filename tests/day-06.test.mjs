import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {examples,expected} from './fixtures/day-06.mjs';
test('DAY-06 predictions agree with independent execution',()=>{
 assert.equal(examples.length,expected.length);
 for(const [i,code] of examples.entries()){
  const logs=[];vm.runInNewContext('(function(){\\n'+code+'\\n})()'.replaceAll('\\n','\n'),{console:{log:(...args)=>logs.push(args)}},{timeout:1000});
  assert.deepEqual(logs,expected[i],'DAY-06 example '+(i+1));
 }
});
