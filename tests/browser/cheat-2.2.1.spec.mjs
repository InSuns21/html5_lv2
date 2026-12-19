import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../../content/cheatsheets/2.2.1.json',import.meta.url),'utf8'));
const holes=doc.sections.flatMap(s=>s.blocks).filter(b=>b.type==='cloze');
test('CHEAT-2.2.1 actual sheet controls, weak filter, print, theme and links',async({page})=>{
 await page.goto('/#cheat-2.2.1');await expect(page.getByRole('heading',{level:1})).toContainText('CHEAT-2.2.1');
 const first=page.locator('[id="CHEAT-2.2.1-h01"]'),last=page.locator('[id="CHEAT-2.2.1-h51"]');
 await expect(page.locator('details.cloze')).toHaveCount(holes.length);await expect(first.locator('.cloze-answer')).toBeHidden();
 await page.getByRole('button',{name:'全解答を表示'}).click();
 for(const h of holes)await expect(page.locator('[id="'+h.id+'"] .cloze-answer')).toHaveText(h.answer);
 await page.locator('[id="CHEAT-2.2.1-s1"]').getByRole('button',{name:'この節の解答を隠す'}).click();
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
 await expect(page.locator('a[href="#lab-14"]').last()).toBeVisible();
 await page.goto('http://127.0.0.1:4174/html5_lv2/#cheat-2.2.1');await expect(page.locator('details.cloze')).toHaveCount(holes.length);
});
test('CHEAT-2.2.1 event dispatch and form semantics',async({page})=>{
 await page.goto('about:blank');
 const actual=await page.evaluate(()=>{
  const t=new EventTarget();let count=0;const f=()=>count++;
  t.addEventListener('ready',f,{once:true});t.dispatchEvent(new Event('ready'));t.dispatchEvent(new Event('ready'));
  let capture=0;const g=()=>capture++;t.addEventListener('ready',g,true);t.removeEventListener('ready',g);t.dispatchEvent(new Event('ready'));
  let detail;t.addEventListener('custom',e=>detail=e.detail);t.dispatchEvent(new CustomEvent('custom',{detail:7}));
  t.addEventListener('cancel',e=>e.preventDefault());const canceled=t.dispatchEvent(new Event('cancel',{cancelable:true}));
  const p=document.createElement('div'),c=document.createElement('button');p.append(c);document.body.append(p);
  const order=[];let target,current;p.addEventListener('x',()=>order.push('P'),true);c.addEventListener('x',()=>order.push('C'));p.addEventListener('x',e=>{order.push('B');target=e.target===c;current=e.currentTarget===p;});
  c.dispatchEvent(new Event('x',{bubbles:true}));
  let bubbled=false;c.addEventListener('stop',e=>e.stopPropagation());p.addEventListener('stop',()=>bubbled=true);c.dispatchEvent(new Event('stop',{bubbles:true}));
  t.addEventListener('passive',e=>e.preventDefault(),{passive:true});const pe=new Event('passive',{cancelable:true});t.dispatchEvent(pe);
  const ev=new Event('x');
  const form=document.createElement('form');form.innerHTML='<input required>';document.body.append(form);const input=form.firstElementChild;const events=[];
  input.addEventListener('invalid',()=>events.push('invalid'));input.addEventListener('input',()=>events.push('input'));form.addEventListener('submit',e=>{e.preventDefault();events.push('submit');});
  form.requestSubmit();input.value='ok';form.requestSubmit();form.remove();p.remove();
  return {count,capture,detail,canceled,order:order.join(','),target,current,bubbled,passive:pe.defaultPrevented,bubbles:ev.bubbles,cancelable:ev.cancelable,events};
 });
 const answer=(s,i)=>doc.sections[s].blocks.filter(x=>x.type==='cloze')[i].answer;
 expect(String(actual.count)).toBe(answer(1,2));expect(actual.capture).toBe(1);expect(String(actual.detail)).toBe(answer(1,4));expect(String(actual.canceled)).toBe(answer(1,6));
 expect(actual.order).toBe(answer(2,4));expect(String(actual.target)).toBe(answer(2,2));expect(String(actual.current)).toBe(answer(2,3));expect(actual.bubbled).toBe(false);expect(actual.passive).toBe(false);expect(String(actual.bubbles)).toBe(answer(2,8));expect(String(actual.cancelable)).toBe(answer(2,8));expect(actual.events).toEqual(['invalid','submit']);
});
