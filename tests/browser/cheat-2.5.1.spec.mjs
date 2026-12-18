import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {startFixtures} from '../../fixtures/server.mjs';
const doc=JSON.parse(readFileSync(new URL('../../content/cheatsheets/2.5.1.json',import.meta.url),'utf8'));
const holes=doc.sections.flatMap(s=>s.blocks).filter(b=>b.type==='cloze');
let f;
test.beforeAll(async()=>{f=await startFixtures({portA:0,portB:0});});
test.afterAll(async()=>{await f?.close();});
test('CHEAT-2.5.1 actual sheet controls, weak filter, print, theme and links',async({page})=>{
 await page.goto('/#cheat-2.5.1');await expect(page.getByRole('heading',{level:1})).toContainText('CHEAT-2.5.1');
 const first=page.locator('[id="CHEAT-2.5.1-h01"]'),last=page.locator('[id="CHEAT-2.5.1-h22"]');
 await expect(page.locator('details.cloze')).toHaveCount(holes.length);await expect(first.locator('.cloze-answer')).toBeHidden();
 await page.getByRole('button',{name:'全解答を表示'}).click();
 for(const h of holes)await expect(page.locator('[id="'+h.id+'"] .cloze-answer')).toHaveText(h.answer);
 await page.locator('[id="CHEAT-2.5.1-s1"]').getByRole('button',{name:'この節の解答を隠す'}).click();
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
 await expect(page.locator('a[href="#lab-23"]').last()).toBeVisible();
 await page.goto('http://127.0.0.1:4174/html5_lv2/#cheat-2.5.1');await expect(page.locator('details.cloze')).toHaveCount(holes.length);
});
test('CHEAT-2.5.1 code reading answers against real Storage',async({context})=>{
 const page=await context.newPage();await page.goto(f.originA);
 const actual=await page.evaluate(()=>{const s=sessionStorage;s.clear();try{s.setItem('k',7);const type=typeof s.getItem('k');s.removeItem('k');const missing=String(s.getItem('k'));s.setItem('a','1');s.setItem('a','2');return [type,missing,String(s.length)];}finally{s.clear();}});
 expect(actual).toEqual(['h07','h08','h11'].map(s=>holes.find(h=>h.id==='CHEAT-2.5.1-'+s).answer));await page.close();
});
