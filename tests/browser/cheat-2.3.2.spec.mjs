import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../../content/cheatsheets/2.3.2.json',import.meta.url),'utf8'));
const holes=doc.sections.flatMap(s=>s.blocks).filter(b=>b.type==='cloze');
test('CHEAT-2.3.2 actual sheet controls, weak filter, print, theme and links',async({page})=>{
 await page.goto('/#cheat-2.3.2');await expect(page.getByRole('heading',{level:1})).toContainText('CHEAT-2.3.2');
 const first=page.locator('[id="CHEAT-2.3.2-h01"]'),last=page.locator('[id="CHEAT-2.3.2-h28"]');
 await expect(page.locator('details.cloze')).toHaveCount(holes.length);await expect(first.locator('.cloze-answer')).toBeHidden();
 await page.getByRole('button',{name:'全解答を表示'}).click();
 for(const h of holes)await expect(page.locator('[id="'+h.id+'"] .cloze-answer')).toHaveText(h.answer);
 await page.locator('[id="CHEAT-2.3.2-s1"]').getByRole('button',{name:'この節の解答を隠す'}).click();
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
 await page.goto('http://127.0.0.1:4174/html5_lv2/#cheat-2.3.2');await expect(page.locator('details.cloze')).toHaveCount(holes.length);
});

test('CHEAT-2.3.2 actual SVG coordinates, identity and Canvas bitmap',async({page})=>{
 await page.goto('about:blank');
 const result=await page.evaluate(()=>{
  document.body.innerHTML='<svg width="200" height="100" viewBox="0 0 100 50"><rect x="5" y="5" width="20" height="10"/></svg>';
  const svg=document.querySelector('svg'),r=svg.querySelector('rect');const ns='http://www.w3.org/2000/svg';
  const init=[r.getBBox().width,r.getBoundingClientRect().width];r.setAttribute('x','30');const same=svg.querySelector('rect')===r;
  svg.setAttribute('width','100');svg.setAttribute('height','50');
  const c=document.createElement('canvas');c.width=40;c.height=20;const ctx=c.getContext('2d');ctx.fillRect(0,0,10,10);ctx.fillRect(20,0,10,10);
  const a=x=>ctx.getImageData(x,5,1,1).data[3];const alpha=[a(5),a(25)];ctx.clearRect(0,0,10,10);
  return {init,same,x:r.x.baseVal.value,next:[r.getBBox().width,r.getBoundingClientRect().width],htmlNS:document.createElement('rect').namespaceURI===ns,svgNS:document.createElementNS(ns,'rect').namespaceURI===ns,alpha,after:[a(5),a(25)],rects:c.querySelectorAll('rect').length};
 });
 expect(result).toEqual({init:[20,40],same:true,x:30,next:[20,20],htmlNS:false,svgNS:true,alpha:[255,255],after:[0,255],rects:0});
 const answer=i=>holes[i-1].answer;
 expect([result.init[0],result.init[1],result.next[1],result.alpha[0],result.after[0]].map(String)).toEqual([18,19,20,27,28].map(answer));
});
