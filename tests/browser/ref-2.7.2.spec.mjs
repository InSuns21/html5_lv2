import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {startDeviceLab} from '../../content/labs/30/server.mjs';
const doc=JSON.parse(readFileSync(new URL('../../content/reference/2.7.2.json',import.meta.url),'utf8'));
const items=doc.sections.flatMap(s=>s.items);
const byId=id=>items.find(i=>i.id==='REF-2.7.2-'+id);
const run=(page,code)=>page.evaluate(code=>{const rows=[];new Function('console',code)({log:(...args)=>rows.push(args)});return rows;},code);
test('REF-2.7.2 dictionary, links, responsive layout and public path',async({page})=>{
 await page.goto('/#ref-2.7.2/REF-2.7.2-alpha');
 const anchor=page.locator('[id="REF-2.7.2-alpha"]');
 await expect(anchor.getByRole('heading',{level:3})).toBeFocused();
 await expect(anchor.locator('pre code').last()).toHaveText(byId('alpha').example.code);
 await page.getByRole('navigation',{name:'関連講義'}).getByRole('link',{name:/DAY-30/}).click();
 await page.getByRole('navigation',{name:'関連API・用語'}).getByRole('link',{name:/REF-2.7.2/}).click();
 await expect(page.locator('a[href="#lab-30"]').first()).toBeVisible();
 for(const colorScheme of ['light','dark']){await page.emulateMedia({colorScheme});for(const width of [360,1280]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}}
 await page.goto('/#ref-2.7.2/REF-2.7.2-s2');await expect(page.locator('[id="REF-2.7.2-s2"]').getByRole('heading',{level:2})).toBeFocused();
 await page.goto('http://127.0.0.1:4174/html5_lv2/#ref-2.7.2/REF-2.7.2-rotation-rate');await expect(page.locator('[id="REF-2.7.2-rotation-rate"]').getByRole('heading',{level:3})).toBeFocused();
});
test('REF-2.7.2 real constructors and synthetic events, not physical sensors',async({page})=>{
 const lab=await startDeviceLab({port:0});
 try{
  await page.goto(lab.origin);expect(await page.evaluate(()=>isSecureContext)).toBeTruthy();
  for(const [id,expected] of [['heading',[[270],[0],[null],[null],[null]]],['synthetic-orientation',[[90,0,0,true,false],[null,null,null,false,false]]],['synthetic-motion',[[0,null,9.8],[15,20,false]]],['alpha',[[90]]],['beta',[[20]]],['gamma',[[-10]]],['absolute',[[true]]],['acceleration',[[2]]],['gravity',[[9.8]]],['rotation-rate',[[15]]],['interval',[[20]]],['orientation-constructor',[[false]]],['motion-constructor',[[false]]],['orientation-event',[[false]]],['motion-event',[[false]]]]){
   expect(await run(page,byId(id).example.code),id).toEqual(expected);
  }
 }finally{await page.goto('about:blank');await lab.close();}
});
