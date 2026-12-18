import {chromium} from '@playwright/test';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
// Fixed responses are fulfilled by Playwright; browser security decisions are real.
// No actual TLS handshake is claimed for the .test origins.
export async function observeContexts(browser){
 const ctx=await browser.newContext({geolocation:{latitude:35,longitude:139},serviceWorkers:'block'});
 const received=[];
 try{
  await ctx.route('**/*',async route=>{
   const u=new URL(route.request().url());
   if(!['lesson.test','127.0.0.1'].includes(u.hostname))return route.abort();
   received.push(u.href);
   if(u.pathname==='/data')return route.fulfill({contentType:'text/plain',body:'fixture',headers:{'Access-Control-Allow-Origin':'*'}});
   if(u.pathname==='/parent')return route.fulfill({contentType:'text/html',body:'<!doctype html><iframe src="https://lesson.test/child"></iframe>'});
   return route.fulfill({contentType:'text/html',body:'<!doctype html><title>Security experiment</title>'});
  });
  const page=await ctx.newPage();
  const inspect=target=>target.evaluate(async()=>{
   const result={protocol:location.protocol,secure:isSecureContext,subtle:typeof crypto.subtle,random:typeof crypto.getRandomValues};
   if(crypto.subtle){const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('abc'));result.digest=Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('');}
   return result;
  });
  const mixed=()=>page.evaluate(async()=>{try{return await (await fetch('http://lesson.test/data')).text();}catch(e){return e.name;}});
  await page.goto('http://lesson.test/');const http=await inspect(page),httpFetch=await mixed();
  await page.goto('https://lesson.test/');const https=await inspect(page);received.length=0;
  const mixedFetch=await mixed(),mixedReachedFixture=received.includes('http://lesson.test/data');
  await ctx.grantPermissions(['geolocation'],{origin:'https://lesson.test'});
  const granted=await page.evaluate(async()=>({state:(await navigator.permissions.query({name:'geolocation'})).state,position:await new Promise((resolve,reject)=>navigator.geolocation.getCurrentPosition(p=>resolve([p.coords.latitude,p.coords.longitude]),reject,{timeout:3000}))}));
  await ctx.clearPermissions();
  await page.goto('http://127.0.0.1:4250/');const loopback=await inspect(page);
  await page.goto('http://lesson.test/parent');const child=page.frames().find(f=>f.url()==='https://lesson.test/child');if(!child)throw Error('Missing child frame');
  const frame=await inspect(child);
  return {http,https,loopback,frame,httpFetch,mixedFetch,mixedReachedFixture,granted};
 }finally{await ctx.close();}
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 const browser=await chromium.launch();try{console.log(JSON.stringify(await observeContexts(browser),null,2));}finally{await browser.close();}
}
