import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {doc,expected,actualAnswer,pureIds} from './fixtures/quiz-01.mjs';
import {gradeQuestion} from '../src/practice/model.js';
test('QUIZ-01 covers all 28 official subtopics',()=>{
 const coverage=JSON.parse(readFileSync(new URL('../plan/coverage.json',import.meta.url),'utf8'));
 assert.equal(doc.questions.length,30);assert.equal(new Set(doc.questions.map(q=>q.id)).size,30);
 assert.deepEqual([...new Set(doc.questions.flatMap(q=>q.scope))].sort(),coverage.items.map(s=>s.id).sort());
 assert.equal(Object.keys(expected).length,doc.questions.filter(q=>q.code).length);
});
for(const q of doc.questions)test(q.id+' independent answer and exact grading',()=>{
 if(q.code)new vm.Script(q.code);
 let logs=expected[q.id];
 if(pureIds.has(q.id)){logs=[];vm.runInNewContext(q.code,{URL,Blob,console:{log:(...v)=>logs.push(v.map(String).join(' '))}},{timeout:1000});assert.deepEqual(logs,expected[q.id]);}
 const answer=actualAnswer(q,logs);
 if(q.kind==='short'){assert.equal(gradeQuestion(q,answer),true);for(const a of q.acceptedAnswers)assert.equal(gradeQuestion(q,' '+a+' '),true);assert.equal(gradeQuestion(q,'incorrect'),false);return;}
 assert.deepEqual(answer,q.correct);assert.equal(gradeQuestion(q,answer),true);
 for(const id of answer)assert.equal(gradeQuestion(q,answer.filter(x=>x!==id)),false);
 for(const o of q.options.filter(o=>!answer.includes(o.id)))assert.equal(gradeQuestion(q,[...answer,o.id]),false);
});
