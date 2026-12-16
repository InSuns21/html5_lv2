import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {examples} from './fixtures/lab-09.mjs';
import {formatValue} from '../src/playground/model.js';
for(const {example,source} of examples){
 test(example.id+' fixed source logs',async()=>{
  const logs=[],timers=new Set();
  try{
   await new Promise((resolve,reject)=>{
    const watchdog=setTimeout(()=>reject(Error('Missing logs: '+JSON.stringify(logs))),2000);
    timers.add(watchdog);
    function log(...args){
     logs.push('log: '+args.map(formatValue).join(' '));
     if(logs.length===example.expected.logLines.length){
      clearTimeout(watchdog);timers.add(setTimeout(resolve,30));
     }
    }
    const timeout=(fn,ms)=>{const id=setTimeout(fn,ms);timers.add(id);return id};
    const interval=(fn,ms)=>{const id=setInterval(fn,ms);timers.add(id);return id};
    try{vm.runInNewContext(source,{console:{log},setTimeout:timeout,clearTimeout,setInterval:interval,clearInterval,queueMicrotask},{timeout:1000})}
    catch(error){clearTimeout(watchdog);reject(error)}
   });
   assert.deepEqual(logs,example.expected.logLines);
  }finally{for(const id of timers){clearTimeout(id);clearInterval(id)}}
 });
}
