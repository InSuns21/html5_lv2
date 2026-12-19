import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {expected,examples} from '../fixtures/day-17.mjs';
const doc=JSON.parse(readFileSync(new URL('../../content/reference/2.2.5.json',import.meta.url),'utf8'));
const items=doc.sections.flatMap(s=>s.items);
const by=id=>items.find(i=>i.id==='REF-2.2.5-'+id);
const code=id=>by(id).example.code;
import {startFixtures} from '../../fixtures/server.mjs';
async function execute(page,code){await page.evaluate(code=>{window.day17Logs=[];const output=window.day17Logs;new Function('console',code)({log:v=>output.push(String(v))});},code);}
async function logs(page,i){await expect.poll(()=>page.evaluate(()=>window.day17Logs)).toEqual(expected[i]);}
test('REF-2.2.5 dictionary, examples, old anchors, theme and public build',async({page})=>{
 await page.goto('/#ref-2.2.5/REF-2.2.5-push-state');
 const item=page.locator('[id="REF-2.2.5-push-state"]');
 await expect(item.getByRole('heading',{level:3})).toBeFocused();
 await expect(item.getByText('DataCloneError',{exact:false})).toBeVisible();
 await expect(item.locator('pre code').last()).toHaveText(code('push-state'));
 for(const section of doc.sections){
  await page.goto('/#ref-2.2.5/'+section.id);
  await expect(page.locator('[id="'+section.id+'"]').getByRole('heading',{level:2})).toBeFocused();
 }
 for(const scheme of ['light','dark']){
  await page.emulateMedia({colorScheme:scheme});
  for(const width of [360,1280]){
   await page.setViewportSize({width,height:900});
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
  }
 }
 await page.goto('http://127.0.0.1:4174/html5_lv2/#ref-2.2.5/REF-2.2.5-href');
 await expect(page.locator('[id="REF-2.2.5-href"]').getByRole('heading',{level:3})).toBeFocused();
});
test('REF-2.2.5 real Location navigation, replacement and reload',async({page})=>{const f=await startFixtures({portA:0,portB:0});try{await page.goto(f.originA+'/#initial');await execute(page,examples[1]);await logs(page,1);await Promise.all([page.waitForURL(f.originA+'/frame'),execute(page,examples[2])]);await expect(page.getByText('別オリジンの固定フレーム')).toBeVisible();await Promise.all([page.waitForURL(f.originA+'/#replacement'),execute(page,examples[3])]);await expect(page.getByRole('heading',{name:'ローカル通信実験'})).toBeVisible();await page.goBack();await expect(page).toHaveURL(f.originA+'/#initial');await page.evaluate(()=>window.__day17Marker=1);await Promise.all([page.waitForEvent('load'),execute(page,examples[4])]);expect(await page.evaluate(()=>window.__day17Marker)).toBeUndefined();}finally{await f.close();}});
test('REF-2.2.5 actual History state, traversal and exceptions',async({page})=>{const f=await startFixtures({portA:0,portB:0});try{await page.goto(f.originA+'/#initial');await page.getByRole('heading').click();await execute(page,examples[5]);await logs(page,5);await expect(page).toHaveURL(f.originA+'/#two');await execute(page,examples[6]);await logs(page,6);await expect(page).toHaveURL(f.originA+'/#one');await execute(page,examples[7]);await logs(page,7);await expect(page).toHaveURL(f.originA+'/#one');}finally{await f.close();}});

test('REF-2.2.5 related links',async({page})=>{await page.goto('/#ref-2.2.5');await expect(page.locator('a[href="#day-17"]').first()).toBeVisible();await expect(page.locator('a[href="#lab-17"]').first()).toBeVisible();});

test('REF-2.2.5 dictionary snippets execute in isolated fixture',async({page})=>{
 const f=await startFixtures({portA:0,portB:0});
 try{
  await page.goto(f.originA+'/#initial');
  await page.getByRole('heading').click();
  const before=await page.evaluate(()=>history.length);
  await execute(page,code('push-state'));
  await expect(page).toHaveURL(f.originA+'/#one');
  expect(await page.evaluate(()=>history.state)).toEqual({step:1});
  expect(await page.evaluate(()=>history.length)).toBe(before+1);
  await execute(page,code('replace-state'));
  await expect(page).toHaveURL(f.originA+'/#two');
  expect(await page.evaluate(()=>history.state)).toEqual({step:2});
  expect(await page.evaluate(()=>history.length)).toBe(before+1);
  await execute(page,code('href'));
  await expect.poll(()=>page.evaluate(()=>window.day17Logs)).toEqual([f.originA+'/#two']);
  await execute(page,code('hash'));
  await expect.poll(()=>page.evaluate(()=>window.day17Logs)).toEqual(['#two']);
  await Promise.all([page.waitForURL(f.originA+'/frame'),execute(page,code('assign'))]);
  await Promise.all([page.waitForURL(f.originA+'/#replacement'),execute(page,code('replace'))]);
 }finally{await f.close();}
});
