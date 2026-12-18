import {test,expect} from '@playwright/test';
import {doc,expected,actualAnswer} from '../fixtures/quiz-24.mjs';
import {startFixtures} from '../../fixtures/server.mjs';
let f;
test.beforeAll(async()=>{f=await startFixtures({portA:0,portB:0});});
test.afterAll(async()=>{await f?.close();});
test('QUIZ-24 actual IndexedDB code, grading, progress and layout',async({page,context})=>{
 await page.goto('/#quiz-24');await expect(page.getByRole('heading',{level:1})).toContainText('QUIZ-24');
 const first=page.locator('#'+doc.questions[0].id);
 await first.getByText('正答・解説',{exact:true}).click();
 await expect(first.getByText(doc.questions[0].rationales.a,{exact:true})).toBeVisible();
 await first.getByLabel(doc.questions[0].options[1].text,{exact:true}).check();
 await first.getByRole('button',{name:'採点する'}).click();await expect(first.getByText('不正解',{exact:true})).toBeVisible();
 for(const q of doc.questions){
  const section=page.locator('#'+q.id),logs=[];
  if(q.code){
   expect(await section.locator('pre code').textContent()).toBe(q.code);
   const lab=await context.newPage(),errors=[];
   try{
    await lab.goto(f.originA);
    lab.on('console',m=>{if(m.type()==='log')logs.push(m.text());});
    lab.on('pageerror',e=>errors.push(e.message));
    await lab.evaluate(code=>new Function('return '+code)(),q.code);
    expect(await lab.evaluate(async()=> (await indexedDB.databases()).filter(d=>d.name.startsWith('quiz24-')))).toEqual([]);
    await expect.poll(()=>logs).toEqual(expected[q.id]);expect(errors).toEqual([]);
   }finally{await lab.close();}
  }
  const answer=actualAnswer(q,logs);
  if(q.kind==='short'){
   expect(q.acceptedAnswers).toContain(answer);await section.getByRole('textbox',{name:'解答'}).fill(answer);
  }else{
   expect(answer).toEqual(q.correct);
   if(q.kind==='multiple')for(const o of q.options)await section.getByLabel(o.text,{exact:true}).setChecked(answer.includes(o.id));
   else await section.getByLabel(q.options.find(o=>o.id===answer[0]).text,{exact:true}).check();
  }
  await section.getByRole('button',{name:'採点する'}).click();await expect(section.getByText('正解',{exact:true})).toBeVisible();
 }
 const n=doc.questions.length;
 await expect(page.getByText('採点済 '+n+' / '+n+' 問 — '+n+' / '+n+' 問正解（100%）',{exact:true})).toBeVisible();
 await page.getByRole('button',{name:'今回の演習結果を保存'}).click();
 const h=await page.evaluate(()=>JSON.parse(localStorage.getItem('html5lv2.progress.v1')));
 expect(h.records.filter(r=>r.kind==='question'&&r.documentId==='QUIZ-24')).toHaveLength(n);
 expect(h.records.find(r=>r.kind==='quiz'&&r.id==='QUIZ-24').history.at(-1).value).toEqual({correct:n,total:n});
 for(const width of [360,1280]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}
});
test('public QUIZ-24 renders code and grades',async({page})=>{
 await page.goto('http://127.0.0.1:4174/html5_lv2/#quiz-24');
 const q=doc.questions.find(q=>q.code),section=page.locator('#'+q.id);
 await expect(section.locator('pre code')).toHaveText(q.code);
 await section.getByLabel(q.options.find(o=>o.id===q.correct[0]).text,{exact:true}).check();
 await section.getByRole('button',{name:'採点する'}).click();await expect(section.getByText('正解',{exact:true})).toBeVisible();
});
