import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {doc,expected,actualAnswer} from './fixtures/quiz-14.mjs';
import {gradeQuestion} from '../src/practice/model.js';
for(const q of doc.questions)test(q.id+' syntax, expected selection and deterministic grading',()=>{
 if(q.code)new vm.Script(q.code);
 const answer=actualAnswer(q,expected[q.id]);

 if(q.kind==='short'){
  assert.equal(gradeQuestion(q,answer),true);
  for(const a of q.acceptedAnswers)assert.equal(gradeQuestion(q,' '+a+' '),true);
  assert.equal(gradeQuestion(q,'wrong'),false);
 }else{
  assert.deepEqual(answer,q.correct);assert.equal(gradeQuestion(q,answer),true);
  for(const id of answer)assert.equal(gradeQuestion(q,answer.filter(x=>x!==id)),false);
  for(const o of q.options.filter(o=>!answer.includes(o.id)))assert.equal(gradeQuestion(q,[...answer,o.id]),false);
 }
});
