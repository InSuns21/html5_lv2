import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../../content/reference/2.2.2.json',import.meta.url),'utf8'));
const items=doc.sections.flatMap(s=>s.items);
const code=id=>items.find(i=>i.id==='REF-2.2.2-'+id).example.code;
const outputs={
  "get-element-by-id": [
    "true null"
  ],
  "parent-node": [
    "true"
  ],
  "parent-element": [
    "null true"
  ],
  "child-nodes": [
    "4",
    "5"
  ],
  "children": [
    "1 SPAN"
  ],
  "first-child": [
    "3 前"
  ],
  "first-element-child": [
    "SPAN"
  ],
  "hidden": [
    "true",
    "false"
  ],
  "style": [
    "red"
  ],
  "display": [
    "none",
    "true"
  ],
  "inner-html": [
    "1 北"
  ],
  "text-content": [
    "0 <b>北</b>"
  ],
  "create-element": [
    "DIV null"
  ],
  "create-text-node": [
    "3 <b>A</b>"
  ],
  "insert-before": [
    "true A,B,C"
  ],
  "append-child": [
    "true C,A"
  ],
  "remove-child": [
    "true null",
    "NotFoundError"
  ],
  "create-attribute": [
    "true null"
  ],
  "attribute-value": [
    "east"
  ],
  "owner-element": [
    "true"
  ],
  "get-attribute": [
    "null",
    "true"
  ],
  "has-attribute": [
    "true"
  ],
  "set-attribute": [
    "west"
  ],
  "remove-attribute": [
    "false"
  ],
  "set-attribute-node": [
    "null east"
  ],
  "forms": [
    "1 true"
  ],
  "elements": [
    "1 count"
  ],
  "input-value": [
    "string 3 8"
  ],
  "value-as-number": [
    "8",
    "true"
  ],
  "checked": [
    "false true"
  ],
  "validity": [
    "true false"
  ],
  "check-validity": [
    "false",
    "true"
  ],
  "report-validity": [
    "true"
  ],
  "set-custom-validity": [
    "false",
    "true"
  ],
  "request-submit": [
    "true"
  ],
  "submit": [
    "function"
  ],
  "prevent-default": [
    "true"
  ]
};
test('REF-2.2.2 dictionary search, anchors, reciprocal links, theme and public path',async({page})=>{
 await page.goto('/#references');await page.locator('#catalog-search').fill('Document.getElementById');
 const result=page.locator('#results').getByRole('link',{name:'Document.getElementById()',exact:true});await expect(result).toHaveCount(1);await result.focus();await page.keyboard.press('Enter');
 const item=page.locator('[id="REF-2.2.2-get-element-by-id"]');await expect(item.getByRole('heading',{level:3})).toBeFocused();await expect(item.locator('pre code').last()).toHaveText(code('get-element-by-id'));
 await page.getByRole('navigation',{name:'関連講義'}).getByRole('link',{name:/DAY-11/}).click();
 await page.getByRole('navigation',{name:'関連API・用語'}).getByRole('link',{name:/REF-2.2.2/}).click();
 for(const s of doc.sections){await page.goto('/#ref-2.2.2/'+s.id);await expect(page.locator('[id="'+s.id+'"]').getByRole('heading',{level:2})).toBeFocused();}
 for(const scheme of ['light','dark']){await page.emulateMedia({colorScheme:scheme});for(const width of [360,1280]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}}
 await page.goto('http://127.0.0.1:4174/html5_lv2/#ref-2.2.2/REF-2.2.2-request-submit');await expect(page.locator('[id="REF-2.2.2-request-submit"]').getByRole('heading',{level:3})).toBeFocused();
});
test('REF-2.2.2 run every minimal example in Chromium',async({page})=>{
 await page.goto('about:blank');
 expect(Object.keys(outputs).sort()).toEqual(items.filter(i=>i.example).map(i=>i.id.replace('REF-2.2.2-','')).sort());
 for(const [id,expected] of Object.entries(outputs)){
  const actual=await page.evaluate(source=>{const logs=[];new Function('console',source)({log:(...args)=>logs.push(args.map(String).join(' '))});return logs;},code(id));
  expect(actual,id).toEqual(expected);
 }
});
