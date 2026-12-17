import {test,expect} from '@playwright/test';
import {examples} from '../fixtures/lab-17.mjs';
import {startHistoryLab} from '../../content/labs/17/server.mjs';
const lines=async page=>(await page.getByRole('log').textContent()).trim().split('\n').filter(Boolean);
test('LAB-17 real same-document history and exceptions',async({page})=>{
 const lab=await startHistoryLab({port:0});
 try{
  await page.goto(lab.origin+'/history');const click=name=>page.getByRole('button',{name,exact:true}).click();
  const expected=examples[0].example.expected.lines;
  for(const [i,name] of ['初期状態を設定','項目1を追加','項目2を追加','項目2を3で置換','1つ戻る','1つ進む','2つ戻る'].entries()){
   await click(name);await expect.poll(()=>lines(page)).toEqual(expected.slice(0,i+1));
  }
  await expect(page).toHaveURL(lab.origin+'/history#zero');
  await click('例外を確認');await expect.poll(()=>lines(page)).toEqual(expected);
  await expect(page).toHaveURL(lab.origin+'/history#zero');
 }finally{await lab.close();}
});
test('LAB-17 real Location parts, assign, replace, reload and href',async({page,context})=>{
 const lab=await startHistoryLab({port:0});
 try{
  const a=lab.origin+'/location-a',b=lab.origin+'/location-b?q=7#target',c=lab.origin+'/location-c?q=9#end';
  await page.goto(a);const click=name=>page.getByRole('button',{name,exact:true}).click();
  await click('assignでBへ');await expect(page).toHaveURL(b);await expect(page.getByRole('status')).toHaveText('ページ B');
  const u=new URL(b);
  for(const key of ['href','protocol','host','hostname','port','pathname','search','hash'])await expect(page.locator('dd#'+key)).toHaveText(u[key]||'(空文字)');
  await click('replaceでCへ');await expect(page).toHaveURL(c);await expect(page.getByRole('status')).toHaveText('ページ C');
  await page.evaluate(()=>window.__lab17Marker=1);
  await Promise.all([page.waitForEvent('load'),click('reload')]);
  expect(await page.evaluate(()=>window.__lab17Marker)).toBeUndefined();await expect(page).toHaveURL(c);
  await page.goBack();await expect(page).toHaveURL(a);
  const alt=await context.newPage();try{await alt.goto(a);await alt.getByRole('button',{name:'hrefでBへ',exact:true}).click();await expect(alt).toHaveURL(b);}finally{await alt.close();}
 }finally{await lab.close();}
});
test('LAB-17 public local-only instructions and quiz link',async({page})=>{
 await page.goto('http://127.0.0.1:4174/html5_lv2/#lab-17');
 for(const {example} of examples){const section=page.locator('#'+example.id);await expect(section).toContainText('4187');await expect(section.locator('iframe,textarea')).toHaveCount(0);}
 await expect(page.getByRole('button',{name:'実行',exact:true})).toHaveCount(0);
 const response=await page.request.get('http://127.0.0.1:4174/html5_lv2/data/lab-sources/LAB-17.json');expect(Object.keys((await response.json()).examples)).toEqual([]);
 await page.goto('/#quiz-17');const question=page.locator('#QUIZ-17-q01');await question.getByText('正答・解説',{exact:true}).click();await question.getByRole('link',{name:'関連するコード実験'}).click();await expect(page.getByRole('heading',{level:1})).toContainText('LAB-17');
});
