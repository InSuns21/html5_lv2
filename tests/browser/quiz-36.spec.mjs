import {test,expect} from '@playwright/test';
import {doc,expected,actualAnswer} from '../fixtures/quiz-36.mjs';
test('QUIZ-36 actual browser code, all grading, progress and responsive layout',async({page,browser})=>{
 test.setTimeout(90000);
 await page.goto('/#quiz-36');await expect(page.getByRole('heading',{level:1})).toContainText('QUIZ-36');
 const first=page.locator('#'+doc.questions[0].id);await first.getByText('正答・解説',{exact:true}).click();await expect(first.getByText(doc.questions[0].rationales.a,{exact:true})).toBeVisible();await first.getByLabel(doc.questions[0].options[0].text,{exact:true}).check();await first.getByRole('button',{name:'採点する'}).click();await expect(first.getByText('不正解',{exact:true})).toBeVisible();
 const ctx=await browser.newContext();await ctx.route('**/*',r=>new URL(r.request().url()).hostname==='quiz36.test'?r.fulfill({contentType:'text/html',body:'<!doctype html><title>Cumulative review context</title>'}):r.abort());const lab=await ctx.newPage();
 try{for(const q of doc.questions){const section=page.locator('#'+q.id);let logs=[];
  if(q.code){await lab.goto('https://quiz36.test/');expect(await section.locator('pre code').textContent()).toBe(q.code);logs=await lab.evaluate(code=>{const logs=[];new Function('console',code)({log:(...args)=>logs.push(args.map(String).join(' '))});return logs;},q.code);expect(logs,q.id).toEqual(expected[q.id]);}
  const answer=actualAnswer(q,logs);if(q.kind==='short'){expect(q.acceptedAnswers).toContain(answer);await section.getByRole('textbox',{name:'解答'}).fill(answer);}else{expect(answer).toEqual(q.correct);if(q.kind==='multiple')for(const o of q.options)await section.getByLabel(o.text,{exact:true}).setChecked(answer.includes(o.id));else await section.getByLabel(q.options.find(o=>o.id===answer[0]).text,{exact:true}).check();}
  await section.getByRole('button',{name:'採点する'}).click();await expect(section.getByText('正解',{exact:true})).toBeVisible();
 }}finally{await ctx.close();}
 const n=doc.questions.length;await expect(page.getByText('採点済 '+n+' / '+n+' 問 — '+n+' / '+n+' 問正解（100%）',{exact:true})).toBeVisible();await page.getByRole('button',{name:'今回の演習結果を保存'}).click();const h=await page.evaluate(()=>JSON.parse(localStorage.getItem('html5lv2.progress.v1')));expect(h.records.filter(r=>r.kind==='question'&&r.documentId==='QUIZ-36')).toHaveLength(n);expect(h.records.find(r=>r.kind==='quiz'&&r.id==='QUIZ-36').history.at(-1).value).toEqual({correct:n,total:n});
 for(const width of [360,1280]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}
});
test('public QUIZ-36 renders and grades',async({page})=>{await page.goto('http://127.0.0.1:4174/html5_lv2/#quiz-36');const q=doc.questions[0],section=page.locator('#'+q.id);expect(await section.locator('pre code').textContent()).toBe(q.code);await section.getByLabel(q.options.find(o=>o.id===q.correct[0]).text,{exact:true}).check();await section.getByRole('button',{name:'採点する'}).click();await expect(section.getByText('正解',{exact:true})).toBeVisible();});
