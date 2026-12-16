import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {examples,expected} from './fixtures/day-07.mjs';
test('DAY-07 every example matches its expected output',()=>{
 assert.equal(examples.length,expected.length);
 for(const [i,code] of examples.entries()){
  const logs=[];const context=vm.createContext({console:{log:(...args)=>logs.push(args)}});
  vm.compileFunction(code,[],{parsingContext:context})();
  assert.deepEqual(logs,expected[i],'DAY-07 example '+(i+1));
 }
});
