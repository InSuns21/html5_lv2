import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../../content/cheatsheets/2.8.4.json',import.meta.url),'utf8'));
const holes=doc.sections.flatMap(s=>s.blocks).filter(b=>b.type==='cloze');
test('CHEAT-2.8.4 actual sheet controls, weak filter, print, theme and links',async({page})=>{
 await page.goto('/#cheat-2.8.4');await expect(page.getByRole('heading',{level:1})).toContainText('CHEAT-2.8.4');
 const first=page.locator('[id="CHEAT-2.8.4-h01"]'),last=page.locator('[id="CHEAT-2.8.4-h20"]');
 await expect(page.locator('details.cloze')).toHaveCount(holes.length);await expect(first.locator('.cloze-answer')).toBeHidden();
 await page.getByRole('button',{name:'全解答を表示'}).click();
 for(const h of holes)await expect(page.locator('[id="'+h.id+'"] .cloze-answer')).toHaveText(h.answer);
 await page.locator('[id="CHEAT-2.8.4-s1"]').getByRole('button',{name:'この節の解答を隠す'}).click();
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
 await page.goto('http://127.0.0.1:4174/html5_lv2/#cheat-2.8.4');await expect(page.locator('details.cloze')).toHaveCount(holes.length);
});

test('CHEAT-2.8.4 real document getters and synthetic event',async({page})=>{
 await page.goto('/#cheat-2.8.4');
 const result=await page.evaluate(()=>{
  const before=document.visibilityState, hidden=document.hidden;let count=0,target=false;
  const handler=e=>{count++;target=e.target===document;};
  document.addEventListener('visibilitychange',handler);
  document.dispatchEvent(new Event('visibilitychange'));
  const same=before===document.visibilityState;
  document.removeEventListener('visibilitychange',handler);
  document.dispatchEvent(new Event('visibilitychange'));
  const d1=Object.getOwnPropertyDescriptor(Document.prototype,'visibilityState');
  const d2=Object.getOwnPropertyDescriptor(Document.prototype,'hidden');
  return {before,hidden,same,count,target,readOnly:!d1.set&&!d2.set};
 });
 const answer=k=>holes.find(h=>h.id==='CHEAT-2.8.4-'+k).answer;
 expect([answer('h04'),answer('h05')]).toContain(result.before);
 expect(String(result.hidden)).toBe(result.before==='hidden'?answer('h07'):answer('h08'));
 expect(String(result.same)).toBe(answer('h15'));expect(result.count).toBe(1);expect(result.target).toBe(true);expect(result.readOnly).toBe(true);
});
