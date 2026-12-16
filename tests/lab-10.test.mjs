import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {formatValue} from '../src/playground/model.js';
import {examples} from './fixtures/lab-10.mjs';
async function run(source,expected){
 const logs=[];
 await new Promise((resolve,reject)=>{
  const watchdog=setTimeout(()=>reject(Error('Missing logs: '+JSON.stringify(logs))),2000);
  function log(...args){logs.push('log: '+args.map(formatValue).join(' '));if(logs.length===expected.length){clearTimeout(watchdog);setTimeout(resolve,20)}}
  try{vm.runInNewContext(source,{console:{log}},{timeout:1000})}
  catch(error){clearTimeout(watchdog);reject(error)}
 });
 assert.deepEqual(logs,expected);
}
for(const {example,source} of examples)test(example.id+' fixed logs',()=>run(source,example.expected.logLines));
const edits=[["await","const value = await 7;","const value = 7;","sync"],["catch","return await Promise.reject","return Promise.reject","direct"],["concurrency","const a = await start","const a = start","parallel"],["all","finishB(\"B\");\nfinishA(\"A\");","finishA(\"A\");\nfinishB(\"B\");","reverse"]];
for(const [slug,from,to,key] of edits)test('LAB-10 edited '+slug,async()=>{
 const {example,source}=examples.find(x=>x.example.id==='LAB-10-'+slug);
 const edited=source.replace(from,to);assert.notEqual(edited,source);
 await run(edited,example.expected.alternatives[key]);
});
