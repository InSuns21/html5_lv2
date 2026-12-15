import test from 'node:test';
import assert from 'node:assert/strict';
import {STORAGE_KEY,MAX_HISTORY,emptyHistory,recordEvent,findRecord,latest,weakRecords,summarize,parseHistory,createProgress} from '../src/progress/model.js';
const at='2026-12-15T23:00:00.000Z';
const lesson={kind:'lesson',id:'DAY-03',documentId:'DAY-03',value:true};
const cloze={kind:'cloze',id:'CHEAT-2.1.1-h1',documentId:'CHEAT-2.1.1',value:'weak'};
const question={kind:'question',id:'QUIZ-03-q1',documentId:'QUIZ-03',value:false};
const mock={kind:'mock',id:'MOCK-A',documentId:'MOCK-A',value:{correct:30,total:45}};
function memory(){const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};}
test('independent stable IDs, undo, weak revision, quiz and mock records',()=>{
 let d=emptyHistory();for(const e of [lesson,cloze,question,mock,{kind:'quiz',id:'QUIZ-03',documentId:'QUIZ-03',value:{correct:8,total:10}}])d=recordEvent(d,e,at);
 assert.equal(summarize(d,['DAY-03','DAY-04']).next,'DAY-04');
 assert.equal(weakRecords(d).length,2);assert.equal(latest(findRecord(d,'mock','MOCK-A')).value.correct,30);
 d=recordEvent(d,{...cloze,value:'known'},at);d=recordEvent(d,{...lesson,value:false},at);
 assert.equal(weakRecords(d).length,1);assert.equal(findRecord(d,'cloze',cloze.id).count,2);
 assert.equal(summarize(d,['DAY-03']).completed,0);
 assert.deepEqual(parseHistory(JSON.stringify(d)),d);
});
test('bounded review history and invalid imported data rejected',()=>{
 let d=emptyHistory();for(let i=0;i<MAX_HISTORY+3;i++)d=recordEvent(d,cloze,at);
 const r=findRecord(d,'cloze',cloze.id);assert.equal(r.history.length,MAX_HISTORY);assert.equal(r.count,MAX_HISTORY+3);
 for(const invalid of ['{}','{"version":2,"records":[]}',JSON.stringify({...d,records:[r,r]}),JSON.stringify({...d,records:[{...r,history:[{at,value:'fake'}]}]}),' '.repeat(1024*1024+1)])assert.throws(()=>parseHistory(invalid));
 assert.throws(()=>recordEvent(d,{...cloze,documentId:'CHEAT-2.1.2'},at));
 assert.throws(()=>recordEvent(d,{...mock,value:{correct:46,total:45}},at));
});
test('persistence, export/import, replacement, reset and independent theme data',()=>{
 const s=memory(),a=createProgress(()=>s),b=createProgress(()=>s);
 s.setItem('html5lv2.theme','dark');a.record(lesson,at);b.record(cloze,at);
 a.refresh();assert.equal(a.snapshot().records.length,2);
 const raw=a.exportJSON();assert.equal(raw,s.getItem(STORAGE_KEY));assert.throws(()=>a.importJSON('bad'));assert.equal(a.snapshot().records.length,2);
 a.reset();assert.equal(createProgress(()=>s).snapshot().records.length,0);
 a.importJSON(raw);assert.equal(createProgress(()=>s).snapshot().records.length,2);
 assert.equal(s.getItem('html5lv2.theme'),'dark');
});
test('unavailable storage is explicit; corrupt data is not overwritten',()=>{
 const denied=createProgress(()=>{throw new Error('denied');});denied.record(lesson,at);
 assert.equal(denied.status().mode,'session');assert.equal(denied.snapshot().records.length,1);
 const s=memory();s.setItem(STORAGE_KEY,'bad');const a=createProgress(()=>s);
 assert.equal(a.status().mode,'blocked');assert.throws(()=>a.record(lesson,at));assert.equal(s.getItem(STORAGE_KEY),'bad');
 a.importJSON(JSON.stringify(emptyHistory()));assert.equal(a.status().mode,'persistent');
});
