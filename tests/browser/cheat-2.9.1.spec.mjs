import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {startCorsLab} from '../../content/labs/34/server.mjs';
const doc=JSON.parse(readFileSync(new URL('../../content/cheatsheets/2.9.1.json',import.meta.url),'utf8'));
const holes=doc.sections.flatMap(s=>s.blocks).filter(b=>b.type==='cloze');
test('CHEAT-2.9.1 actual sheet controls, weak filter, print, theme and links',async({page})=>{
 await page.goto('/#cheat-2.9.1');await expect(page.getByRole('heading',{level:1})).toContainText('CHEAT-2.9.1');
 const first=page.locator('[id="CHEAT-2.9.1-h01"]'),last=page.locator('[id="CHEAT-2.9.1-h47"]');
 await expect(page.locator('details.cloze')).toHaveCount(holes.length);await expect(first.locator('.cloze-answer')).toBeHidden();
 await page.getByRole('button',{name:'全解答を表示'}).click();
 for(const h of holes)await expect(page.locator('[id="'+h.id+'"] .cloze-answer')).toHaveText(h.answer);
 await page.locator('[id="CHEAT-2.9.1-s1"]').getByRole('button',{name:'この節の解答を隠す'}).click();
 await expect(first.locator('.cloze-answer')).toBeHidden();await expect(last.locator('.cloze-answer')).toBeVisible();
 await first.locator('summary').focus();await page.keyboard.press('Enter');await expect(first.locator('.cloze-answer')).toBeVisible();
 await first.getByRole('button',{name:'要復習',exact:true}).click();await page.getByLabel('要復習のみ').check();await expect(last).toBeHidden();
 await page.getByLabel('印刷形式').selectOption('show');await page.evaluate(()=>window.dispatchEvent(new Event('beforeprint')));await expect(last.locator('.cloze-answer')).toBeVisible();
 await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')));await expect(last).toBeHidden();
 await page.getByLabel('印刷形式').selectOption('hide');await page.evaluate(()=>window.dispatchEvent(new Event('beforeprint')));await expect(first.locator('.cloze-answer')).toBeHidden();await expect(last).toBeVisible();await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')));
 await page.getByLabel('要復習のみ').uncheck();await page.getByRole('button',{name:'全解答を隠す'}).click();await expect(last.locator('.cloze-answer')).toBeHidden();
 const theme=page.getByRole('button',{name:/テーマ/});await theme.click();await expect(page.locator('html')).toHaveAttribute('data-theme','light');await theme.click();await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
 for(const width of [360,1280]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}
 await page.reload();await expect(page.getByText('要復習 1 / '+holes.length+' 項目')).toBeVisible();
 await page.getByRole('button',{name:'全解答を表示'}).click();
 await expect(page.locator('a[href="#lab-34"]').last()).toBeVisible();
 await page.goto('http://127.0.0.1:4174/html5_lv2/#cheat-2.9.1');await expect(page.locator('details.cloze')).toHaveCount(holes.length);
});

test('CHEAT-2.9.1 actual two-origin preflight, exposure, credentials and opaque response',async({page})=>{
 const lab=await startCorsLab({portA:0,portB:0});
 const answer=i=>holes[i-1].answer;
 try{
  await page.goto(lab.originA);
  const call=(path,options={})=>page.evaluate(async ({url,options})=>{
   try{const r=await fetch(url,options);return {type:r.type,status:r.status,quota:r.headers.get('X-Quota')};}
   catch(e){return {error:e.name};}
  },{url:lab.originB+'/api/'+path,options});
  lab.clearTrace();expect(await call('simple')).toEqual({type:'cors',status:200,quota:answer(34)});expect(lab.snapshot().map(x=>x.method)).toEqual(['GET']);
  lab.clearTrace();expect(await call('preflight',{headers:{'X-Trace':'demo'}})).toEqual({type:'cors',status:200,quota:'7'});expect(lab.snapshot().map(x=>x.method)).toEqual([answer(12),'GET']);
  expect(lab.snapshot()[0]).toMatchObject({requestMethod:'GET',requestHeaders:'x-trace',origin:lab.originA});
  lab.clearTrace();expect(await call('blocked',{headers:{'X-Blocked':'demo'}})).toEqual({error:'TypeError'});expect(lab.snapshot().map(x=>x.method)).toEqual(['OPTIONS']);expect(answer(21)).toBe('送信されない');
  expect(String((await call('hidden')).quota)).toBe(answer(33));
  expect(await call('wildcard',{credentials:'include'})).toEqual({error:'TypeError'});expect(answer(41)).toBe('いいえ');
  expect(await call('explicit',{credentials:'include'})).toEqual({type:'cors',status:200,quota:'7'});expect(answer(42)).toBe('共有できる');
  expect(await call('wildcard',{credentials:'omit'})).toEqual({type:'cors',status:200,quota:'7'});expect(answer(44)).toBe('共有できる');
  expect(await call('simple',{mode:'no-cors'})).toEqual({type:answer(45),status:Number(answer(46)),quota:null});
 }finally{await lab.close();}
});
