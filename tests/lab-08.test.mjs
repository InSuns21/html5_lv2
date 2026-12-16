import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {formatValue} from '../src/playground/model.js';
import {examples} from './fixtures/lab-08.mjs';
function run(source){
 const logs=[];vm.runInNewContext(source,{console:{log:(...args)=>logs.push('log: '+args.map(formatValue).join(' '))}},{timeout:1000});return logs;
}
for(const {example,source} of examples)test(example.id+' matches complete expected log',()=>assert.deepEqual(run(source),example.expected.logLines));
const edits=[["bindings","for (var j","for (let j","letLoop"],["spread","const copy = [...input];","const copy = input;","alias"],["arrow","() => this.n","function() { return this.n; }","ordinary"],["classes","this.n += 1","this.n += 2","larger"]];
for(const [slug,from,to,key] of edits)test('LAB-08 edited '+slug,()=>{
 const {example,source}=examples.find(x=>x.example.id==='LAB-08-'+slug);
 assert.notEqual(source.replace(from,to),source);
 assert.deepEqual(run(source.replace(from,to)),example.expected.alternatives[key]);
});
