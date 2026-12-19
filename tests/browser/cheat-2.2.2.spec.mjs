import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../../content/cheatsheets/2.2.2.json',import.meta.url),'utf8'));
const holes=doc.sections.flatMap(s=>s.blocks).filter(b=>b.type==='cloze');
test('CHEAT-2.2.2 actual sheet controls, weak filter, print, theme and links',async({page})=>{
 await page.goto('/#cheat-2.2.2');await expect(page.getByRole('heading',{level:1})).toContainText('CHEAT-2.2.2');
 const first=page.locator('[id="CHEAT-2.2.2-h01"]'),last=page.locator('[id="CHEAT-2.2.2-h53"]');
 await expect(page.locator('details.cloze')).toHaveCount(holes.length);await expect(first.locator('.cloze-answer')).toBeHidden();
 await page.getByRole('button',{name:'全解答を表示'}).click();
 for(const h of holes)await expect(page.locator('[id="'+h.id+'"] .cloze-answer')).toHaveText(h.answer);
 await page.locator('[id="CHEAT-2.2.2-s1"]').getByRole('button',{name:'この節の解答を隠す'}).click();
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
 await page.goto('http://127.0.0.1:4174/html5_lv2/#cheat-2.2.2');await expect(page.locator('details.cloze')).toHaveCount(holes.length);
});


test('CHEAT-2.2.2 actual DOM and form answers',async({page})=>{
 await page.goto('about:blank');
 const result=await page.evaluate(()=>{
  const d=document.implementation.createHTMLDocument();
  d.body.innerHTML='<div id="panel">前<span>A</span><!--注-->後</div>';
  const p=d.getElementById('panel');
  const tree=[d.getElementById('missing'),p.firstElementChild.parentNode===p,p.children.length,p.childNodes.length,p.firstChild.nodeType,p.firstElementChild.tagName,p.textContent];
  const el=d.createElement('div');el.hidden=true;const visibility=[el.hasAttribute('hidden')];
  el.setAttribute('hidden','false');visibility.push(el.hidden);el.hidden=false;visibility.push(el.hasAttribute('hidden'));el.style.display='none';visibility.push(el.style.display);el.style.display='';visibility.push(el.style.display);
  const box=d.createElement('div');box.textContent='<b>北</b>';const content=[box.children.length];box.innerHTML='<b>北</b>';content.push(box.children.length,box.textContent);const old=box.firstElementChild;box.innerHTML='<b>南</b>';content.push(old===box.firstElementChild);
  const ul=d.createElement('ul');ul.innerHTML='<li>A</li><li>C</li>';const b=d.createElement('li');b.textContent='B';
  const order=()=>Array.from(ul.children,x=>x.textContent).join(',');
  const mutation=[b.parentNode];ul.insertBefore(b,ul.lastElementChild);mutation.push(order(),ul.appendChild(b)===b,order());ul.removeChild(b);mutation.push(b.parentNode);try{ul.removeChild(b);}catch(e){mutation.push(e.name);}ul.insertBefore(b,null);mutation.push(order());
  const attrEl=d.createElement('div');const attributes=[attrEl.getAttribute('data-zone')];attrEl.setAttribute('data-zone','');attributes.push(attrEl.hasAttribute('data-zone'),attrEl.getAttribute('data-zone'));attrEl.setAttribute('data-zone','east');attrEl.removeAttribute('data-zone');attributes.push(attrEl.hasAttribute('data-zone'));const attr=d.createAttribute('data-zone');attr.value='west';attrEl.setAttributeNode(attr);attributes.push(attr.ownerElement===attrEl);
  d.body.innerHTML='<form id="survey"><input name="count" type="number" min="1" max="5" required value="8"></form>';
  const f=d.forms.namedItem('survey'),n=f.elements.namedItem('count');
  const forms=[typeof n.value,n.valueAsNumber,n.validity.rangeOverflow,f.checkValidity()];n.value='3';forms.push(f.checkValidity(),n.getAttribute('value'));n.setCustomValidity('確認してください');forms.push(f.checkValidity());n.setCustomValidity('');forms.push(f.checkValidity());
  const liveForm=document.createElement('form');liveForm.innerHTML='<input name="v" required>';document.body.append(liveForm);
  const logs=[];liveForm.elements.namedItem('v').addEventListener('invalid',()=>logs.push('invalid'));
  liveForm.addEventListener('submit',e=>{e.preventDefault();logs.push(e.defaultPrevented);});
  try{liveForm.requestSubmit();liveForm.elements.namedItem('v').value='ok';liveForm.requestSubmit();}finally{liveForm.remove();}
  return {tree,visibility,content,mutation,attributes,forms,logs};
 });
 const answer=(section,index)=>doc.sections[section].blocks.filter(b=>b.type==='cloze')[index].answer;
 const check=(actual,section,indices)=>expect(actual.map(String)).toEqual(indices.map(i=>answer(section,i)));
 check(result.tree,0,[2,3,4,5,6,7,8]);
 expect(result.visibility).toEqual([true,true,false,'none','']);expect(String(result.visibility[1])).toBe(answer(1,1));expect(result.visibility[3]).toBe(answer(1,3));
 check(result.content,2,[2,3,4,5]);
 check(result.mutation.slice(0,6),3,[1,3,4,5,7,8]);expect(result.mutation[6]).toBe('A,C,B');
 expect(result.attributes).toEqual([null,true,'',false,true]);check([result.attributes[0],result.attributes[1],result.attributes[3],result.attributes[4]],4,[0,1,4,7]);
 check(result.forms.slice(0,7),5,[2,3,4,5,6,7,8]);expect(result.forms[7]).toBe(true);expect(result.logs).toEqual(['invalid',true]);
});
