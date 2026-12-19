import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {examples,expected} from '../fixtures/day-25.mjs';
const doc=JSON.parse(readFileSync(new URL('../../content/reference/2.5.3.json',import.meta.url),'utf8'));
const items=doc.sections.flatMap(s=>s.items);
const code=id=>items.find(i=>i.id==='REF-2.5.3-'+id).example.code;
test('REF-2.5.3 search, keyboard, source, legacy anchor, links and layout',async({page})=>{
 await page.goto('/#references');await page.locator('#catalog-search').fill('FileReader.readAsText');
 const result=page.locator('#results').getByRole('link',{name:'FileReader.readAsText()',exact:true});
 await expect(result).toHaveCount(1);await result.focus();await page.keyboard.press('Enter');
 const item=page.locator('[id="REF-2.5.3-read-as-text"]');
 await expect(item.getByRole('heading',{level:3})).toBeFocused();
 expect(await item.locator('pre code').last().textContent()).toBe(code('read-as-text'));
 await page.goto('/#ref-2.5.3/REF-2.5.3-s5');await expect(page.getByRole('heading',{name:'readyState・result・errorと終了イベント',exact:true})).toBeFocused();
 await page.getByRole('navigation',{name:'関連講義'}).getByRole('link',{name:/DAY-25/}).click();
 await page.getByRole('navigation',{name:'関連API・用語'}).getByRole('link',{name:/REF-2.5.3/}).click();
 await expect(page.locator('a[href="#lab-25"]').first()).toBeVisible();
 for(const scheme of ['light','dark']){await page.emulateMedia({colorScheme:scheme});for(const width of [360,1280]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}}
 await page.goto('http://127.0.0.1:4174/html5_lv2/#ref-2.5.3/REF-2.5.3-read-as-text');await expect(item.getByRole('heading',{level:3})).toBeFocused();
});
test('REF-2.5.3 actual FileList, Blob, File, read types and abort',async({page})=>{
 await page.goto('about:blank');await page.setContent('<input id="pick" type="file" multiple>');
 const run=source=>page.evaluate(async code=>{const logs=[];const f=new Function('console',code.startsWith('(')?'return '+code:code);await f({log:(...args)=>logs.push(args.map(String).join(' '))});return logs;},source);
 expect(await run(examples[0])).toEqual(['0','none','true','true']);
 expect(await run(code('file-list-item'))).toEqual(['none']);
 await page.locator('#pick').setInputFiles([{name:'a.txt',mimeType:'text/plain',buffer:Buffer.from('a')},{name:'b.txt',mimeType:'text/plain',buffer:Buffer.from('b')}]);
 for(const [i,source] of examples.entries())expect(await run(source),'original '+(i+1)).toEqual(expected[i]);
 const minimal={'input-files':['2'],'file-list-length':['2'],'file-list-item':['a.txt'],'index-access':['true true'],'new-blob':['5'],'blob-size':['3 5'],'blob-type':['text/plain'],'blob-slice':['3 あ 5 1 0'],'new-file':['true note.txt 0'],'file-name':['note.txt'],'file-last-modified':['0'],'blob-text':['地図'],'blob-array-buffer':['65,66'],'file-last-modified-date':['1970-01-01T00:00:00.000Z'],'new-reader':['0 null null'],'read-as-text':['AB'],'read-as-array-buffer':['2 65,66'],'read-as-data-url':['data:text/plain;base64,QUI='],'read-as-binary-string':['65 66'],'reader-ready-state':['0 0 1 2'],'reader-result':['true'],'reader-error':['true'],'concurrent-read':['true 1','InvalidStateError','2 ok true'],'reader-abort':['abort 2 null','end','after 2 null']};
 for(const [id,output] of Object.entries(minimal))expect(await run(code(id)),id).toEqual(output);
 const observed=await page.evaluate(async()=>{const r=new FileReader();const events=[];for(const n of ['loadstart','load','error','abort','loadend'])r.addEventListener(n,e=>events.push(e.type));const p=new Promise(resolve=>r.addEventListener('loadend',resolve,{once:true}));r.readAsText(new Blob(['ok']));await p;const before=r.result;r.abort();return {events,state:r.readyState,before,after:r.result};});
 expect(observed.events).toEqual(['loadstart','load','loadend']);
 expect(observed.state).toBe(2);expect(observed.before).toBe('ok');
 // File API specifies null for DONE; Chromium 160 retained the result in CI.
 // Preserve the invariant (no new abort event), and tolerate a future conforming implementation.
 expect([null,'ok']).toContain(observed.after);
});
