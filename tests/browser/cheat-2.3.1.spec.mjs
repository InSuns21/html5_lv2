import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../../content/cheatsheets/2.3.1.json',import.meta.url),'utf8'));
const holes=doc.sections.flatMap(s=>s.blocks).filter(b=>b.type==='cloze');
test('CHEAT-2.3.1 actual sheet controls, weak filter, print, theme and links',async({page})=>{
 await page.goto('/#cheat-2.3.1');await expect(page.getByRole('heading',{level:1})).toContainText('CHEAT-2.3.1');
 const first=page.locator('[id="CHEAT-2.3.1-h01"]'),last=page.locator('[id="CHEAT-2.3.1-h60"]');
 await expect(page.locator('details.cloze')).toHaveCount(holes.length);await expect(first.locator('.cloze-answer')).toBeHidden();
 await page.getByRole('button',{name:'全解答を表示'}).click();
 for(const h of holes)await expect(page.locator('[id="'+h.id+'"] .cloze-answer')).toHaveText(h.answer);
 await page.locator('[id="CHEAT-2.3.1-s1"]').getByRole('button',{name:'この節の解答を隠す'}).click();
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
 await expect(page.locator('a[href="#lab-20"]').last()).toBeVisible();
 await page.goto('http://127.0.0.1:4174/html5_lv2/#cheat-2.3.1');await expect(page.locator('details.cloze')).toHaveCount(holes.length);
});
test('CHEAT-2.3.1 canvas drawing, state, coordinates and pixels',async({page})=>{
 await page.goto('about:blank');
 const actual=await page.evaluate(()=>{
  const fresh=()=>{const c=document.createElement('canvas');c.width=c.height=100;return c.getContext('2d');};
  const pixel=(ctx,x,y)=>Array.from(ctx.getImageData(x,y,1,1).data).join(',');
  const o={};let ctx=fresh();o.type=ctx.constructor.name;ctx.canvas.style.width='200px';o.width=ctx.canvas.width;
  ctx.fillStyle='#ff0000';ctx.fillRect(10,10,20,20);ctx.clearRect(15,15,5,5);o.red=pixel(ctx,12,12);o.clear=pixel(ctx,16,16);
  ctx=fresh();ctx.beginPath();ctx.rect(0,0,20,20);ctx.fillRect(50,50,10,10);o.path=[ctx.isPointInPath(55,55)];ctx.clearRect(0,0,100,100);o.path.push(ctx.isPointInPath(10,10));ctx.beginPath();o.path.push(ctx.isPointInPath(10,10));
  try{ctx.arc(0,0,-1,0,Math.PI)}catch(e){o.arc=e.name;}
  ctx=fresh();ctx.font='20px sans-serif';o.text=[ctx.measureText('Map').width>0,ctx.textBaseline];
  ctx.beginPath();ctx.rect(0,0,20,20);ctx.fillText('Map',40,40);ctx.strokeText('Map',40,60);o.text.push(ctx.isPointInPath(10,10),ctx.isPointInPath(50,50));
  ctx=fresh();ctx.fillStyle='red';ctx.save();ctx.beginPath();ctx.rect(0,0,20,20);ctx.clip();ctx.fillStyle='blue';ctx.fillRect(0,0,40,40);ctx.restore();ctx.fillRect(30,30,10,10);o.clip=[pixel(ctx,10,10),pixel(ctx,25,25),pixel(ctx,35,35),ctx.isPointInPath(10,10)];
  ctx=fresh();ctx.translate(20,10);ctx.scale(2,3);let p=ctx.getTransform().transformPoint({x:5,y:5});o.transform=[p.x,p.y].join(',');ctx.setTransform(1,0,0,1,0,0);ctx.scale(2,3);ctx.translate(20,10);p=ctx.getTransform().transformPoint({x:5,y:5});o.reverse=[p.x,p.y].join(',');
  ctx=fresh();o.alpha=[ctx.globalAlpha,ctx.globalCompositeOperation];ctx.globalAlpha=.5;ctx.globalAlpha=2;o.alpha.push(ctx.globalAlpha);ctx.globalAlpha=1;ctx.fillStyle='red';ctx.fillRect(0,0,10,10);ctx.globalCompositeOperation='destination-out';ctx.fillRect(0,0,5,5);o.composite=[pixel(ctx,2,2),pixel(ctx,7,7)];
  ctx=fresh();const image=ctx.createImageData(2,1);o.data=[image.data.length,image.data.constructor.name,...image.data];image.data.set([255,0,0,255,0,0,255,255]);ctx.translate(40,0);ctx.globalAlpha=0;ctx.putImageData(image,10,10);o.put=[pixel(ctx,10,10),pixel(ctx,11,10),pixel(ctx,50,10)];
  ctx=fresh();const src=fresh();src.fillStyle='blue';src.fillRect(20,20,10,10);ctx.drawImage(src.canvas,20,20,10,10,40,40,20,20);o.draw=[pixel(ctx,45,45),pixel(ctx,65,65)];
  return o;
 });
 const answer=(s,i)=>doc.sections[s].blocks.filter(x=>x.type==='cloze')[i].answer;
 expect(actual.type).toBe(answer(0,1));expect(String(actual.width)).toBe(answer(0,2));expect(actual.path).toEqual([false,true,false]);expect(String(actual.path[0])).toBe(answer(1,6));expect(String(actual.path[2])).toBe(answer(1,7));
 expect(actual.red).toBe(answer(2,3));expect(actual.clear).toBe(answer(2,4));expect(actual.arc).toBe(answer(3,2));expect(actual.text).toEqual([true,'alphabetic',true,false]);
 expect(actual.clip).toEqual(['0,0,255,255','0,0,0,0','255,0,0,255',true]);
 expect(actual.transform).toBe(answer(6,3));expect(actual.reverse).toBe(answer(6,4));expect(actual.alpha).toEqual([1,'source-over',.5]);expect(String(actual.alpha[2])).toBe(answer(7,2));expect(actual.composite).toEqual(['0,0,0,0','255,0,0,255']);
 expect(String(actual.data[0])).toBe(answer(8,4));expect(actual.data[1]).toBe(answer(8,5));expect(actual.data.slice(2)).toEqual(Array(8).fill(0));expect(actual.put).toEqual(['255,0,0,255','0,0,255,255','0,0,0,0']);expect(actual.draw).toEqual(['0,0,255,255','0,0,0,0']);
});
