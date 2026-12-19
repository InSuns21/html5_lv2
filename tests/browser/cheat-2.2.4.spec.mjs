import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../../content/cheatsheets/2.2.4.json',import.meta.url),'utf8'));
const holes=doc.sections.flatMap(s=>s.blocks).filter(b=>b.type==='cloze');
test('CHEAT-2.2.4 actual sheet controls, weak filter, print, theme and links',async({page})=>{
 await page.goto('/#cheat-2.2.4');await expect(page.getByRole('heading',{level:1})).toContainText('CHEAT-2.2.4');
 const first=page.locator('[id="CHEAT-2.2.4-h01"]'),last=page.locator('[id="CHEAT-2.2.4-h40"]');
 await expect(page.locator('details.cloze')).toHaveCount(holes.length);await expect(first.locator('.cloze-answer')).toBeHidden();
 await page.getByRole('button',{name:'全解答を表示'}).click();
 for(const h of holes)await expect(page.locator('[id="'+h.id+'"] .cloze-answer')).toHaveText(h.answer);
 await page.locator('[id="CHEAT-2.2.4-s1"]').getByRole('button',{name:'この節の解答を隠す'}).click();
 await expect(first.locator('.cloze-answer')).toBeHidden();await expect(last.locator('.cloze-answer')).toBeVisible();
 await first.locator('summary').focus();await page.keyboard.press('Enter');await expect(first.locator('.cloze-answer')).toBeVisible();
 await first.getByRole('button',{name:'要復習',exact:true}).click();await page.getByLabel('要復習のみ').check();await expect(last).toBeHidden();
 await page.getByLabel('印刷形式').selectOption('show');await page.evaluate(()=>window.dispatchEvent(new Event('beforeprint')));await expect(last.locator('.cloze-answer')).toBeVisible();
 await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')));await expect(last).toBeHidden();
 await page.getByLabel('印刷形式').selectOption('hide');await page.evaluate(()=>window.dispatchEvent(new Event('beforeprint')));await expect(first.locator('.cloze-answer')).toBeHidden();await expect(last).toBeVisible();await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')));
 await page.getByLabel('要復習のみ').uncheck();await page.getByRole('button',{name:'全解答を隠す'}).click();await expect(last.locator('.cloze-answer')).toBeHidden();
 const theme=page.getByRole('button',{name:/テーマ/});await theme.click();await expect(page.locator('html')).toHaveAttribute('data-theme','light');await theme.click();await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
 for(const width of [360,1280]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}
 await page.reload();await expect(page.getByText('要復習 1 / '+holes.length+' 項目')).toBeVisible();
 await page.getByRole('button',{name:'全解答を表示'}).click();
 await expect(page.locator('a[href="#lab-12"]').last()).toBeVisible();
 await page.goto('http://127.0.0.1:4174/html5_lv2/#cheat-2.2.4');await expect(page.locator('details.cloze')).toHaveCount(holes.length);
});

test('CHEAT-2.2.4 actual DOM matching and mutations',async({page})=>{
 await page.goto('about:blank');
 const result=await page.evaluate(()=>{
  const doc=document.implementation.createHTMLDocument();
  doc.body.innerHTML='<section id="menu"><p class="pick">A</p><div><p class="pick special">B</p></div><p class="special">C</p></section><p class="pick">D</p>';
  const menu=doc.getElementById('menu');
  let invalid;try{doc.querySelectorAll('[');}catch(e){invalid=e.name;}
  const selection=[menu.querySelector('.special, .pick').textContent,menu.querySelectorAll('.special, .pick').length,menu.querySelectorAll(':scope > .pick').length,menu.querySelectorAll('body .pick').length,menu.querySelector('#menu'),doc.querySelectorAll('.missing').length,invalid];
  const ul=doc.createElement('ul');ul.innerHTML='<li class="pick">A</li><li class="pick">B</li>';
  const snapshot=ul.querySelectorAll('.pick'),live=ul.getElementsByClassName('pick');
  snapshot[0].textContent='A!';snapshot[1].remove();
  const item=doc.createElement('li');item.setAttribute('class','pick');item.textContent='C';ul.append(item);
  const mutation=[[...snapshot].map(p=>p.textContent).join(','),[...live].map(p=>p.textContent).join(','),snapshot[1].parentNode===null,ul.querySelectorAll('.pick').length];
  snapshot[0].classList.remove('pick');mutation.push(live.length,snapshot.length);
  item.id='x:y';ul.append(item);
  return {selection,mutation,escaped:ul.querySelector('#'+CSS.escape(item.id))===item,outOfRange:[snapshot.item(100),snapshot[100]===undefined],classes:[snapshot instanceof NodeList,live instanceof HTMLCollection]};
 });
 const answer=id=>holes.find(h=>h.id==='CHEAT-2.2.4-h'+String(id).padStart(2,'0')).answer;
 expect(result.selection.map(String)).toEqual(Array.from({length:7},(_,i)=>answer(i+12)));
 expect(result.mutation.map(String)).toEqual(Array.from({length:6},(_,i)=>answer(i+35)));
 expect(result.escaped).toBe(true);expect(result.outOfRange).toEqual([null,true]);expect(result.classes).toEqual([true,true]);
});
