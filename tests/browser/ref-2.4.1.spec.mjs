import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../../content/reference/2.4.1.json',import.meta.url),'utf8'));
const items=doc.sections.flatMap(s=>s.items);const get=slug=>items.find(i=>i.id==='REF-2.4.1-'+slug);
test('REF-2.4.1 dictionary search, keyboard, links, themes and public anchor',async({page})=>{
 await page.goto('/#references');await page.locator('#catalog-search').fill('２.４.１ HTMLMediaElement.play()');
 const result=page.locator('#results').getByRole('link',{name:'HTMLMediaElement.play()',exact:true});await expect(result).toHaveCount(1);await result.focus();await page.keyboard.press('Enter');
 const article=page.locator('[id="REF-2.4.1-play"]');await expect(article.getByRole('heading',{level:3})).toBeFocused();await expect(article.locator('pre code').first()).toHaveText(get('play').syntax);
 for(const e of get('play').exceptions)await expect(article.getByText(e.name+' — '+e.condition,{exact:true})).toBeVisible();await expect(page.getByRole('heading',{level:1})).toContainText('REF-2.4.1');
 await page.getByRole('navigation',{name:'関連講義'}).getByRole('link',{name:/DAY-22/}).click();await page.getByRole('navigation',{name:'関連API・用語'}).getByRole('link',{name:/REF-2.4.1/}).click();
 await page.goto('/#ref-2.4.1/REF-2.4.1-s3');await expect(page.locator('[id="REF-2.4.1-s3"]').getByRole('heading',{level:2})).toBeFocused();
 const theme=page.getByRole('button',{name:/テーマ/});for(const mode of ['light','dark']){await theme.click();await expect(page.locator('html')).toHaveAttribute('data-theme',mode);for(const width of [360,1280]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}}
 await page.goto('http://127.0.0.1:4174/html5_lv2/#ref-2.4.1/REF-2.4.1-drawImage');await expect(page.locator('[id="REF-2.4.1-drawImage"]').getByRole('heading',{level:3})).toBeFocused();
});
test('REF-2.4.1 executable minimal examples and native property contracts',async({page})=>{
 await page.goto('about:blank');const logs=[],errors=[];page.on('console',m=>{if(m.type()==='log')logs.push(m.text());});page.on('pageerror',e=>errors.push(e.message));
 for(const i of items.filter(i=>i.example))await page.evaluate(code=>new Function(code)(),i.example.code);
 await expect.poll(()=>logs.includes('AbortError')).toBeTruthy();expect(errors).toEqual([]);
 const actual=await page.evaluate(names=>{const m=document.createElement('audio');return names.map(k=>{let p=m;while(p&&!Object.getOwnPropertyDescriptor(p,k))p=Object.getPrototypeOf(p);const d=p&&Object.getOwnPropertyDescriptor(p,k);return {name:k,exists:!!d,readOnly:!!d&&!d.set};});},items.filter(i=>i.kind==='property').map(i=>i.name.split('.').at(-1)));
 for(const a of actual){expect(a.exists).toBe(true);expect(a.readOnly).toBe(get(a.name).value.readOnly);}
 expect(logs).toContain('true');expect(logs).toContain('false');expect(logs).toContain('0 0');expect(logs).toContain('undefined true');expect(logs).toContain('undefined 0');
});
