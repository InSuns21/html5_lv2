import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../../content/mocks/C.json',import.meta.url),'utf8'));
for(const q of doc.questions.filter(q=>q.code))test(q.id+' authored snippet agrees with Chromium',async({page})=>{
 // A separate synthetic document; run trusted repository code only, never answers.
 await page.route('http://mock-c.test/',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><body></body>'}));
 await page.goto('http://mock-c.test/');
 const actual=await page.evaluate(code=>new Promise((resolve,reject)=>{
  const logs=[];const original=console.log;
  const timeout=setTimeout(()=>{console.log=original;reject(new Error('snippet produced no output'));},3000);
  console.log=v=>{logs.push(String(v));clearTimeout(timeout);console.log=original;resolve(logs);};
  try{const script=document.createElement('script');script.textContent=code;document.body.appendChild(script);}
  catch(e){clearTimeout(timeout);console.log=original;reject(e);}
 }),q.code);
 expect(actual).toHaveLength(1);
 if(q.kind==='short')expect(q.acceptedAnswers).toContain(actual[0]);
 else expect(q.options.filter(o=>o.text===actual[0]).map(o=>o.id)).toEqual(q.correct);
});
for(const path of ['/#mock-c','http://127.0.0.1:4174/html5_lv2/#mock-c'])test('real mock C starts and withholds answers '+path,async({page})=>{
 await page.setViewportSize({width:360,height:850});
 await page.goto(path);
 await expect(page.getByRole('heading',{level:1})).toContainText('総合模試 C');
 await page.getByRole('button',{name:'模試を開始'}).click();
 await expect(page.getByRole('timer')).toBeVisible();
 await expect(page.getByText('正答・解説',{exact:true})).toHaveCount(0);
 await expect(page.locator('#MOCK-C-q01')).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
 await page.getByRole('button',{name:'次の問題'}).click();
 await expect(page.locator('#MOCK-C-q02')).toBeVisible();
 page.once('dialog',d=>d.accept());
 await page.getByRole('button',{name:'模試を提出'}).click();
 await expect(page.getByText('提出しました。 0 / 45 問正解（0%）')).toBeVisible();
 await expect(page.getByText('正答・解説',{exact:true})).toHaveCount(45);
});
