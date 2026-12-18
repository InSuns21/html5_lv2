import {test,expect} from '@playwright/test';
import {examples} from '../fixtures/day-01.mjs';
const publicRoot='http://127.0.0.1:4174/html5_lv2/';
test('Day 01 syntax colors and source text in both themes and both builds',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 for(const root of ['/',publicRoot]){
  await page.goto(root+'#day-01');
  const codes=page.locator('main pre code.syntax-code');await expect(codes).toHaveCount(examples.length);
  for(const [i,source] of examples.entries())expect(await codes.nth(i).textContent()).toBe(source);
  for(const name of ['tag','attr-name','keyword','property','string','number','function'])await expect(codes.locator('.tok-'+name).first()).toBeVisible();
  for(const theme of ['light','dark']){
   await page.evaluate(t=>document.documentElement.dataset.theme=t,theme);
   const colors=await page.evaluate(()=>{
    const parse=s=>s.match(/\d+(?:\.\d+)?/g).slice(0,3).map(Number);
    const luminance=s=>parse(s).map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0);
    const result={};
    for(const type of ['tag','attr-name','keyword','property','string','number','function','punctuation']){
     const token=document.querySelector('main code .tok-'+type);
     const fg=getComputedStyle(token).color,bg=getComputedStyle(token.closest('pre')).backgroundColor;
     const a=luminance(fg),b=luminance(bg);result[type]={fg,ratio:(Math.max(a,b)+.05)/(Math.min(a,b)+.05)};
    }
    return result;
   });
   expect(new Set(Object.values(colors).map(x=>x.fg)).size).toBeGreaterThanOrEqual(6);
   for(const x of Object.values(colors))expect(x.ratio).toBeGreaterThanOrEqual(4.5);
  }
  await page.setViewportSize({width:360,height:900});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
 }
 expect(errors).toEqual([]);
});
test('quiz and public lab syntax is text-only, including HTML-like code',async({page})=>{
 await page.goto(publicRoot+'#quiz-01');await expect(page.locator('main pre code .tok-keyword').first()).toBeVisible();
 const id='LAB-03',example={id:'LAB-03-syntax',title:'構文表示',mode:'iframe',source:{html:'demo.html',js:'demo.js',css:'demo.css'},context:'iframe',requirements:[],expected:{log:'test'},reset:'新規環境'};
 const source={html:'<img src=x onerror="globalThis.executed=true">',js:'const x = 1;',css:'p { color: red; }'};
 await page.route('**/data/catalog.json',r=>r.fulfill({json:{version:1,entries:[{id,kind:'lab',title:'読解',scope:[],ready:true,terms:[]}],scopes:[],labTargets:{}}}));
 await page.route('**/data/content/LAB-03.json',r=>r.fulfill({json:{id,kind:'lab',title:'読解',status:'verified',sources:[],examples:[example]}}));
 await page.route('**/data/lab-sources/LAB-03.json',r=>r.fulfill({json:{id,examples:{[example.id]:source}}}));
 await page.goto(publicRoot+'#lab-03');
 const codes=page.locator('main pre code');await expect(codes).toHaveCount(3);
 expect(await codes.allTextContents()).toEqual([source.html,source.css,source.js]);
 await expect(codes.locator('.tok-tag').first()).toBeVisible();
 await expect(codes.locator('.tok-property').first()).toBeVisible();
 await expect(codes.locator('.tok-keyword').first()).toBeVisible();
 await expect(page.locator('main img, main iframe, main textarea')).toHaveCount(0);
 expect(await page.evaluate(()=>globalThis.executed)).toBeUndefined();
});
