import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync, readdirSync } from 'node:fs';
import {gradeQuestion,gradePractice} from '../src/practice/model.js';
const doc=JSON.parse(readFileSync(new URL('../content/mocks/D.json',import.meta.url),'utf8'));
const correct=q=>q.kind==='short'?q.acceptedAnswers[0]:q.correct;
test('MOCK-D distribution and distinct questions',()=>{
 assert.equal(doc.minutes,80);assert.equal(doc.questions.length,45);
 assert.equal(new Set(doc.questions.map(q=>q.id)).size,45);
 assert.deepEqual(Array.from({length:9},(_,i)=>doc.questions.filter(q=>q.scope[0].startsWith('2.'+(i+1)+'.')).length),[6,14,4,2,7,4,2,4,2]);
 assert.equal(new Set(doc.questions.map(q=>q.scope[0])).size,27);
 const existing=new Set(readdirSync(new URL('../content/questions/',import.meta.url)).filter(f=>f.endsWith('.json')).flatMap(f=>JSON.parse(readFileSync(new URL('../content/questions/'+f,import.meta.url),'utf8')).questions.map(q=>q.stem)));
 assert.ok(doc.questions.every(q=>!existing.has(q.stem)),'模試の設問文を日別問題から転載しない');
 const a=JSON.parse(readFileSync(new URL('../content/mocks/A.json',import.meta.url),'utf8'));
 const aStems=new Set(a.questions.map(q=>q.stem));assert.ok(doc.questions.every(q=>!aStems.has(q.stem)));
 const b=JSON.parse(readFileSync(new URL('../content/mocks/B.json',import.meta.url),'utf8'));
 const bStems=new Set(b.questions.map(q=>q.stem));assert.ok(doc.questions.every(q=>!bStems.has(q.stem)));
 const c=JSON.parse(readFileSync(new URL('../content/mocks/C.json',import.meta.url),'utf8'));
 const cStems=new Set(c.questions.map(q=>q.stem));assert.ok(doc.questions.every(q=>!cStems.has(q.stem)));
 assert.equal(new Set([...doc.scope,...a.scope,...b.scope,...c.scope]).size,28);
 assert.equal(doc.questions.filter(q=>q.code).length,17);
 const counts=Object.fromEntries(['a','b','c','d'].map(id=>[id,doc.questions.filter(q=>q.correct?.length===1&&q.correct[0]===id).length]));
 assert.ok(Math.max(...Object.values(counts))-Math.min(...Object.values(counts))<=1);
});
for(const q of doc.questions)test(q.id+' grading and rationale coverage',()=>{
 assert.equal(gradeQuestion(q,correct(q)),true);
 assert.equal(gradeQuestion(q,undefined),false);
 if(q.kind==='short'){
  for(const value of q.acceptedAnswers){assert.equal(gradeQuestion(q,value),true);assert.equal(gradeQuestion(q,' '+value+' '),true);}
  assert.equal(gradeQuestion(q,'(() => 12)()'),false);
 }else{
  assert.equal(Object.keys(q.rationales).length,q.options.length);
  for(let bits=0;bits<2**q.options.length;bits++){
   const subset=q.options.filter((_,i)=>bits&(1<<i)).map(o=>o.id);
   const expected=subset.length===q.correct.length&&q.correct.every(id=>subset.includes(id));
   assert.equal(gradeQuestion(q,subset),expected);
  }
 }
});
const jsIds=["MOCK-D-q01","MOCK-D-q02","MOCK-D-q03","MOCK-D-q04","MOCK-D-q06","MOCK-D-q31","MOCK-D-q33"];
for(const id of jsIds)test(id+' executes authored code in a fresh realm',()=>{
 const q=doc.questions.find(q=>q.id===id),logs=[];
 vm.runInNewContext(q.code,{Blob,console:{log:v=>logs.push(String(v))}},{timeout:1000});
 assert.equal(logs.length,1);
 if(q.kind==='short')assert.equal(gradeQuestion(q,logs[0]),true);
 else assert.deepEqual(q.options.filter(o=>o.text===logs[0]).map(o=>o.id),q.correct);
});
test('MOCK-D Promise.all result follows input order',async()=>{
 const q=doc.questions.find(q=>q.id==='MOCK-D-q05'),logs=[];
 vm.runInNewContext(q.code,{queueMicrotask,console:{log:v=>logs.push(String(v))}},{timeout:1000});
 await new Promise(resolve=>setImmediate(resolve));
 assert.equal(logs.length,1);
 assert.deepEqual(q.options.filter(o=>o.text===logs[0]).map(o=>o.id),q.correct);
});
test('MOCK-D entire answer sheet grading',()=>{
 const score=gradePractice(doc,new Map(doc.questions.map(q=>[q.id,correct(q)])));
 assert.deepEqual([score.correct,score.total,score.answered],[45,45,45]);
 assert.equal(gradePractice(doc,new Map()).correct,0);
});
