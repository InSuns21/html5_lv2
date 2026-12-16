import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {formatValue} from '../src/playground/model.js';
import {examples} from './fixtures/lab-02.mjs';
for(const {example,source} of examples)test(example.id+' fixed source produces the complete expected log',()=>{
 const logs=[];vm.runInNewContext(source,{console:{log:(...args)=>logs.push('log: '+args.map(formatValue).join(' '))}},{timeout:1000});
 assert.deepEqual(logs,example.expected.logLines);
});
