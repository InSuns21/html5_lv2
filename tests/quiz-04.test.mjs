import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {doc} from './fixtures/quiz-04.mjs';
import {gradeQuestion} from '../src/practice/model.js';
for(const q of doc.questions)test(q.id+' agrees with JS evaluation and grading',()=>{
 if(q.kind==='multiple'){
  const correct=q.options.filter(o=>vm.runInNewContext('"use strict"; ('+o.text+')',{}, {timeout:1000})===true).map(o=>o.id);
  assert.deepEqual(correct,q.correct);assert.equal(gradeQuestion(q,correct),true);
  for(const o of q.options)assert.equal(gradeQuestion(q,correct.includes(o.id)?correct.filter(x=>x!==o.id):[...correct,o.id]),false);
 }else{
  const logs=[];vm.runInNewContext(q.code,{console:{log:v=>logs.push(v)}},{timeout:1000});assert.equal(logs.length,1);
  if(q.kind==='short'){assert.equal(gradeQuestion(q,String(logs[0])),true);assert.equal(gradeQuestion(q,' '+String(logs[0])+' '),true);assert.equal(gradeQuestion(q,'0'),false);}
  else{const actual=q.options.filter(o=>o.text===logs[0]).map(o=>o.id);assert.deepEqual(actual,q.correct);assert.equal(gradeQuestion(q,actual),true);for(const o of q.options.filter(o=>!actual.includes(o.id)))assert.equal(gradeQuestion(q,[o.id]),false);}
 }
});
