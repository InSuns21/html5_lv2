import {test,expect} from '@playwright/test';
test('lesson progress survives reload and JSON reset/import',async({page})=>{
 await page.goto('/#day-03');
 await page.getByRole('button',{name:'学習完了にする'}).click();
 await expect(page.getByRole('button',{name:'学習完了を取り消す'})).toBeVisible();
 await page.reload();await expect(page.getByRole('button',{name:'学習完了を取り消す'})).toBeVisible();
 await page.goto('/#home');await expect(page.getByText(/学習完了 1 \/ /)).toBeVisible();
 const download=page.waitForEvent('download');await page.getByRole('button',{name:'JSONをエクスポート'}).click();const file=await download;
 const raw=await page.evaluate(()=>localStorage.getItem('html5lv2.progress.v1'));
 expect(file.suggestedFilename()).toBe('html5lv2-progress.json');
 page.once('dialog',d=>d.accept());await page.getByRole('button',{name:'学習履歴を削除'}).click();
 await expect(page.getByText(/学習完了 0 \/ /)).toBeVisible();
 page.once('dialog',d=>d.accept());await page.getByLabel('JSONから復元').setInputFiles({name:'history.json',mimeType:'application/json',buffer:Buffer.from(raw)});
 await expect(page.getByText(/学習完了 1 \/ /)).toBeVisible();
});
test('cloze weak review is per stable ID and persists',async({page})=>{
 const id='CHEAT-2.1.1',hole=id+'-h1',fixture={id,kind:'cheatsheet',title:'復習テスト',scope:['2.1.1'],status:'verified',prerequisites:[],sources:[],sections:[{id:id+'-s1',title:'値',blocks:[{type:'cloze',id:hole,prompt:'typeof null',answer:'object',reason:'仕様',relatedIds:[]}]}]};
 await page.route('**/data/catalog.json',r=>r.fulfill({json:{version:1,entries:[{id,kind:'cheatsheet',title:fixture.title,scope:fixture.scope,ready:true,terms:[]}],scopes:[]}}));
 await page.route('**/data/content/'+id+'.json',r=>r.fulfill({json:fixture}));
 await page.goto('/#cheat-2.1.1');await page.getByText('typeof null',{exact:true}).click();
 await page.getByRole('button',{name:'要復習'}).click();await expect(page.getByRole('button',{name:'要復習'})).toHaveAttribute('aria-pressed','true');
 await page.goto('/#home');await page.getByRole('link',{name:'復習テスト / '+hole}).click();
 await expect(page.locator('details.cloze')).toHaveAttribute('open','');
 await expect(page.getByRole('button',{name:'要復習'})).toHaveAttribute('aria-pressed','true');
 await page.getByRole('button',{name:'覚えた'}).click();
 await page.goto('/#home');await expect(page.getByText('要復習の記録はありません。')).toBeVisible();
});
