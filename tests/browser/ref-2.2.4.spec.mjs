import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../../content/reference/2.2.4.json',import.meta.url),'utf8'));
const items=doc.sections.flatMap(s=>s.items);
const code=id=>items.find(i=>i.id==='REF-2.2.4-'+id).example.code;
// Preserve the old comprehensive DOM regression independently of the new dictionary snippets.
const legacy=[
  "(() => {\n  const doc = document.implementation.createHTMLDocument();\n  doc.body.innerHTML = '<section id=\"menu\"><p class=\"pick\">A</p><div><p class=\"pick special\">B</p></div><p class=\"special\">C</p></section><p class=\"pick\">D</p>';\n  const menu = doc.getElementById('menu');\n  console.log(menu.querySelector('.special, .pick').textContent);\n  console.log([...menu.querySelectorAll('.special, .pick')].map(p => p.textContent).join(','));\n  console.log(menu.querySelectorAll(':scope > .pick').length);\n  console.log(menu.querySelectorAll('body .pick').length);\n  console.log(menu.querySelector('#menu') === null);\n})();",
  "(() => {\n  const list = document.createElement('ul');\n  list.innerHTML = '<li class=\"pick\">A</li><li class=\"pick\">B</li>';\n  const snapshot = list.querySelectorAll('.pick');\n  const live = list.getElementsByClassName('pick');\n  snapshot[0].textContent = 'A!';\n  snapshot[1].remove();\n  const item = document.createElement('li');\n  item.className = 'pick';\n  item.textContent = 'C';\n  list.append(item);\n  console.log([...snapshot].map(p => p.textContent).join(','));\n  console.log([...live].map(p => p.textContent).join(','));\n  console.log(snapshot[1].parentNode === null);\n  console.log(list.querySelectorAll('.pick').length);\n})();",
  "(() => {\n  const doc = document.implementation.createHTMLDocument();\n  const id = 'REF-2.9.2-s4';\n  const p = doc.createElement('p');\n  p.id = id;\n  p.textContent = '対象';\n  doc.body.append(p);\n  try { doc.querySelector('#' + id); }\n  catch (e) { console.log(e.name); }\n  console.log(doc.querySelector('#' + CSS.escape(id)).textContent);\n  console.log(doc.getElementById(id) === p);\n  console.log(doc.querySelector('.missing') === null);\n  console.log(doc.querySelectorAll('.missing').length);\n  try { doc.querySelectorAll('['); }\n  catch (e) { console.log(e.name); }\n})();"
];
test('REF-2.2.4 dictionary, old anchors, reciprocal links, themes and public path',async({page})=>{
 await page.goto('/#ref-2.2.4/REF-2.2.4-query-selector');
 const item=page.locator('[id="REF-2.2.4-query-selector"]');
 await expect(item.getByRole('heading',{level:3})).toBeFocused();
 await expect(item.getByText('SyntaxError',{exact:false})).toBeVisible();
 await expect(item.locator('pre code').last()).toHaveText(code('query-selector'));
 await page.getByRole('navigation',{name:'関連講義'}).getByRole('link',{name:/DAY-12/}).click();
 await page.getByRole('navigation',{name:'関連API・用語'}).getByRole('link',{name:/REF-2.2.4/}).click();
 for(const section of doc.sections){
  await page.goto('/#ref-2.2.4/'+section.id);
  await expect(page.locator('[id="'+section.id+'"]').getByRole('heading',{level:2})).toBeFocused();
 }
 for(const scheme of ['light','dark']){
  await page.emulateMedia({colorScheme:scheme});
  for(const width of [360,1280]){
   await page.setViewportSize({width,height:900});
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
  }
 }
 await page.goto('http://127.0.0.1:4174/html5_lv2/#ref-2.2.4/REF-2.2.4-query-selector-all');
 await expect(page.locator('[id="REF-2.2.4-query-selector-all"]').getByRole('heading',{level:3})).toBeFocused();
});
test('REF-2.2.4 isolated DOM examples and previous full regression',async({browser})=>{
 const context=await browser.newContext();
 try{
  const isolated=await context.newPage();
  await isolated.setContent('<title>Selector experiment</title>');
  const run=snippet=>isolated.evaluate(code=>{const logs=[];new Function('console',code)({log:(...v)=>logs.push(...v)});return logs;},snippet);
  for(const [i,expected] of [['query-selector',['A']],['query-selector-all',['A,B,C,D']],['scope',[1]],['escape',[true]],['remove',[2,true]],['get-element-by-id',[true]]]){
   // Document search includes the D node outside the section.
   await expect(await run(code(i))).toEqual(expected);
  }
  const expected=[['A','A,B,C',1,2,true],['A!,B','A!,C',true,2],['SyntaxError','対象',true,true,0,'SyntaxError']];
  for(const [i,snippet] of legacy.entries())expect(await run(snippet)).toEqual(expected[i]);
 }finally{await context.close();}
});
