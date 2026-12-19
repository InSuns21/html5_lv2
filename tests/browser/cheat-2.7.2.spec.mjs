import {test,expect} from '@playwright/test';
import {startDeviceLab} from '../../content/labs/30/server.mjs';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../../content/cheatsheets/2.7.2.json',import.meta.url),'utf8'));
const holes=doc.sections.flatMap(s=>s.blocks).filter(b=>b.type==='cloze');
test('CHEAT-2.7.2 actual sheet controls, weak filter, print, theme and links',async({page})=>{
 await page.goto('/#cheat-2.7.2');await expect(page.getByRole('heading',{level:1})).toContainText('CHEAT-2.7.2');
 const first=page.locator('[id="CHEAT-2.7.2-h01"]'),last=page.locator('[id="CHEAT-2.7.2-h25"]');
 await expect(page.locator('details.cloze')).toHaveCount(holes.length);await expect(first.locator('.cloze-answer')).toBeHidden();
 await page.getByRole('button',{name:'全解答を表示'}).click();
 for(const h of holes)await expect(page.locator('[id="'+h.id+'"] .cloze-answer')).toHaveText(h.answer);
 await page.locator('[id="CHEAT-2.7.2-s1"]').getByRole('button',{name:'この節の解答を隠す'}).click();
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
 await expect(page.locator('a[href="#lab-30"]').last()).toBeVisible();
 await page.goto('http://127.0.0.1:4174/html5_lv2/#cheat-2.7.2');await expect(page.locator('details.cloze')).toHaveCount(holes.length);
});



test('CHEAT-2.7.2 actual synthetic sensor events and code-reading answers',async({page})=>{
 const lab=await startDeviceLab({port:0});
 const answer=k=>holes.find(h=>h.id==='CHEAT-2.7.2-'+k).answer;
 try{
  await page.goto(lab.origin);
  expect(await page.evaluate(()=>isSecureContext)).toBe(true);
  const result=await page.evaluate(()=>{
   const received=[];
   const orientation=e=>received.push([e.type,e.constructor.name,e.alpha,e.beta,e.gamma,e.absolute,e.isTrusted]);
   const motion=e=>received.push([e.type,e.constructor.name,e.acceleration.x,e.acceleration.y,e.accelerationIncludingGravity.z,e.rotationRate.alpha,e.interval,e.isTrusted]);
   window.addEventListener('deviceorientation',orientation);
   window.addEventListener('devicemotion',motion);
   try{
    const e=new DeviceOrientationEvent('deviceorientation',{alpha:90,beta:0,gamma:0,absolute:true});
    window.dispatchEvent(e);
    window.dispatchEvent(new DeviceMotionEvent('devicemotion',{acceleration:{x:0},accelerationIncludingGravity:{z:9.8},rotationRate:{alpha:15},interval:20}));
    const absent=new DeviceOrientationEvent('deviceorientation');
    return {received,heading:(360-e.alpha)%360,frequency:1000/20,absent:[absent.alpha,absent.beta,absent.gamma,absent.absolute]};
   }finally{window.removeEventListener('deviceorientation',orientation);window.removeEventListener('devicemotion',motion);}
  });
  expect(result.received).toEqual([[answer('h01'),answer('h02'),90,0,0,true,false],[answer('h11'),answer('h12'),0,null,9.8,15,20,false]]);
  expect(String(result.heading)).toBe(answer('h08'));expect(String(result.frequency)).toBe(answer('h19'));
  expect(result.absent).toEqual([null,null,null,false]);expect(String(result.absent[0])).toBe(answer('h06'));
  expect(String(result.received[1][3])).toBe(answer('h20'));expect(String(result.received[1][7])).toBe(answer('h24'));
 }finally{await page.goto('about:blank');await lab.close();}
});
