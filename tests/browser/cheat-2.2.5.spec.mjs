import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../../content/cheatsheets/2.2.5.json',import.meta.url),'utf8'));
const holes=doc.sections.flatMap(s=>s.blocks).filter(b=>b.type==='cloze');
test('CHEAT-2.2.5 actual sheet controls, weak filter, print, theme and links',async({page})=>{
 await page.goto('/#cheat-2.2.5');await expect(page.getByRole('heading',{level:1})).toContainText('CHEAT-2.2.5');
 const first=page.locator('[id="CHEAT-2.2.5-h01"]'),last=page.locator('[id="CHEAT-2.2.5-h41"]');
 await expect(page.locator('details.cloze')).toHaveCount(holes.length);await expect(first.locator('.cloze-answer')).toBeHidden();
 await page.getByRole('button',{name:'全解答を表示'}).click();
 for(const h of holes)await expect(page.locator('[id="'+h.id+'"] .cloze-answer')).toHaveText(h.answer);
 await page.locator('[id="CHEAT-2.2.5-s1"]').getByRole('button',{name:'この節の解答を隠す'}).click();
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
 await expect(page.locator('a[href="#lab-17"]').last()).toBeVisible();
 await page.goto('http://127.0.0.1:4174/html5_lv2/#cheat-2.2.5');await expect(page.locator('details.cloze')).toHaveCount(holes.length);
});

import {startFixtures} from '../../fixtures/server.mjs';
test('CHEAT-2.2.5 actual History and Location operations in isolated fixture',async({page})=>{
 const f=await startFixtures({portA:0,portB:0});
 try{
  await page.goto(f.originA+'/#initial');await page.getByRole('heading').click();
  const answer=n=>holes.find(h=>h.id==='CHEAT-2.2.5-h'+String(n).padStart(2,'0')).answer;
  const result=await page.evaluate(()=>{
   history.replaceState({step:0},'','#zero');
   const before=history.length,original=document,state={step:1};
   let events=0;window.addEventListener('popstate',()=>events++);
   history.pushState(state,'','#one');state.step=99;
   const a=[history.length-before,history.state.step];
   history.replaceState({step:2},'','#two');
   const b=[history.length-before,history.state.step,events,document===original];
   const u=new URL(location.href);u.hash='#other';
   let cross,clone;try{history.pushState({},'','https://example.invalid/');}catch(e){cross=e.name;}
   try{history.pushState(()=>{},'','#invalid');}catch(e){clone=e.name;}
   return {a,b,cross,clone,hash:location.hash,parts:['href','protocol','host','hostname','port','pathname','search','hash'].map(k=>location[k]),expected:['href','protocol','host','hostname','port','pathname','search','hash'].map(k=>new URL(location.href)[k])};
  });
  expect(result.a.map(String)).toEqual([answer(13),'1']);
  expect(result.b.map(String)).toEqual([answer(14),answer(15),'0','true']);
  expect(result.cross).toBe(answer(22));expect(result.clone).toBe(answer(23));expect(result.hash).toBe('#two');expect(result.parts).toEqual(result.expected);
  const traversal=await page.evaluate(async()=>{
   history.replaceState({step:1},'','#one');
   history.pushState({step:2},'','#two');
   const move=fn=>new Promise(resolve=>{window.addEventListener('popstate',e=>resolve(e.state.step),{once:true});fn();});
   return [await move(()=>history.back()),await move(()=>history.go(-1)),await move(()=>history.forward())];
  });
  expect(traversal.map(String)).toEqual([answer(19),answer(20),answer(21)]);
  await page.goto(f.originA+'/#initial');
  await Promise.all([page.waitForURL(f.originA+'/frame'),page.evaluate(()=>location.assign('/frame'))]);
  await Promise.all([page.waitForURL(f.originA+'/#replacement'),page.evaluate(()=>location.replace('/#replacement'))]);
  await page.goBack();await expect(page).toHaveURL(f.originA+'/#initial');
  await page.evaluate(()=>window.marker=42);
  await Promise.all([page.waitForEvent('load'),page.evaluate(()=>location.reload())]);
  expect(await page.evaluate(()=>window.marker)).toBeUndefined();
 }finally{await f.close();}
});
