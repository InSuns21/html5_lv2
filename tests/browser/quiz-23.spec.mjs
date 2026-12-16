import {test,expect} from '@playwright/test';
import {doc,expected,known,actualAnswer} from '../fixtures/quiz-23.mjs';
import {startStorageLab} from '../../content/labs/23/server.mjs';
let lab;
test.beforeAll(async()=>{lab=await startStorageLab({portA:0,portB:0});});
test.afterAll(async()=>{await lab?.close();});
test('QUIZ-23 browser code, deterministic grading and progress',async({page,context})=>{
 await page.goto('/#quiz-23');await expect(page.getByRole('heading',{level:1})).toContainText('QUIZ-23');
 const isolated=await context.newPage();await isolated.goto(lab.originA);
 const first=page.locator('#'+doc.questions[0].id);
 await first.getByText('正答・解説',{exact:true}).click();await expect(first.getByText(doc.questions[0].rationales.a,{exact:true})).toBeVisible();
 await first.getByLabel(doc.questions[0].options[0].text,{exact:true}).check();await first.getByRole('button',{name:'採点する'}).click();await expect(first.getByText('不正解',{exact:true})).toBeVisible();
 for(const q of doc.questions){
  const section=page.locator('#'+q.id);let answer=known[q.id];
  if(q.code){
   expect(await section.locator('pre code').textContent()).toBe(q.code);
   const logs=await isolated.evaluate(code=>{localStorage.clear();sessionStorage.clear();const logs=[];new Function('console',code)({log:v=>logs.push(String(v))});return logs;},q.code);
   expect(logs,q.id).toEqual(expected[q.id]);answer=actualAnswer(q,logs);
  }
  if(q.kind==='short'){expect(q.acceptedAnswers).toContain(answer);await section.getByRole('textbox',{name:'解答'}).fill(answer);}
  else{expect(answer).toEqual(q.correct);if(q.kind==='multiple')for(const o of q.options)await section.getByLabel(o.text,{exact:true}).setChecked(answer.includes(o.id));else await section.getByLabel(q.options.find(o=>o.id===answer[0]).text,{exact:true}).check();}
  await section.getByRole('button',{name:'採点する'}).click();await expect(section.getByText('正解',{exact:true})).toBeVisible();
 }
 await isolated.close();
 await expect(page.getByText('採点済 15 / 15 問 — 15 / 15 問正解（100%）',{exact:true})).toBeVisible();await page.getByRole('button',{name:'今回の演習結果を保存'}).click();
 const history=await page.evaluate(()=>JSON.parse(localStorage.getItem('html5lv2.progress.v1')));
 expect(history.records.filter(r=>r.kind==='question'&&r.documentId==='QUIZ-23')).toHaveLength(15);
 expect(history.records.find(r=>r.kind==='quiz'&&r.id==='QUIZ-23').history.at(-1).value).toEqual({correct:15,total:15});
 for(const width of [360,1280]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}
 await first.getByRole('link',{name:'関連するコード実験'}).click();await expect(page.getByRole('heading',{level:1})).toContainText('LAB-23');
});
test('QUIZ-23 real event scenarios q11 and q12',async({context})=>{
 const a=await context.newPage(),b=await context.newPage(),c=await context.newPage();await a.goto(lab.originA);await b.goto(lab.originA);await c.goto(lab.originB);
 for(const p of [a,b,c])await p.evaluate(()=>{window.qEvents=[];addEventListener('storage',e=>window.qEvents.push([e.oldValue,e.newValue]));});
 await a.evaluate(()=>{localStorage.setItem('q','1');localStorage.setItem('q','1');localStorage.setItem('q','2');localStorage.removeItem('q');});
 await expect.poll(()=>b.evaluate(()=>window.qEvents)).toEqual([[null,'1'],['1','2'],['2',null]]);
 expect(await a.evaluate(()=>window.qEvents)).toEqual([]);expect(await c.evaluate(()=>window.qEvents)).toEqual([]);
});
test('public QUIZ-23 displays and grades without storage experiment execution',async({page})=>{
 await page.goto('http://127.0.0.1:4174/html5_lv2/#quiz-23');const q=doc.questions[0],section=page.locator('#'+q.id);
 await expect(section.locator('pre code')).toHaveText(q.code);await section.getByLabel(q.options.find(o=>o.id===q.correct[0]).text,{exact:true}).check();await section.getByRole('button',{name:'採点する'}).click();await expect(section.getByText('正解',{exact:true})).toBeVisible();
});
