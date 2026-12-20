import {test,expect} from '@playwright/test';
import {migrationRows} from '../../scripts/lab-public-migration.mjs';
const rows=await migrationRows();
const candidate='http://127.0.0.1:4175/html5_lv2/',normal='http://127.0.0.1:4174/html5_lv2/';
for(const id of new Set(rows.map(r=>r.docId))){
 test('migration UI and ordinary publication: '+id,async({page})=>{
  const own=rows.filter(r=>r.docId===id);
  await page.goto(candidate+'#'+id.toLowerCase());
  await expect(page.getByRole('heading',{level:1})).toContainText(id);
  for(const row of own){
   const section=page.locator('#'+row.id);
   await expect(section).toBeVisible();
   await expect(section.locator('iframe')).toHaveCount(0);
   const run=section.getByRole('button',{name:'実行',exact:true});
   await expect(run).toHaveCount(row.pin?1:0);
   if(row.pin){
    const editor=section.getByRole('textbox');
    if(row.mode==='candidate-worker')await expect(editor).toBeEditable();
    else await expect(editor).not.toBeEditable();
   }else await expect(section.locator('textarea')).toHaveCount(0);
  }
  await page.goto(normal+'#'+id.toLowerCase());
  await expect(page.getByRole('heading',{level:1})).toContainText(id);
  for(const row of own)await expect(page.locator('#'+row.id)).toBeVisible();
  await expect(page.getByRole('button',{name:'実行',exact:true})).toHaveCount(0);
  await expect(page.locator('main iframe,main textarea')).toHaveCount(0);
 });
}
