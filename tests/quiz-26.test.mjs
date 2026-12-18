import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {doc,expected,actualAnswer} from './fixtures/quiz-26.mjs';
import {gradeQuestion} from '../src/practice/model.js';
for(const q of doc.questions)test(q.id+' syntax and grading',()=>{
 if(q.code)new vm.Script(q.code);
 const answer=actualAnswer(q,expected[q.id]);
 if(q.kind==='short'){
  for(const a of q.acceptedAnswers)assert.equal(gradeQuestion(q,' '+a+' '),true);
  assert.equal(gradeQuestion(q,'play'),false);return;
 }
 assert.deepEqual(answer,q.correct);
 assert.equal(gradeQuestion(q,answer),true);
 for(const id of answer)assert.equal(gradeQuestion(q,answer.filter(x=>x!==id)),false);
 for(const o of q.options.filter(o=>!answer.includes(o.id)))assert.equal(gradeQuestion(q,[...answer,o.id]),false);
});

test('QUIZ-26 all binary examples execute in Node',async()=>{
 for(const q of doc.questions.filter(q=>q.code)){
  const logs=[];await new Function('console','return '+q.code)({log:(...args)=>logs.push(args.map(String).join(' '))});
  assert.deepEqual(logs,expected[q.id],q.id);
 }
});
