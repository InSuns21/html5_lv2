import {test,expect} from '@playwright/test';
import {readdirSync,readFileSync} from 'node:fs';
const dir=new URL('../../content/reference/',import.meta.url);
const docs=readdirSync(dir).filter(n=>n.endsWith('.json')).sort().map(n=>JSON.parse(readFileSync(new URL(n,dir),'utf8')));
const base='http://127.0.0.1:4174/html5_lv2/';
for(const d of docs)test(d.id+' real public dictionary, anchors, keyboard search and responsive themes',async({page})=>{
 const route='#'+d.id.toLowerCase(), items=d.sections.flatMap(s=>s.items), first=items[0], last=items.at(-1);
 const href=i=>route+'/'+encodeURIComponent(i.id);
 const article=i=>page.locator('[id="'+i.id+'"]').getByRole('heading',{level:3});
 await page.goto(base+href(first));
 await expect(article(first)).toBeFocused();
 await expect(page.locator('article.reference-item')).toHaveCount(items.length);
 expect(await page.locator('article.reference-item').evaluateAll(nodes=>nodes.map(n=>n.id))).toEqual(items.map(i=>i.id));
 const nav=page.getByRole('navigation',{name:'種類別索引'});
 await expect(nav.locator('a')).toHaveCount(items.length);
 expect((await nav.locator('a').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('href')))).sort()).toEqual(items.map(href).sort());
 await nav.locator('a[href="'+href(last)+'"]').click();
 await expect(article(last)).toBeFocused();
 await page.goto(base+route+'/'+encodeURIComponent(d.sections[0].id));
 await expect(page.locator('[id="'+d.sections[0].id+'"]').getByRole('heading',{level:2})).toBeFocused();
 const theme=page.getByRole('button',{name:/テーマ/});
 for(const mode of ['light','dark']){
  for(let n=0;n<3&&(await page.locator('html').getAttribute('data-theme'))!==mode;n++)await theme.click();
  await expect(page.locator('html')).toHaveAttribute('data-theme',mode);
  for(const width of [360,1280]){
   await page.setViewportSize({width,height:900});
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
  }
 }
 await page.goto(base+'#references');
 const query=page.locator('#catalog-search'), result=page.locator('#results a[href="'+href(first)+'"]');
 await query.fill(first.name);await expect(result).toHaveCount(1);
 if(first.aliases.length){await query.fill(first.aliases[0]);await expect(result).toHaveCount(1);}
 await result.focus();await page.keyboard.press('Enter');await expect(article(first)).toBeFocused();
});
