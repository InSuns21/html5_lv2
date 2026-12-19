import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../../content/reference/2.1.2.json',import.meta.url),'utf8'));
const items=doc.sections.flatMap(s=>s.items);
const code=id=>items.find(i=>i.id==='REF-2.1.2-'+id).example.code;
const outputs={
  "let": [
    "2",
    "3"
  ],
  "const": [
    "2",
    "TypeError"
  ],
  "var": [
    "undefined",
    "2"
  ],
  "tdz": [
    "ReferenceError",
    "3"
  ],
  "iteration-binding": [
    "0,1,2"
  ],
  "arrow": [
    "8 3"
  ],
  "arrow-this": [
    "2"
  ],
  "arrow-arguments": [
    "5",
    "TypeError"
  ],
  "rest": [
    "1 true 2,3"
  ],
  "spread-call": [
    "4"
  ],
  "spread-array": [
    "1 2 3"
  ],
  "spread-object": [
    "3 2 1"
  ],
  "default-parameter": [
    "7 7 null"
  ],
  "class": [
    "3 false"
  ],
  "constructor": [
    "8"
  ],
  "extends": [
    "A true true"
  ],
  "super-constructor": [
    "6 1"
  ],
  "super-method": [
    "5"
  ],
  "static": [
    "2 undefined"
  ],
  "template-literal": [
    "x=4"
  ],
  "tagged-template": [
    "x=6!"
  ],
  "promise-state": [
    "sync",
    "4"
  ],
  "promise": [
    "executor",
    "after",
    "2"
  ],
  "then": [
    "6"
  ],
  "catch": [
    "bad",
    "7"
  ],
  "finally": [
    "cleanup",
    "3"
  ],
  "resolve": [
    "true",
    "8"
  ],
  "reject": [
    "bad"
  ],
  "all": [
    "A,B"
  ],
  "race": [
    "B"
  ],
  "all-settled": [
    "rejected X 2"
  ],
  "any": [
    "B"
  ],
  "microtask": [
    "A",
    "B",
    "C"
  ],
  "async": [
    "body",
    "true",
    "2"
  ],
  "await": [
    "A",
    "B",
    "3"
  ],
  "async-arrow": [
    "4"
  ],
  "await-error": [
    "bad",
    "done"
  ],
  "parallel": [
    "start1",
    "start2",
    "end1",
    "end2",
    "1,2"
  ]
};
test('ES2015+ dictionary search, keyboard anchor, theme and public route',async({page})=>{
 await page.goto('/#references');await page.locator('#catalog-search').fill('Promise.prototype.then');
 const result=page.locator('#results').getByRole('link',{name:'Promise.prototype.then()',exact:true});await expect(result).toHaveCount(1);await result.focus();await page.keyboard.press('Enter');
 const item=page.locator('[id="REF-2.1.2-then"]');await expect(item.getByRole('heading',{level:3})).toBeFocused();await expect(item.locator('pre code').last()).toHaveText(code('then'));
 for(const s of doc.sections){await page.goto('/#ref-2.1.2/'+s.id);await expect(page.locator('[id="'+s.id+'"]').getByRole('heading',{level:2})).toBeFocused();}
 for(const scheme of ['light','dark']){await page.emulateMedia({colorScheme:scheme});for(const width of [360,1280]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}}
 await page.goto('http://127.0.0.1:4174/html5_lv2/#ref-2.1.2/REF-2.1.2-then');await expect(page.locator('[id="REF-2.1.2-then"]').getByRole('heading',{level:3})).toBeFocused();
});
test('every ES2015+ minimal example including Promise job order in Chromium',async({page})=>{
 await page.goto('about:blank');
 expect(Object.keys(outputs).sort()).toEqual(items.filter(i=>i.example).map(i=>i.id.replace('REF-2.1.2-','')).sort());
 for(const [id,expected] of Object.entries(outputs)){
  const actual=await page.evaluate(async source=>{const logs=[];new Function('console',source)({log:(...args)=>logs.push(args.map(String).join(' '))});await new Promise(r=>setTimeout(r,0));return logs;},code(id));
  expect(actual,id).toEqual(expected);
 }
});
