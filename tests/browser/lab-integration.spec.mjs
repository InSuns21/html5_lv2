import {test,expect} from '@playwright/test';
import {loadCorpus} from '../../scripts/validate.mjs';
import {buildLabIntegration} from '../../scripts/lab-integration.mjs';
const c=await loadCorpus(),a=buildLabIntegration(new Map(c.documents.filter(d=>d.status==='verified'&&c.states[d.id]==='plan_done').map(d=>[d.id,d])));
const candidate='http://127.0.0.1:4175/html5_lv2/',normal='http://127.0.0.1:4174/html5_lv2/';
for(const id of a.documents){
 test('integration links '+id,async({page})=>{
  await page.goto(candidate+'#'+id.toLowerCase());
  await expect(page.getByRole('heading',{level:1})).toContainText(id);
  const rows=a.rows.filter(r=>r.docId===id&&r.targets.length);
  const expected=rows.flatMap(r=>r.targets.map(t=>({id:t.id,href:'#'+t.docId.toLowerCase()+'/'+encodeURIComponent(t.id)})));
  const links=page.locator('main a[data-lab-example]');
  await expect(links).toHaveCount(expected.length);
  expect(await links.evaluateAll(xs=>xs.map(x=>({id:x.dataset.labExample,href:x.getAttribute('href')})))).toEqual(expected);
  await expect(page.locator('main iframe,main textarea')).toHaveCount(0);
 });
}
test('direct anchor, explicit execution, reset and cross-document navigation',async({page})=>{
 await page.goto(candidate+'#day-02/DAY-02-s1');
 const first=page.locator('#DAY-02-s1 a[data-lab-example="LAB-02-types"]').first();
 await first.click();
 await expect(page).toHaveURL(/#lab-02\/LAB-02-types$/);
 const s=page.locator('#LAB-02-types');
 await expect(s).toBeVisible();
 await expect(s.locator('iframe')).toHaveCount(0);
 await s.getByRole('button',{name:'実行',exact:true}).click();
 await expect(s.getByRole('log')).toContainText('types');
 await s.getByRole('button',{name:'初期化',exact:true}).click();
 await expect(s.getByRole('log')).toBeEmpty();
 await s.getByRole('button',{name:'実行',exact:true}).click();
 await expect(s.getByRole('log')).toContainText('types');
 await page.goto(candidate+'#ref-2.2.2');
 await expect(page.locator('main iframe,main textarea')).toHaveCount(0);
 const link=page.locator('main a[data-lab-example="LAB-11-tree"]').first();
 await expect(link).toBeVisible();await link.click();
 await expect(page).toHaveURL(/#lab-11\/LAB-11-tree$/);
 await expect(page.locator('#LAB-11-tree')).toBeVisible();
 await expect(page.locator('main iframe')).toHaveCount(0);
 await page.goto(normal+'#day-02/DAY-02-s1');
 await page.locator('#DAY-02-s1 a[data-lab-example="LAB-02-types"]').first().click();
 await expect(page.locator('#LAB-02-types')).toBeVisible();
 await expect(page.getByRole('button',{name:'実行',exact:true})).toHaveCount(0);
 await expect(page.locator('main iframe,main textarea')).toHaveCount(0);
});
test('mobile and desktop integration layout',async({page})=>{
 for(const width of [360,1280]){
  await page.setViewportSize({width,height:900});
  for(const id of ['day-02','ref-2.1.1']){
   await page.goto(candidate+'#'+id);
   await expect(page.locator('main a[data-lab-example]').first()).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
  }
 }
});
