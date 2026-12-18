import {test,expect} from '@playwright/test';
import {examples,expected} from '../fixtures/day-35.mjs';
test('DAY-35 displayed code, Chromium context gates, mixed fetch and public layout',async({page,browser})=>{
 await page.goto('/#day-35');await expect(page.getByRole('heading',{level:1})).toContainText('DAY-35');await expect(page.locator('main pre code')).toHaveCount(examples.length);
 for(const [i,source] of examples.entries())expect(await page.locator('main pre code').nth(i).textContent()).toBe(source);
 const ctx=await browser.newContext();
 const received=[];
 await ctx.route('**/*',async route=>{
  const url=new URL(route.request().url());received.push(url.href);
  if(url.hostname!=='lesson.test'&&url.hostname!=='127.0.0.1')return route.abort();
  if(url.pathname==='/data')return route.fulfill({contentType:'text/plain',body:'fixture'});
  if(url.pathname==='/parent')return route.fulfill({contentType:'text/html',body:'<!doctype html><iframe src="https://lesson.test/child"></iframe>'});
  return route.fulfill({contentType:'text/html',body:'<!doctype html><title>Secure contexts lesson test</title>'});
 });
 const isolated=await ctx.newPage();
 const run=async target=>{
  const results=[];
  for(const source of examples)results.push(await target.evaluate(async code=>{const logs=[];await new Function('console','return '+code)({log:(...args)=>logs.push(args.map(String).join(' '))});return logs;},source));
  return results;
 };
 const fetchData=target=>target.evaluate(async()=>{try{return await (await fetch('http://lesson.test/data')).text();}catch(error){return error.name;}});
 try{
  await isolated.goto('http://lesson.test/');expect(await run(isolated)).toEqual(expected.http);
  expect(await fetchData(isolated)).toBe('fixture');
  received.length=0;
  await isolated.goto('https://lesson.test/');expect(await run(isolated)).toEqual(expected.https);
  expect(await fetchData(isolated)).toBe('TypeError');
  expect(received).not.toContain('http://lesson.test/data');
  await isolated.goto('http://127.0.0.1:4173/');expect(await run(isolated)).toEqual(expected.loopback);
  await isolated.goto('http://lesson.test/parent');
  const child=isolated.frames().find(frame=>frame.url()==='https://lesson.test/child');expect(child).toBeTruthy();expect(await run(child)).toEqual(expected.frame);
 }finally{await ctx.close();}
 for(const width of [360,1280]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}
 await page.goto('/#day-35/DAY-35-s2');await expect(page.getByRole('heading',{name:'混在コンテンツはなぜ制限されるのか',exact:true})).toBeFocused();
 await page.goto('http://127.0.0.1:4174/html5_lv2/#day-35');await expect(page.locator('main pre code')).toHaveCount(examples.length);
});
