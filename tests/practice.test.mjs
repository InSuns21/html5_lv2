import test from 'node:test';
import assert from 'node:assert/strict';
import {gradeQuestion,gradePractice,normalizeAnswer,remainingSeconds,formatSeconds,practiceEvents} from '../src/practice/model.js';
import {createProgress} from '../src/progress/model.js';
const single={id:'MOCK-A-q1',kind:'single',correct:['a'],scope:['2.1.1']};
const multiple={id:'MOCK-A-q2',kind:'multiple',correct:['a','c'],scope:['2.1.1','2.1.2']};
const short={id:'MOCK-A-q3',kind:'short',acceptedAnswers:['NaN','not a number'],normalization:'trim',scope:['2.1.2']};
test('exact multiple selection and unanswered values',()=>{
 assert.equal(gradeQuestion(single,['a']),true);assert.equal(gradeQuestion(single,['a','c']),false);
 for(const a of [['a'],['a','a'],['a','c','x'],[],undefined])assert.equal(gradeQuestion(multiple,a),false);
 assert.equal(gradeQuestion(multiple,['c','a']),true);
});
test('short answer normalization preserves case and does not run code',()=>{
 assert.equal(gradeQuestion(short,' NaN '),true);assert.equal(gradeQuestion(short,'nan'),false);
 assert.equal(gradeQuestion(short,'not a number'),true);assert.equal(gradeQuestion(short,'(()=>{throw 1})()'),false);
 assert.equal(normalizeAnswer(' Ａ ','nfkc-trim'),'A');assert.equal(normalizeAnswer(' A ','exact'),' A ');
 assert.throws(()=>normalizeAnswer('x','anything'));
});
test('mock grades unanswered as wrong and multi-scope counts',()=>{
 const doc={id:'MOCK-A',kind:'mock',questions:[single,multiple,short]};
 const s=gradePractice(doc,new Map([[single.id,['a']],[multiple.id,['a']]]));
 assert.deepEqual([s.correct,s.total,s.answered],[1,3,2]);
 assert.deepEqual(s.groups,[{scope:'2.1.1',correct:1,total:2},{scope:'2.1.2',correct:0,total:2}]);
 const store=createProgress(()=>({getItem:()=>null,setItem:()=>{}}));store.recordMany(practiceEvents(doc,s));
 assert.equal(store.snapshot().records.length,4);
});
test('time left uses deadline rather than counting intervals',()=>{
 assert.equal(remainingSeconds(10000,1),10);assert.equal(remainingSeconds(10000,10001),0);assert.equal(formatSeconds(4800),'80:00');
});
test('batch validation does not persist a partial result',()=>{
 let raw=null;const store=createProgress(()=>({getItem:()=>raw,setItem:(k,v)=>{raw=v;}}));
 assert.throws(()=>store.recordMany([{kind:'question',id:'q1',documentId:'QUIZ-01',value:true},{kind:'quiz',id:'QUIZ-01',documentId:'QUIZ-01',value:{correct:3,total:2}}]));
 assert.equal(raw,null);assert.equal(store.snapshot().records.length,0);
});
