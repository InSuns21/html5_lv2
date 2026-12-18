import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {startFixtures} from '../../fixtures/server.mjs';
const doc=JSON.parse(readFileSync(new URL('../../content/cheatsheets/2.5.2.json',import.meta.url),'utf8'));
const holes=doc.sections.flatMap(s=>s.blocks).filter(b=>b.type==='cloze');
let f;
test.beforeAll(async()=>{f=await startFixtures({portA:0,portB:0});});
test.afterAll(async()=>{await f?.close();});
test('CHEAT-2.5.2 actual sheet controls, weak filter, print, theme and links',async({page})=>{
 await page.goto('/#cheat-2.5.2');await expect(page.getByRole('heading',{level:1})).toContainText('CHEAT-2.5.2');
 const first=page.locator('[id="CHEAT-2.5.2-h01"]'),last=page.locator('[id="CHEAT-2.5.2-h29"]');
 await expect(page.locator('details.cloze')).toHaveCount(holes.length);await expect(first.locator('.cloze-answer')).toBeHidden();
 await page.getByRole('button',{name:'全解答を表示'}).click();
 for(const h of holes)await expect(page.locator('[id="'+h.id+'"] .cloze-answer')).toHaveText(h.answer);
 await page.locator('[id="CHEAT-2.5.2-s1"]').getByRole('button',{name:'この節の解答を隠す'}).click();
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
 await expect(page.locator('a[href="#lab-24"]').last()).toBeVisible();
 await page.goto('http://127.0.0.1:4174/html5_lv2/#cheat-2.5.2');await expect(page.locator('details.cloze')).toHaveCount(holes.length);
});
import {examples,expected} from '../fixtures/day-24.mjs';
test('CHEAT-2.5.2 answers against actual IndexedDB operations',async({context})=>{
 const page=await context.newPage();await page.goto(f.originA);
 const results=[];
 for(const [i,code] of examples.entries()){
  const logs=await page.evaluate(async code=>{const logs=[];await new Function('console','return '+code)({log:(...args)=>logs.push(args.map(String).join(' '))});return logs;},code);
  expect(logs).toEqual(expected[i]);results.push(logs);
  expect(await page.evaluate(async()=> (await indexedDB.databases()).filter(d=>d.name.startsWith('day24-')))).toEqual([]);
 }
 const answer=id=>holes.find(h=>h.id==='CHEAT-2.5.2-'+id).answer;
 expect(results[0][1]).toBe(answer('h15'));
 expect(results[1][2]).toBe(answer('h25'));
 expect(results[2][1]).toBe(answer('h26'));
 expect(results[2][4]).toBe(answer('h27'));
 expect(results[3][2]).toBe(answer('h13'));
 await page.close();
});
