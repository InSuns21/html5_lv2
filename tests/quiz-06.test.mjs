import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {doc,conceptualExpected} from './fixtures/quiz-06.mjs';
import {gradeQuestion} from '../src/practice/model.js';
for(const q of doc.questions)test(q.id+' answer and grading',()=>{
 if(q.code){
  const logs=[];const context=vm.createContext({console:{log:v=>logs.push(v)}});
  vm.compileFunction(q.code,[],{parsingContext:context})();
  assert.equal(logs.length,1);
  if(q.kind==='short'){
   assert.equal(gradeQuestion(q,String(logs[0])),true);
   assert.equal(gradeQuestion(q,' '+String(logs[0])+' '),true);
   assert.equal(gradeQuestion(q,'0'),false);
  }else{
   const ids=q.options.filter(o=>o.text===logs[0]).map(o=>o.id);
   assert.deepEqual(ids,q.correct);assert.equal(gradeQuestion(q,ids),true);
   for(const o of q.options.filter(o=>!ids.includes(o.id)))assert.equal(gradeQuestion(q,[o.id]),false);
  }
 }else{
  const ids=conceptualExpected[q.id];assert.ok(ids);assert.deepEqual(q.correct,ids);assert.equal(gradeQuestion(q,ids),true);
  for(const o of q.options)assert.equal(gradeQuestion(q,ids.includes(o.id)?ids.filter(x=>x!==o.id):[...ids,o.id]),false);
 }
});
