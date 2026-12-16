import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {examples,expected} from './fixtures/day-10.mjs';
for(const [i,source] of examples.entries())test('DAY-10 example '+(i+1)+' output',async()=>{
 const logs=[];
 await new Promise((resolve,reject)=>{
  const timeout=setTimeout(()=>reject(Error('missing log '+JSON.stringify(logs))),2000);
  const log=(...args)=>{logs.push(args);if(logs.length===expected[i].length){clearTimeout(timeout);setTimeout(resolve,20);}};
  try{vm.runInNewContext(source,{console:{log},setTimeout,clearTimeout,setInterval,clearInterval,queueMicrotask},{timeout:1000});}
  catch(e){clearTimeout(timeout);reject(e);}
 });
 assert.deepEqual(logs,expected[i]);
});
