import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../../content/cheatsheets/2.8.2.json',import.meta.url),'utf8'));
const holes=doc.sections.flatMap(s=>s.blocks).filter(b=>b.type==='cloze');
test('CHEAT-2.8.2 actual sheet controls, weak filter, print, theme and links',async({page})=>{
 await page.goto('/#cheat-2.8.2');await expect(page.getByRole('heading',{level:1})).toContainText('CHEAT-2.8.2');
 const first=page.locator('[id="CHEAT-2.8.2-h01"]'),last=page.locator('[id="CHEAT-2.8.2-h22"]');
 await expect(page.locator('details.cloze')).toHaveCount(holes.length);await expect(first.locator('.cloze-answer')).toBeHidden();
 await page.getByRole('button',{name:'全解答を表示'}).click();
 for(const h of holes)await expect(page.locator('[id="'+h.id+'"] .cloze-answer')).toHaveText(h.answer);
 await page.locator('[id="CHEAT-2.8.2-s1"]').getByRole('button',{name:'この節の解答を隠す'}).click();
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
 await expect(page.locator('a[href="#lab-32"]').last()).toBeVisible();
 await page.goto('http://127.0.0.1:4174/html5_lv2/#cheat-2.8.2');await expect(page.locator('details.cloze')).toHaveCount(holes.length);
});

test('CHEAT-2.8.2 real browser high-resolution clock and fixed arithmetic',async({page})=>{
 await page.goto('/#cheat-2.8.2');
 const result=await page.evaluate(()=>{
  const s=performance.now();const sum=Array.from({length:1000},(_,i)=>i+1).reduce((a,b)=>a+b,0);const e=performance.now();
  const times=Array.from({length:100},()=>performance.now());
  return {kind:typeof s,sum,valid:Number.isFinite(e-s)&&e>=s,monotonic:times.every((v,i)=>i===0||v>=times[i-1]),origin:Number.isFinite(performance.timeOrigin)&&performance.timeOrigin>0,fixed:(100200+80.75)-(100000+250.5),direct:80.75-250.5};
 });
 const answer=k=>holes.find(h=>h.id==='CHEAT-2.8.2-'+k).answer;
 expect(result.kind).toBe(answer('h06'));expect(String(result.sum)).toBe(answer('h15'));expect(String(result.valid)).toBe(answer('h16'));expect(String(result.monotonic)).toBe(answer('h13'));expect(result.origin).toBe(true);expect(String(result.fixed)).toBe(answer('h19'));expect(String(result.direct)).toBe(answer('h20'));
});
