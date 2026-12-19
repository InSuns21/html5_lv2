import {test,expect} from '@playwright/test';
import {startDeviceLab} from '../../content/labs/30/server.mjs';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../../content/cheatsheets/2.7.1.json',import.meta.url),'utf8'));
const holes=doc.sections.flatMap(s=>s.blocks).filter(b=>b.type==='cloze');
test('CHEAT-2.7.1 actual sheet controls, weak filter, print, theme and links',async({page})=>{
 await page.goto('/#cheat-2.7.1');await expect(page.getByRole('heading',{level:1})).toContainText('CHEAT-2.7.1');
 const first=page.locator('[id="CHEAT-2.7.1-h01"]'),last=page.locator('[id="CHEAT-2.7.1-h29"]');
 await expect(page.locator('details.cloze')).toHaveCount(holes.length);await expect(first.locator('.cloze-answer')).toBeHidden();
 await page.getByRole('button',{name:'全解答を表示'}).click();
 for(const h of holes)await expect(page.locator('[id="'+h.id+'"] .cloze-answer')).toHaveText(h.answer);
 await page.locator('[id="CHEAT-2.7.1-s1"]').getByRole('button',{name:'この節の解答を隠す'}).click();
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
 await page.goto('http://127.0.0.1:4174/html5_lv2/#cheat-2.7.1');await expect(page.locator('details.cloze')).toHaveCount(holes.length);
});



test('CHEAT-2.7.1 fixed geolocation and error answers',async({page,context})=>{
 const lab=await startDeviceLab({port:0});
 const answer=k=>holes.find(h=>h.id==='CHEAT-2.7.1-'+k).answer;
 try{
 await context.grantPermissions(['geolocation'],{origin:lab.origin});
 await context.setGeolocation({latitude:35.5,longitude:139.5,accuracy:12});
 await page.goto(lab.origin);
 const result=await page.evaluate(async()=>{
  const out={};
  const p=await new Promise((resolve,reject)=>{
   out.returnValue=String(navigator.geolocation.getCurrentPosition(resolve,reject,{maximumAge:0,timeout:5000}));
  });
  out.coordinates={latitude:p.coords.latitude,longitude:p.coords.longitude,accuracy:p.coords.accuracy,altitude:p.coords.altitude,heading:p.coords.heading,speed:p.coords.speed};
  out.timestamp=Number.isFinite(p.timestamp);
  await new Promise((resolve,reject)=>{
   const id=navigator.geolocation.watchPosition(position=>{navigator.geolocation.clearWatch(id);out.watchLatitude=position.coords.latitude;resolve();},reject,{timeout:5000});
   out.idIsInteger=Number.isInteger(id);
  });
  return out;
 });
 expect(result.returnValue).toBe(answer('h03'));expect(result.idIsInteger).toBe(true);
 expect(result.coordinates).toEqual({latitude:35.5,longitude:139.5,accuracy:12,altitude:null,heading:null,speed:null});
 expect(String(result.coordinates.altitude)).toBe(answer('h18'));expect(result.timestamp).toBe(true);expect(result.watchLatitude).toBe(35.5);
 await context.setGeolocation(null);
 const error=await page.evaluate(()=>new Promise((resolve,reject)=>navigator.geolocation.getCurrentPosition(()=>reject(Error('unexpected position')),e=>resolve({code:String(e.code),message:typeof e.message,constants:[e.PERMISSION_DENIED,e.POSITION_UNAVAILABLE,e.TIMEOUT].map(String)}),{maximumAge:0,timeout:5000})));
 expect(error.code).toBe(answer('h27'));expect(error.message).toBe('string');expect(error.constants).toEqual([answer('h26'),answer('h27'),answer('h28')]);
 }finally{await page.goto('about:blank');await lab.close();}
});
