import {test,expect} from '@playwright/test';
import {doc,predicates} from '../fixtures/quiz-03.mjs';
test('QUIZ-03 all actual questions agree with Chromium and real grading UI',async({page})=>{
 await page.goto('/#quiz-03');
 await expect(page.getByRole('heading',{level:1})).toContainText('QUIZ-03');
 const first=page.locator('#'+doc.questions[0].id);
 await first.getByText('正答・解説',{exact:true}).click();
 await expect(first.getByText(doc.questions[0].rationales.a,{exact:true})).toBeVisible();
 await first.getByLabel(doc.questions[0].options[0].text,{exact:true}).check();
 await first.getByRole('button',{name:'採点する'}).click();
 await expect(first.getByText('不正解',{exact:true})).toBeVisible();
 for(const q of doc.questions){
  const section=page.locator('#'+q.id);
  if(q.kind==='multiple'){
   const ids=await page.evaluate(({q,criterion})=>q.options.filter(o=>new Function('"use strict"; return ('+o.text+')')()===(criterion==='true'?true:9)).map(o=>o.id),{q,criterion:predicates[q.id]});
   expect(ids).toEqual(q.correct);
   for(const o of q.options)await section.getByLabel(o.text,{exact:true}).setChecked(ids.includes(o.id));
  }else{
   expect(await section.locator('pre code').textContent()).toBe(q.code);
   const logs=await page.evaluate(code=>{const values=[];new Function('console',code)({log:v=>values.push(v)});return values;},q.code);
   expect(logs).toHaveLength(1);
   if(q.kind==='short'){
    expect(q.acceptedAnswers).toContain(String(logs[0]));
    await section.getByRole('textbox',{name:'解答'}).fill(String(logs[0]));
   }else{
    const ids=q.options.filter(o=>o.text===logs[0]).map(o=>o.id);expect(ids).toEqual(q.correct);
    await section.getByLabel(q.options.find(o=>o.id===ids[0]).text,{exact:true}).check();
   }
  }
  await section.getByRole('button',{name:'採点する'}).click();
  await expect(section.getByText('正解',{exact:true})).toBeVisible();
 }
 await expect(page.getByText('採点済 15 / 15 問 — 15 / 15 問正解（100%）',{exact:true})).toBeVisible();
 await page.getByRole('button',{name:'今回の演習結果を保存'}).click();
 await expect(page.getByRole('button',{name:'今回の演習結果を保存'})).toBeDisabled();
 const history=await page.evaluate(()=>JSON.parse(localStorage.getItem('html5lv2.progress.v1')));
 expect(history.records.filter(r=>r.kind==='question'&&r.documentId==='QUIZ-03')).toHaveLength(15);
 expect(history.records.find(r=>r.kind==='quiz'&&r.id==='QUIZ-03').history.at(-1).value).toEqual({correct:15,total:15});
 for(const width of [360,1280]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}
 await first.getByRole('link',{name:'関連するコード実験'}).click();await expect(page.getByRole('heading',{level:1})).toContainText('LAB-03');
});
test('public quiz can be graded without executing a snippet',async({page})=>{
 await page.goto('http://127.0.0.1:4174/html5_lv2/#quiz-03');
 const q=doc.questions[0],section=page.locator('#'+q.id);
 await expect(section.locator('pre code')).toHaveText(q.code);
 await section.getByLabel(q.options.find(o=>o.id===q.correct[0]).text,{exact:true}).check();
 await section.getByRole('button',{name:'採点する'}).click();
 await expect(section.getByText('正解',{exact:true})).toBeVisible();
});
