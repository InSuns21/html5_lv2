import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../../content/reference/2.2.3.json',import.meta.url),'utf8'));
const items=doc.sections.flatMap(s=>s.items);
const code=id=>items.find(i=>i.id==='REF-2.2.3-'+id).example.code;
const outputs={
  "window": {
    "logs": [
      "true true"
    ],
    "mode": "sync"
  },
  "document": {
    "logs": [
      "true"
    ],
    "mode": "sync"
  },
  "url-constructor": {
    "logs": [
      "/a"
    ],
    "mode": "sync"
  },
  "onresize": {
    "logs": [
      "resize"
    ],
    "mode": "sync"
  },
  "inner-width": {
    "logs": [
      "number"
    ],
    "mode": "sync"
  },
  "inner-height": {
    "logs": [
      "number"
    ],
    "mode": "sync"
  },
  "outer-width": {
    "logs": [
      "number"
    ],
    "mode": "sync"
  },
  "outer-height": {
    "logs": [
      "number"
    ],
    "mode": "sync"
  },
  "screen-x": {
    "logs": [
      "number true"
    ],
    "mode": "sync"
  },
  "screen-y": {
    "logs": [
      "number true"
    ],
    "mode": "sync"
  },
  "scroll-x": {
    "logs": [
      "number true"
    ],
    "mode": "sync"
  },
  "scroll-y": {
    "logs": [
      "number true"
    ],
    "mode": "sync"
  },
  "alert": {
    "logs": [
      "undefined"
    ],
    "mode": "alert"
  },
  "confirm": {
    "logs": [
      "true"
    ],
    "mode": "confirm"
  },
  "prompt": {
    "logs": [
      "3"
    ],
    "mode": "prompt"
  },
  "open": {
    "logs": [
      "true"
    ],
    "mode": "click"
  },
  "close": {
    "logs": [
      "undefined true"
    ],
    "mode": "click"
  },
  "closed": {
    "logs": [
      "false"
    ],
    "mode": "sync"
  },
  "scroll-to": {
    "logs": [
      "100"
    ],
    "mode": "sync"
  },
  "scroll-by": {
    "logs": [
      "150"
    ],
    "mode": "sync"
  },
  "move-to": {
    "logs": [
      "function"
    ],
    "mode": "sync"
  },
  "resize-to": {
    "logs": [
      "function"
    ],
    "mode": "sync"
  },
  "post-message": {
    "logs": [
      "undefined",
      "1"
    ],
    "mode": "async"
  },
  "message-event": {
    "logs": [
      "true"
    ],
    "mode": "async"
  },
  "data": {
    "logs": [
      "7"
    ],
    "mode": "async"
  },
  "origin": {
    "logs": [
      "true"
    ],
    "mode": "async"
  },
  "source": {
    "logs": [
      "true"
    ],
    "mode": "async"
  },
  "set-timeout": {
    "logs": [
      "A",
      "true",
      "B",
      "M",
      "C"
    ],
    "mode": "async"
  },
  "set-interval": {
    "logs": [
      "1",
      "2",
      "3"
    ],
    "mode": "async"
  },
  "clear-timeout": {
    "logs": [
      "undefined"
    ],
    "mode": "quiet"
  },
  "clear-interval": {
    "logs": [
      "undefined"
    ],
    "mode": "quiet"
  },
  "load-event": {
    "logs": [
      "load"
    ],
    "mode": "sync"
  },
  "resize-event": {
    "logs": [
      "resize"
    ],
    "mode": "sync"
  },
  "scroll-event": {
    "logs": [
      "scroll"
    ],
    "mode": "sync"
  },
  "add-listener": {
    "logs": [
      "once"
    ],
    "mode": "sync"
  },
  "remove-listener": {
    "logs": [
      "1"
    ],
    "mode": "sync"
  }
};
test('REF-2.2.3 dictionary search, anchors, reciprocal links, theme and public path',async({page})=>{
 await page.goto('/#references');await page.locator('#catalog-search').fill('Window.postMessage');
 const result=page.locator('#results').getByRole('link',{name:'Window.postMessage()',exact:true});await expect(result).toHaveCount(1);await result.focus();await page.keyboard.press('Enter');
 const item=page.locator('[id="REF-2.2.3-post-message"]');await expect(item.getByRole('heading',{level:3})).toBeFocused();await expect(item.locator('pre code').last()).toHaveText(code('post-message'));
 await page.getByRole('navigation',{name:'関連講義'}).getByRole('link',{name:/DAY-16/}).click();
 await page.getByRole('navigation',{name:'関連API・用語'}).getByRole('link',{name:/REF-2.2.3/}).click();
 for(const s of doc.sections){await page.goto('/#ref-2.2.3/'+s.id);await expect(page.locator('[id="'+s.id+'"]').getByRole('heading',{level:2})).toBeFocused();}
 for(const scheme of ['light','dark']){await page.emulateMedia({colorScheme:scheme});for(const width of [360,1280]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}}
 await page.goto('http://127.0.0.1:4174/html5_lv2/#ref-2.2.3/REF-2.2.3-prompt');await expect(page.locator('[id="REF-2.2.3-prompt"]').getByRole('heading',{level:3})).toBeFocused();
});
test('REF-2.2.3 all minimal examples on a real same-origin document',async({page})=>{
 expect(Object.keys(outputs).sort()).toEqual(items.filter(i=>i.example).map(i=>i.id.replace('REF-2.2.3-','')).sort());
 await page.goto('/#ref-2.2.3');
 for(const [id,{logs,mode}] of Object.entries(outputs)){
  if(mode==='alert'||mode==='confirm')page.once('dialog',d=>d.accept());
  if(mode==='prompt')page.once('dialog',d=>d.accept('3'));
  await page.evaluate(source=>{window.ref223Logs=[];new Function('console',source)({log:(...args)=>window.ref223Logs.push(args.map(String).join(' '))});},code(id));
  if(mode==='click')await page.getByRole('button',{name:id==='open'?'開く':'開閉',exact:true}).click();
  await expect.poll(()=>page.evaluate(()=>window.ref223Logs),{message:id}).toEqual(logs);
  if(mode==='quiet'||id==='set-interval'){await page.waitForTimeout(40);expect(await page.evaluate(()=>window.ref223Logs),id).toEqual(logs);}
 }
});
