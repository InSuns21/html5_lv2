import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../../content/reference/2.2.1.json',import.meta.url),'utf8'));
const items=doc.sections.flatMap(s=>s.items);
const code=id=>items.find(i=>i.id==='REF-2.2.1-'+id).example.code;
const outputs={
  "load": [
    "load"
  ],
  "DOMContentLoaded": [
    "DOMContentLoaded"
  ],
  "handler": [
    "new",
    "listener"
  ],
  "event-target-constructor": [
    "true"
  ],
  "add-event-listener": [
    "once"
  ],
  "remove-event-listener": [
    "hit"
  ],
  "dispatch-event": [
    "during",
    "false"
  ],
  "event-constructor": [
    "x false false false"
  ],
  "custom-event": [
    "A"
  ],
  "detail": [
    "42"
  ],
  "capture": [
    "1"
  ],
  "bubble": [
    "3"
  ],
  "target": [
    "true"
  ],
  "current-target": [
    "true"
  ],
  "phase": [
    "2"
  ],
  "bubbles": [
    "true"
  ],
  "cancelable": [
    "false"
  ],
  "default-prevented": [
    "true"
  ],
  "prevent-default": [
    "false true"
  ],
  "stop-propagation": [
    "first",
    "second"
  ],
  "stop-immediate": [
    "first"
  ],
  "blur": [
    "blur false"
  ],
  "focus": [
    "focus false"
  ],
  "change": [
    "change false"
  ],
  "input": [
    "input false"
  ],
  "contextmenu": [
    "contextmenu false"
  ],
  "invalid": [
    "invalid false",
    "false"
  ],
  "select": [
    "select false"
  ],
  "submit": [
    "submit true"
  ],
  "keydown": [
    "keydown false"
  ],
  "keypress": [
    "keypress false"
  ],
  "keyup": [
    "keyup false"
  ],
  "key": [
    "A"
  ],
  "code": [
    "KeyA"
  ],
  "repeat": [
    "true"
  ],
  "click": [
    "click false"
  ],
  "dblclick": [
    "dblclick false"
  ],
  "mousedown": [
    "mousedown false"
  ],
  "mouseup": [
    "mouseup false"
  ],
  "mousemove": [
    "mousemove false"
  ],
  "mouseover": [
    "mouseover false"
  ],
  "mouseout": [
    "mouseout false"
  ],
  "wheel": [
    "3 1"
  ],
  "scroll": [
    "scroll false"
  ],
  "button": [
    "0"
  ],
  "buttons": [
    "1"
  ],
  "client-x": [
    "20"
  ],
  "dragstart": [
    "dragstart false"
  ],
  "drag": [
    "drag false"
  ],
  "dragenter": [
    "dragenter false"
  ],
  "dragover": [
    "dragover false"
  ],
  "dragleave": [
    "dragleave false"
  ],
  "drop": [
    "drop false"
  ],
  "dragend": [
    "dragend false"
  ],
  "data-transfer": [
    "A"
  ],
  "touchstart": [
    "1 7"
  ],
  "touchmove": [
    "1 7"
  ],
  "touchend": [
    "0 7"
  ],
  "touches": [
    "0"
  ],
  "changed-touches": [
    "0"
  ],
  "target-touches": [
    "0"
  ]
};
test('event dictionary search, keyboard anchor, theme and public route',async({page})=>{
 await page.goto('/#references');await page.locator('#catalog-search').fill('EventTarget.dispatchEvent');
 const result=page.locator('#results').getByRole('link',{name:'EventTarget.dispatchEvent()',exact:true});await expect(result).toHaveCount(1);await result.focus();await page.keyboard.press('Enter');
 const item=page.locator('[id="REF-2.2.1-dispatch-event"]');await expect(item.getByRole('heading',{level:3})).toBeFocused();await expect(item.locator('pre code').last()).toHaveText(code('dispatch-event'));
 for(const s of doc.sections){await page.goto('/#ref-2.2.1/'+s.id);await expect(page.locator('[id="'+s.id+'"]').getByRole('heading',{level:2})).toBeFocused();}
 for(const scheme of ['light','dark']){await page.emulateMedia({colorScheme:scheme});for(const width of [360,1280]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}}
 await page.goto('http://127.0.0.1:4174/html5_lv2/#ref-2.2.1/REF-2.2.1-dispatch-event');await expect(page.locator('[id="REF-2.2.1-dispatch-event"]').getByRole('heading',{level:3})).toBeFocused();
});
test('every minimal example in Chromium',async({page})=>{
 await page.goto('about:blank');
 expect(Object.keys(outputs).sort()).toEqual(items.filter(i=>i.example).map(i=>i.id.replace('REF-2.2.1-','')).sort());
 for(const [id,expected] of Object.entries(outputs)){
  const actual=await page.evaluate(source=>{const logs=[];new Function('console',source)({log:(...args)=>logs.push(args.map(String).join(' '))});return logs;},code(id));
  expect(actual,id).toEqual(expected);
 }
});
