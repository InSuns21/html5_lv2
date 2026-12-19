import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../../content/cheatsheets/2.3.3.json',import.meta.url),'utf8'));
const holes=doc.sections.flatMap(s=>s.blocks).filter(b=>b.type==='cloze');
test('CHEAT-2.3.3 actual sheet controls, weak filter, print, theme and links',async({page})=>{
 await page.goto('/#cheat-2.3.3');await expect(page.getByRole('heading',{level:1})).toContainText('CHEAT-2.3.3');
 const first=page.locator('[id="CHEAT-2.3.3-h01"]'),last=page.locator('[id="CHEAT-2.3.3-h26"]');
 await expect(page.locator('details.cloze')).toHaveCount(holes.length);await expect(first.locator('.cloze-answer')).toBeHidden();
 await page.getByRole('button',{name:'全解答を表示'}).click();
 for(const h of holes)await expect(page.locator('[id="'+h.id+'"] .cloze-answer')).toHaveText(h.answer);
 await page.locator('[id="CHEAT-2.3.3-s1"]').getByRole('button',{name:'この節の解答を隠す'}).click();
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
 await expect(page.locator('a[href="#lab-21"]').last()).toBeVisible();
 await page.goto('http://127.0.0.1:4174/html5_lv2/#cheat-2.3.3');await expect(page.locator('details.cloze')).toHaveCount(holes.length);
});

test('CHEAT-2.3.3 actual frame cancellation, timestamps and rebooking',async({page})=>{
 await page.goto('about:blank');await page.bringToFront();
 const result=await page.evaluate(async()=>{
  let count=0;let first;let removed=0;
  const id=requestAnimationFrame(()=>removed++);
  const canceled=cancelAnimationFrame(id);
  return await new Promise(resolve=>{
   requestAnimationFrame(t=>{count++;first=t;});
   requestAnimationFrame(t=>{const same=t===first;requestAnimationFrame(next=>resolve({count,removed,same,finite:Number.isFinite(first),next:next>=t,canceled:canceled===undefined,idType:typeof id}));});
  });
 });
 expect(result).toEqual({count:1,removed:0,same:true,finite:true,next:true,canceled:true,idType:'number'});
 expect(String(result.removed)).toEqual(holes.at(-1).answer);
});
