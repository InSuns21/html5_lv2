import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../../content/reference/2.3.1.json',import.meta.url),'utf8'));
const items=doc.sections.flatMap(s=>s.items);
const code=id=>items.find(i=>i.id==='REF-2.3.1-'+id).example.code;
const outputs={
  "canvas": [
    "0"
  ],
  "get-context": [
    "true true"
  ],
  "canvas-context": [
    "true"
  ],
  "svg": [
    "0"
  ],
  "begin-path": [
    "0"
  ],
  "move-to": [
    "true"
  ],
  "line-to": [
    "255"
  ],
  "close-path": [
    "255"
  ],
  "rect": [
    "0",
    "255"
  ],
  "stroke": [
    "255 0"
  ],
  "fill": [
    "255 0"
  ],
  "is-point-in-path": [
    "true false"
  ],
  "fill-style": [
    "255"
  ],
  "stroke-style": [
    "255"
  ],
  "line-width": [
    "3"
  ],
  "fill-rect": [
    "255 false"
  ],
  "stroke-rect": [
    "255 0"
  ],
  "clear-rect": [
    "0 255"
  ],
  "arc": [
    "255 0",
    "IndexSizeError"
  ],
  "arc-to": [
    "255 255",
    "IndexSizeError"
  ],
  "bezier": [
    "255"
  ],
  "quadratic": [
    "255"
  ],
  "font": [
    "true"
  ],
  "measure-text": [
    "true 0"
  ],
  "fill-text": [
    "true"
  ],
  "stroke-text": [
    "true"
  ],
  "save": [
    "#ff0000"
  ],
  "restore": [
    "3"
  ],
  "clip": [
    "255 0",
    "255"
  ],
  "translate": [
    "0 255"
  ],
  "scale": [
    "2 3",
    "255"
  ],
  "rotate": [
    "0 1 -1 0"
  ],
  "set-transform": [
    "2 3 4 5",
    "true"
  ],
  "get-transform": [
    "3"
  ],
  "global-alpha": [
    "true",
    "0.5"
  ],
  "global-composite": [
    "0 255"
  ],
  "draw-image": [
    "255 0"
  ],
  "create-image-data": [
    "2 3 24 true",
    "IndexSizeError"
  ],
  "image-data": [
    "2 1 255 255"
  ],
  "image-data-array": [
    "255 0"
  ],
  "get-image-data": [
    "255"
  ],
  "put-image-data": [
    "255 0"
  ]
};
test('Canvas dictionary search, keyboard anchor, theme and public route',async({page})=>{
 await page.goto('/#references');await page.locator('#catalog-search').fill('CanvasRenderingContext2D.fillRect');
 const result=page.locator('#results').getByRole('link',{name:'CanvasRenderingContext2D.fillRect()',exact:true});await expect(result).toHaveCount(1);await result.focus();await page.keyboard.press('Enter');
 const item=page.locator('[id="REF-2.3.1-fill-rect"]');await expect(item.getByRole('heading',{level:3})).toBeFocused();await expect(item.locator('pre code').last()).toHaveText(code('fill-rect'));
 for(const s of doc.sections){await page.goto('/#ref-2.3.1/'+s.id);await expect(page.locator('[id="'+s.id+'"]').getByRole('heading',{level:2})).toBeFocused();}
 for(const scheme of ['light','dark']){await page.emulateMedia({colorScheme:scheme});for(const width of [360,1280]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}}
 await page.goto('http://127.0.0.1:4174/html5_lv2/#ref-2.3.1/REF-2.3.1-fill-rect');await expect(page.locator('[id="REF-2.3.1-fill-rect"]').getByRole('heading',{level:3})).toBeFocused();
});
test('every Canvas minimal example in Chromium',async({page})=>{
 await page.goto('about:blank');
 expect(Object.keys(outputs).sort()).toEqual(items.filter(i=>i.example).map(i=>i.id.replace('REF-2.3.1-','')).sort());
 for(const [id,expected] of Object.entries(outputs)){
  const actual=await page.evaluate(source=>{const logs=[];new Function('console',source)({log:(...args)=>logs.push(args.map(String).join(' '))});return logs;},code(id));
  expect(actual,id).toEqual(expected);
 }
});
