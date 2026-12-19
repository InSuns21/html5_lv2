import {test,expect} from '@playwright/test';
import {readdirSync,readFileSync} from 'node:fs';
import {reference,corpus} from '../fixtures/reference-v2.mjs';
import {publicData} from '../../scripts/build.mjs';
const catalog=publicData(corpus()).catalog;
const method='REF-2.8.1-post-message',concept='REF-2.8.1-clone';
async function mock(page){
 await page.route('**/data/catalog.json',r=>r.fulfill({json:catalog}));
 await page.route('**/data/content/REF-2.8.1.json',r=>r.fulfill({json:reference}));
}
test('REF v2 search, dictionary, history, keyboard and responsive themes',async({page,context})=>{
 await mock(page);await page.goto('/#references');
 await page.locator('#catalog-search').fill('２.８.１ メッセージ送信');
 const result=page.locator('#results').getByRole('link',{name:'Worker.postMessage()',exact:true});
 await expect(result).toHaveCount(1);await result.focus();await page.keyboard.press('Enter');
 const heading=page.locator('[id="'+method+'"]').getByRole('heading',{level:3});
 await expect(heading).toBeFocused();
 const article=page.locator('[id="'+method+'"]');
 await expect(article.getByText('DataCloneError',{exact:false})).toBeVisible();
 await expect(article.getByRole('columnheader',{name:'必須・既定値'})).toBeVisible();
 await expect(article.getByText('undefined — 値を返しません。')).toBeVisible();
 await expect(article.locator('pre code').last()).toHaveText('worker.postMessage({ text: "<img src=x>" });');
 await expect(article.locator('img')).toHaveCount(0);
 await expect(article.locator('pre code').first().locator('span')).not.toHaveCount(0);
 await context.grantPermissions(['clipboard-read','clipboard-write']);
 await article.getByRole('button',{name:'構文をコピー'}).click();
 await expect(article.getByText('コピーしました。')).toBeVisible();
 expect(await page.evaluate(()=>navigator.clipboard.readText())).toBe('worker.postMessage(message, transfer);');
 const conceptArticle=page.locator('[id="'+concept+'"]');
 await expect(conceptArticle.getByText('引数',{exact:true})).toHaveCount(0);
 await expect(conceptArticle.getByText('戻り値',{exact:true})).toHaveCount(0);
 await page.getByRole('navigation',{name:'種類別索引'}).getByRole('link',{name:'構造化クローン'}).click();
 await expect(conceptArticle.getByRole('heading')).toBeFocused();
 await page.goBack();await expect(heading).toBeFocused();
 await page.goForward();await expect(conceptArticle.getByRole('heading')).toBeFocused();
 await page.reload();await expect(conceptArticle.getByRole('heading')).toBeFocused();
 await page.goto('/#ref-2.8.1/REF-2.8.1-s1');await expect(page.getByRole('heading',{name:'通信',exact:true})).toBeFocused();
 const theme=page.getByRole('button',{name:/テーマ/});await theme.click();await expect(page.locator('html')).toHaveAttribute('data-theme','light');
 for(const width of [360,1280]){
  await page.setViewportSize({width,height:900});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
 }
 await theme.click();await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
 for(const width of [360,1280]){
  await page.setViewportSize({width,height:900});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
 }
});
test('REF v2 public subpath renders item',async({page})=>{
 await mock(page);await page.goto('http://127.0.0.1:4174/html5_lv2/#ref-2.8.1/'+method);
 await expect(page.locator('[id="'+method+'"]').getByRole('heading',{level:3})).toBeFocused();
 await expect(page.getByRole('navigation',{name:'種類別索引'})).toBeVisible();
});
const referenceDir=new URL('../../content/reference/',import.meta.url);
const legacy=readdirSync(referenceDir).filter(name=>name.endsWith('.json')).sort().map(name=>JSON.parse(readFileSync(new URL(name,referenceDir),'utf8'))).find(doc=>doc.referenceVersion===undefined);
test('actual legacy REF remains readable during migration',async({page})=>{
 test.skip(!legacy,'No legacy reference documents remain');
 await page.goto('http://127.0.0.1:4174/html5_lv2/#'+legacy.id.toLowerCase());await page.reload();
 await expect(page.getByRole('heading',{level:1})).toContainText(legacy.id);
 await expect(page.locator('main section')).not.toHaveCount(0);
 await expect(page.getByRole('navigation',{name:'種類別索引'})).toHaveCount(0);
});
