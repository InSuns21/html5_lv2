import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../../content/reference/2.8.1.json',import.meta.url),'utf8'));
const items=doc.sections.flatMap(s=>s.items);
const code=id=>items.find(i=>i.id==='REF-2.8.1-'+id).example.code;
test('REF-2.8.1 real dictionary, deep links, old anchors and layout',async({page})=>{
 await page.goto('/#ref-2.8.1/REF-2.8.1-post-message');
 const item=page.locator('[id="REF-2.8.1-post-message"]');
 await expect(item.getByRole('heading',{level:3})).toBeFocused();
 await expect(item.getByText('DataCloneError',{exact:false})).toBeVisible();
 await expect(item.locator('pre code').last()).toHaveText(code('post-message'));
 await page.goto('/#ref-2.8.1/REF-2.8.1-s3');
 await expect(page.locator('[id="REF-2.8.1-s3"]').getByRole('heading',{level:2})).toBeFocused();
 await page.getByRole('navigation',{name:'関連講義'}).getByRole('link',{name:/DAY-31/}).click();
 await page.getByRole('navigation',{name:'関連API・用語'}).getByRole('link',{name:/REF-2.8.1/}).click();
 for(const width of [360,1280]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}
 await page.goto('http://127.0.0.1:4174/html5_lv2/#ref-2.8.1/REF-2.8.1-post-message');
 await expect(page.locator('[id="REF-2.8.1-post-message"]').getByRole('heading',{level:3})).toBeFocused();
});
test('REF-2.8.1 actual example snippets, Worker environment, transfer and errors',async({page})=>{
 await page.route('http://127.0.0.1:4173/worker-ref-test',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><title>Fixed worker test</title>'}));
 await page.goto('http://127.0.0.1:4173/worker-ref-test');
 const result=await page.evaluate(async snippets=>{
 const url=URL.createObjectURL(new Blob([`self.onmessage=e=>{if(e.data==='error')throw new Error('worker-failure');else if(e.data==='env')self.postMessage([typeof document,typeof window,typeof self]);else self.postMessage(e.data instanceof ArrayBuffer?Array.from(new Uint8Array(e.data)):e.data);}`],{type:'text/javascript'}));
 const worker=new Worker(url);const log=[];const output={log:(...v)=>log.push(v.join(' '))};
 const run=s=>new Function('worker','console',s)(worker,output);
 const receive=s=>new Promise(resolve=>{worker.onmessage=e=>resolve(e.data);run(s);});
 try{
 const sent=await receive(snippets.post);
 const clone=await receive(snippets.clone);
 const transfer=await receive(snippets.transfer);
 run(snippets.cloneError);
 const env=await receive("worker.postMessage('env')");
 const asyncError=await new Promise(resolve=>{worker.onerror=e=>{e.preventDefault();resolve([e.message.includes('worker-failure'),typeof e.filename==='string',e.lineno>0]);};worker.postMessage('error');});
 const terminated=run(snippets.terminate);
 return {sent,clone,transfer,log,env,asyncError,terminated:typeof terminated};
 }finally{worker.terminate();URL.revokeObjectURL(url);}
 },{post:code('post-message'),clone:code('clone'),transfer:code('transfer'),cloneError:code('clone-error'),terminate:code('terminate')});
 expect(result).toEqual({sent:{x:5},clone:{x:5},transfer:[7,8,9],log:['0','DataCloneError'],env:['undefined','undefined','object'],asyncError:[true,true,true],terminated:'undefined'});
});
