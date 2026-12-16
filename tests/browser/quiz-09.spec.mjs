import {test,expect} from '@playwright/test';
import {doc,expected,actualAnswer} from '../fixtures/quiz-09.mjs';
test('QUIZ-09 Chromium async execution and real grading UI',async({page})=>{
 await page.goto('/#quiz-09');
 await expect(page.getByRole('heading',{level:1})).toContainText('QUIZ-09');
 const first=page.locator('#'+doc.questions[0].id);
 await first.getByText('正答・解説',{exact:true}).click();
 await expect(first.getByText(doc.questions[0].rationales.a,{exact:true})).toBeVisible();
 await first.getByLabel(doc.questions[0].options[0].text,{exact:true}).check();
 await first.getByRole('button',{name:'採点する'}).click();
 await expect(first.getByText('不正解',{exact:true})).toBeVisible();
 for(const q of doc.questions){
  const section=page.locator('#'+q.id);
  expect(await section.locator('pre code').textContent()).toBe(q.code);
  const logs=await page.evaluate(({code,count})=>new Promise((resolve,reject)=>{
   const logs=[],active=new Set();
   const clear=id=>{clearTimeout(id);clearInterval(id);active.delete(id);};
   const later=(fn,ms)=>{const id=setTimeout(()=>{active.delete(id);fn();},ms);active.add(id);return id;};
   const every=(fn,ms)=>{const id=setInterval(fn,ms);active.add(id);return id;};
   const cleanup=()=>{for(const id of active)clear(id);};
   const watchdog=setTimeout(()=>{cleanup();reject(Error('missing logs '+JSON.stringify(logs)));},2000);
   const log=v=>{logs.push(String(v));if(logs.length===count){clearTimeout(watchdog);setTimeout(()=>{cleanup();resolve(logs);},30);}};
   try{new Function('console','setTimeout','clearTimeout','setInterval','clearInterval',code)({log},later,clear,every,clear);}catch(e){clearTimeout(watchdog);cleanup();reject(e);}
  }),{code:q.code,count:expected[q.id].length});
  expect(logs,q.id).toEqual(expected[q.id]);
  const answer=actualAnswer(q,logs);
  if(q.kind==='short'){
   expect(q.acceptedAnswers).toContain(answer);
   await section.getByRole('textbox',{name:'解答'}).fill(answer);
  }else{
   expect(answer).toEqual(q.correct);
   if(q.kind==='multiple')for(const o of q.options)await section.getByLabel(o.text,{exact:true}).setChecked(answer.includes(o.id));
   else await section.getByLabel(q.options.find(o=>o.id===answer[0]).text,{exact:true}).check();
  }
  await section.getByRole('button',{name:'採点する'}).click();
  await expect(section.getByText('正解',{exact:true})).toBeVisible();
 }
 await expect(page.getByText('採点済 15 / 15 問 — 15 / 15 問正解（100%）',{exact:true})).toBeVisible();
 await page.getByRole('button',{name:'今回の演習結果を保存'}).click();
 const history=await page.evaluate(()=>JSON.parse(localStorage.getItem('html5lv2.progress.v1')));
 expect(history.records.filter(r=>r.kind==='question'&&r.documentId==='QUIZ-09')).toHaveLength(15);
 expect(history.records.find(r=>r.kind==='quiz'&&r.id==='QUIZ-09').history.at(-1).value).toEqual({correct:15,total:15});
 for(const width of [360,1280]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}
 await first.getByRole('link',{name:'関連するコード実験'}).click();
 await expect(page.getByRole('heading',{level:1})).toContainText('LAB-09');
});
test('public QUIZ-09 renders and grades',async({page})=>{
 await page.goto('http://127.0.0.1:4174/html5_lv2/#quiz-09');
 const q=doc.questions[0],section=page.locator('#'+q.id);
 await expect(section.locator('pre code')).toHaveText(q.code);
 await section.getByLabel(q.options.find(o=>o.id===q.correct[0]).text,{exact:true}).check();
 await section.getByRole('button',{name:'採点する'}).click();
 await expect(section.getByText('正解',{exact:true})).toBeVisible();
});
