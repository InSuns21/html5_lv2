import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../../content/cheatsheets/2.5.3.json',import.meta.url),'utf8'));
const holes=doc.sections.flatMap(s=>s.blocks).filter(b=>b.type==='cloze');
test('CHEAT-2.5.3 actual sheet controls, weak filter, print, theme and links',async({page})=>{
 await page.goto('/#cheat-2.5.3');await expect(page.getByRole('heading',{level:1})).toContainText('CHEAT-2.5.3');
 const first=page.locator('[id="CHEAT-2.5.3-h01"]'),last=page.locator('[id="CHEAT-2.5.3-h36"]');
 await expect(page.locator('details.cloze')).toHaveCount(holes.length);await expect(first.locator('.cloze-answer')).toBeHidden();
 await page.getByRole('button',{name:'全解答を表示'}).click();
 for(const h of holes)await expect(page.locator('[id="'+h.id+'"] .cloze-answer')).toHaveText(h.answer);
 await page.locator('[id="CHEAT-2.5.3-s1"]').getByRole('button',{name:'この節の解答を隠す'}).click();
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
 await expect(page.locator('a[href="#lab-25"]').last()).toBeVisible();
 await page.goto('http://127.0.0.1:4174/html5_lv2/#cheat-2.5.3');await expect(page.locator('details.cloze')).toHaveCount(holes.length);
});

test('CHEAT-2.5.3 actual FileList and FileReader code reading',async({page})=>{
 await page.goto('/#cheat-2.5.3');
 const actual=await page.evaluate(async()=>{
  const file=new File(['AあB'],'note.txt',{type:'TEXT/PLAIN',lastModified:0});
  const data=new DataTransfer();data.items.add(file);
  const files=data.files;
  const b=new Blob(['AB'],{type:'text/plain'});
  async function read(method){const r=new FileReader();return new Promise((resolve,reject)=>{r.onload=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.onabort=()=>reject(new Error('aborted'));r[method](b);});}
  const buffer=await read('readAsArrayBuffer');
  const r=new FileReader(),initial=String(r.readyState);
  const events=[];r.onabort=()=>events.push('abort');r.onloadend=()=>events.push('loadend');r.onload=()=>events.push('load');
  const returnValue=String(r.readAsText(b)),loading=String(r.readyState);
  let collision;try{r.readAsText(b);}catch(e){collision=e.name;}
  r.abort();
  return {missing:String(files.item(files.length)),bytes:String(file.size),slice:String(file.slice(1,4).size),tail:String(file.slice(-1).size),type:file.slice(1,4).type,text:await read('readAsText'),buffer:String(buffer.byteLength),dataURL:await read('readAsDataURL'),returnValue,initial,loading,done:String(r.readyState),collision,aborted:String(r.result),events};
 });
 const answer=n=>holes.find(h=>h.id==='CHEAT-2.5.3-h'+String(n).padStart(2,'0')).answer;
 expect(actual).toEqual({missing:answer(5),bytes:answer(9),slice:answer(12),tail:answer(13),type:'',text:answer(20),buffer:answer(22),dataURL:answer(24),returnValue:answer(25),initial:answer(27),loading:answer(28),done:answer(29),collision:answer(32),aborted:answer(36),events:['abort','loadend']});
});
