import {test,expect} from '@playwright/test';
import {doc,expected,actualAnswer} from '../fixtures/quiz-17.mjs';
import {startFixtures} from '../../fixtures/server.mjs';
test('QUIZ-17 real URL and History code, grading, progress and layout',async({page,context})=>{
 const f=await startFixtures({portA:0,portB:0});
 try{
 await page.goto('/#quiz-17');await expect(page.getByRole('heading',{level:1})).toContainText('QUIZ-17');
 const first=page.locator('#'+doc.questions[0].id);
 await first.getByText('正答・解説',{exact:true}).click();
 await expect(first.getByText(doc.questions[0].rationales.b,{exact:true})).toBeVisible();
 await first.getByLabel(doc.questions[0].options[1].text,{exact:true}).check();
 await first.getByRole('button',{name:'採点する'}).click();await expect(first.getByText('不正解',{exact:true})).toBeVisible();
 for(const q of doc.questions){
  const section=page.locator('#'+q.id);let logs=[];
  if(q.code){
   expect(await section.locator('pre code').textContent()).toBe(q.code);
   const lab=await context.newPage();
   try{
    await lab.goto(f.originA+'/#initial');await lab.getByRole('heading').click();
    await lab.evaluate(code=>{window.quiz17Logs=[];const output=window.quiz17Logs;new Function('console',code)({log:v=>output.push(String(v))});},q.code);
    await expect.poll(()=>lab.evaluate(()=>window.quiz17Logs)).toEqual(expected[q.id]);
    if(q.id.endsWith('08')){await lab.waitForTimeout(100);expect(await lab.evaluate(()=>window.quiz17Logs)).toEqual(expected[q.id]);}
    logs=await lab.evaluate(()=>window.quiz17Logs);
   }finally{await lab.close();}
  }
  const answer=actualAnswer(q,logs);
  if(q.kind==='short'){expect(q.acceptedAnswers).toContain(answer);await section.getByRole('textbox',{name:'解答'}).fill(answer);}
  else{expect(answer).toEqual(q.correct);if(q.kind==='multiple')for(const o of q.options)await section.getByLabel(o.text,{exact:true}).setChecked(answer.includes(o.id));else await section.getByLabel(q.options.find(o=>o.id===answer[0]).text,{exact:true}).check();}
  await section.getByRole('button',{name:'採点する'}).click();await expect(section.getByText('正解',{exact:true})).toBeVisible();
 }
 const n=doc.questions.length;
 await expect(page.getByText('採点済 '+n+' / '+n+' 問 — '+n+' / '+n+' 問正解（100%）',{exact:true})).toBeVisible();
 await page.getByRole('button',{name:'今回の演習結果を保存'}).click();
 const history=await page.evaluate(()=>JSON.parse(localStorage.getItem('html5lv2.progress.v1')));
 expect(history.records.filter(r=>r.kind==='question'&&r.documentId==='QUIZ-17')).toHaveLength(n);
 expect(history.records.find(r=>r.kind==='quiz'&&r.id==='QUIZ-17').history.at(-1).value).toEqual({correct:n,total:n});
 for(const width of [360,1280]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}
 }finally{await f.close();}
});
test('public QUIZ-17 renders and grades',async({page})=>{
 await page.goto('http://127.0.0.1:4174/html5_lv2/#quiz-17');
 const q=doc.questions[0],section=page.locator('#'+q.id);
 await expect(section.locator('pre code')).toHaveText(q.code);
 await section.getByLabel(q.options.find(o=>o.id===q.correct[0]).text,{exact:true}).check();
 await section.getByRole('button',{name:'採点する'}).click();await expect(section.getByText('正解',{exact:true})).toBeVisible();
});
