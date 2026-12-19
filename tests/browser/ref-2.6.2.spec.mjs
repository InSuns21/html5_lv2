import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {examples,expected} from '../fixtures/day-27.mjs';
import {startFixtures} from '../../fixtures/server.mjs';
const doc=JSON.parse(readFileSync(new URL('../../content/reference/2.6.2.json',import.meta.url),'utf8'));
const items=doc.sections.flatMap(s=>s.items);
const code=id=>items.find(i=>i.id==='REF-2.6.2-'+id).example.code;
let f;
test.beforeAll(async()=>{f=await startFixtures({portA:0,portB:0});});
test.afterAll(async()=>{await f?.close();});
test('REF-2.6.2 search, keyboard, source, legacy anchor, links and layout',async({page})=>{
 await page.goto('/#references');await page.locator('#catalog-search').fill('XMLHttpRequest.open');
 const result=page.locator('#results').getByRole('link',{name:'XMLHttpRequest.open()',exact:true});
 await expect(result).toHaveCount(1);await result.focus();await page.keyboard.press('Enter');
 const item=page.locator('[id="REF-2.6.2-open"]');
 await expect(item.getByRole('heading',{level:3})).toBeFocused();
 expect(await item.locator('pre code').last().textContent()).toBe(code('open'));
 await page.goto('/#ref-2.6.2/REF-2.6.2-s2');await expect(page.getByRole('heading',{name:'readyStateとHTTPステータス',exact:true})).toBeFocused();
 await page.getByRole('navigation',{name:'関連講義'}).getByRole('link',{name:/DAY-27/}).click();
 await page.getByRole('navigation',{name:'関連API・用語'}).getByRole('link',{name:/REF-2.6.2/}).click();
 await expect(page.locator('a[href="#lab-27"]').first()).toBeVisible();
 for(const scheme of ['light','dark']){await page.emulateMedia({colorScheme:scheme});for(const width of [360,1280]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}}
 await page.goto('http://127.0.0.1:4174/html5_lv2/#ref-2.6.2/REF-2.6.2-open');await expect(item.getByRole('heading',{level:3})).toBeFocused();
});
test('REF-2.6.2 original real HTTP and displayed independent snippets',async({page})=>{
 await page.goto(f.originA);
 const run=source=>page.evaluate(async code=>{const logs=[];const fn=new Function('console',code.startsWith('(')?'return '+code:code);await fn({log:(...args)=>logs.push(args.map(String).join(' '))});return logs;},source);
 for(const [i,source] of examples.entries())expect(await run(source),'original '+(i+1)).toEqual(expected[i]);
 const minimal={'new-xhr':['0'],'open':['1'],'send':['200'],'abort':['0 0'],'ready-state':['0','1'],'readystatechange':['1'],'status':['404'],'response':['42'],'response-text':['42'],'response-xml':['true'],'response-url':['true'],'get-response-header':['fixed null'],'get-all-response-headers':['true'],'upload':['true'],'fetch-comparison':['404 false']};
 for(const [id,output] of Object.entries(minimal))expect(await run(code(id)),id).toEqual(output);
 const observed=await page.evaluate(()=>{const xhr=new XMLHttpRequest();const errors=[];try{xhr.send();}catch(e){errors.push(e.name);}try{xhr.open('TRACE','/api/json');}catch(e){errors.push(e.name);}xhr.open('GET','/api/json');try{xhr.setRequestHeader('bad name','x');}catch(e){errors.push(e.name);}xhr.responseType='arraybuffer';try{void xhr.responseText;}catch(e){errors.push(e.name);}return errors;});
 expect(observed).toEqual(['InvalidStateError','SecurityError','SyntaxError','InvalidStateError']);
});
