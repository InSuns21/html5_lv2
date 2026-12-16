import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {doc,expected,actualAnswer} from './fixtures/quiz-10.mjs';
import {gradeQuestion} from '../src/practice/model.js';
for(const q of doc.questions)test(q.id+' fixed snippet and grading',async()=>{
 const logs=[];
 const active=new Set();
 const timeoutFn=(fn,ms)=>{const id=setTimeout(()=>{active.delete(id);fn();},ms);active.add(id);return id;};
 const intervalFn=(fn,ms)=>{const id=setInterval(fn,ms);active.add(id);return id;};
 const clear=id=>{clearTimeout(id);clearInterval(id);active.delete(id);};
 try{
  await new Promise((resolve,reject)=>{
   const watchdog=setTimeout(()=>reject(Error('missing logs '+JSON.stringify(logs))),2000);
   const log=v=>{logs.push(String(v));if(logs.length===expected[q.id].length){clearTimeout(watchdog);setTimeout(resolve,30);}};
   try{vm.runInNewContext(q.code,{console:{log},setTimeout:timeoutFn,clearTimeout:clear,setInterval:intervalFn,clearInterval:clear,queueMicrotask},{timeout:1000});}
   catch(e){clearTimeout(watchdog);reject(e);}
  });
  assert.deepEqual(logs,expected[q.id]);
  const answer=actualAnswer(q,logs);
  if(q.kind==='short'){
   assert.equal(gradeQuestion(q,answer),true);
   for(const a of q.acceptedAnswers)assert.equal(gradeQuestion(q,' '+a+' '),true);
   assert.equal(gradeQuestion(q,answer.replace(/[0-9]/g,c=>String.fromCharCode(c.charCodeAt(0)+0xFEE0))),true);
   assert.equal(gradeQuestion(q,'wrong'),false);
  }else{
   assert.deepEqual(answer,q.correct);assert.equal(gradeQuestion(q,answer),true);
   for(const id of answer)assert.equal(gradeQuestion(q,answer.filter(x=>x!==id)),false);
   for(const o of q.options.filter(o=>!answer.includes(o.id)))assert.equal(gradeQuestion(q,[...answer,o.id]),false);
  }
 }finally{for(const id of active)clear(id);}
});
