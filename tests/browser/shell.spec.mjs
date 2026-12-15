import {test,expect} from '@playwright/test';
test('home, planned pages, search and navigation',async({page})=>{
 await page.goto('/');
 await expect(page.getByRole('heading',{level:1})).toHaveText('HTML5 レベル2 学習サイト');
 await page.getByRole('navigation',{name:'メインナビゲーション'}).getByRole('link',{name:'API・用語'}).click();
 await page.getByLabel('教材を検索（名称・公式ID・技術用語）').fill('2.5.1 localStorage');
 const catalog=await (await page.request.get('/data/catalog.json')).json();
 const entry=catalog.entries.find(e=>e.id==='REF-2.5.1');
 const item=page.locator('a[href="#ref-2.5.1"]');
 await expect(item).toBeVisible();
 await item.click();
 await expect(page.getByRole('heading',{level:1})).toContainText('REF-2.5.1');
 if(!entry.ready)await expect(page.getByText('この教材は準備中です。公開済みの本文はありません。')).toBeVisible();
 else await expect(page.getByRole('heading',{name:'出典',exact:true})).toBeVisible();
 await page.goBack();await expect(page.getByRole('heading',{level:1})).toHaveText('API・用語');
 await page.goto('/#invalid');await expect(page.getByRole('heading',{level:1})).toHaveText('ページが見つかりません');
});
test('responsive light/dark and keyboard',async({page})=>{
 for(const width of [360,1280]){
  await page.setViewportSize({width,height:900});await page.goto('/#lessons');
  await expect(page.getByRole('heading',{level:1})).toHaveText('講義');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBeTruthy();
 }
 await page.goto('/');
 const theme=page.getByRole('button',{name:/テーマ/});
 await theme.click();await expect(page.locator('html')).toHaveAttribute('data-theme','light');
 await theme.click();await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
 await page.reload();await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
 await page.keyboard.press('Tab'); // route focuses main heading; skip link is also keyboard-operable
 await page.locator('#skip').focus();await page.keyboard.press('Enter');
 await expect(page.locator('#main-content')).toBeFocused();
});
test('verified fixture renders code as text, section deep link, cloze',async({page})=>{
 const fixture={id:'CHEAT-2.1.1',kind:'cheatsheet',title:'テスト教材',scope:['2.1.1'],status:'verified',prerequisites:[],sources:[],sections:[{id:'CHEAT-2.1.1-s1',title:'値',blocks:[{type:'code',language:'js',context:'classic script',code:'<img src=x onerror=alert(1)>'},{type:'cloze',id:'CHEAT-2.1.1-h1',prompt:'typeof null',answer:'object',reason:'仕様上の結果',relatedIds:[]}]}]};
 await page.route('**/data/catalog.json',route=>route.fulfill({json:{version:1,entries:[{id:fixture.id,kind:fixture.kind,title:fixture.title,scope:fixture.scope,ready:true,terms:[]}],scopes:[]}}));
 await page.route('**/data/content/CHEAT-2.1.1.json',route=>route.fulfill({json:fixture}));
 await page.goto('/#cheat-2.1.1/CHEAT-2.1.1-s1');
 await expect(page.getByRole('heading',{name:'値',exact:true})).toBeFocused();
 await expect(page.locator('pre code')).toHaveText('<img src=x onerror=alert(1)>');
 await expect(page.locator('main img')).toHaveCount(0);
 await expect(page.getByText('object',{exact:true})).toBeHidden();
 await page.getByText('typeof null',{exact:true}).click();await expect(page.getByText('object',{exact:true})).toBeVisible();
 await page.setViewportSize({width:360,height:800});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
});
