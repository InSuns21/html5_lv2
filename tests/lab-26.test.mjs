import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {formatValue} from '../src/playground/model.js';
import {examples,edits} from './fixtures/lab-26.mjs';
async function run(source,expected){
 const logs=[];
 const result=vm.runInNewContext(source,{Blob,URL,console:{log:(...args)=>logs.push('log: '+args.map(formatValue).join(' '))}},{timeout:1000});
 await result;
 assert.deepEqual(logs,expected);
}
for(const {example,source} of examples)test(example.id+' fixed logs',()=>run(source,example.expected.logLines));
for(const [slug,from,to,key] of edits)test('LAB-26 edited '+slug,async()=>{
 const {example,source}=examples.find(x=>x.example.id==='LAB-26-'+slug);
 const edited=source.replace(from,to);assert.notEqual(edited,source);
 await run(edited,example.expected.alternatives[key]);
});
