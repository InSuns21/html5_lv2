import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../../content/cheatsheets/2.5.4.json',import.meta.url),'utf8'));
const holes=doc.sections.flatMap(s=>s.blocks).filter(b=>b.type==='cloze');
test('CHEAT-2.5.4 actual sheet controls, weak filter, print, theme and links',async({page})=>{
 await page.goto('/#cheat-2.5.4');await expect(page.getByRole('heading',{level:1})).toContainText('CHEAT-2.5.4');
 const first=page.locator('[id="CHEAT-2.5.4-h01"]'),last=page.locator('[id="CHEAT-2.5.4-h33"]');
 await expect(page.locator('details.cloze')).toHaveCount(holes.length);await expect(first.locator('.cloze-answer')).toBeHidden();
 await page.getByRole('button',{name:'全解答を表示'}).click();
 for(const h of holes)await expect(page.locator('[id="'+h.id+'"] .cloze-answer')).toHaveText(h.answer);
 await page.locator('[id="CHEAT-2.5.4-s1"]').getByRole('button',{name:'この節の解答を隠す'}).click();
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
 await expect(page.locator('a[href="#lab-26"]').last()).toBeVisible();
 await page.goto('http://127.0.0.1:4174/html5_lv2/#cheat-2.5.4');await expect(page.locator('details.cloze')).toHaveCount(holes.length);
});


function verifyValues(){
 const b=new ArrayBuffer(8),w=new Uint16Array(b,2,2),d=new DataView(b,1,4);
 const a=new Uint8Array([10,20,30,40]),s=a.subarray(1,3),c=a.slice(1,3);s[0]=99;c[1]=77;
 const bytes=new Uint8Array([0x12,0x34,0,0]),dv=new DataView(bytes.buffer);
 const big=String(dv.getUint16(0)),little=String(dv.getUint16(0,true));
 dv.setUint16(1,0xABCD,true);const le=bytes.join(',');dv.setUint16(1,0xABCD);const be=bytes.join(',');
 let range,alignment;try{dv.getUint16(3);}catch(e){range=e.name;}try{new Uint16Array(bytes.buffer,1,1);}catch(e){alignment=e.name;}
 return {h04:String(b.byteLength),h05:String(w.length),h06:String(w.byteLength),h07:String(w.byteOffset),h08:String(d.byteLength),h09:String(d.byteOffset),h10:String(w.buffer===b),h13:a.join(','),h14:c.join(','),h16:new Uint8Array([-1,256,2.5,3.5]).join(','),h17:new Uint8ClampedArray([-1,256,2.5,3.5]).join(','),h18:new Int8Array([127,128,255]).join(','),h21:big,h22:little,h23:le,h24:be,h25:range,h26:alignment};
}
async function verifyBlob(){
 const a=new Uint8Array([65,66,67]),blob=new Blob([a.subarray(1)],{type:'text/plain'});a[1]=90;
 const url=URL.createObjectURL(blob);let fetched;try{fetched=await(await fetch(url)).text();}finally{URL.revokeObjectURL(url);}
 let revoked=false;try{await fetch(url);}catch{revoked=true;}
 return {h28:String(blob.size),h29:await blob.text(),fetched,revoked,prefix:url.startsWith('blob:'),array:[...new Uint8Array(await blob.arrayBuffer())]};
}

test('CHEAT-2.5.4 actual browser binary values and Blob URL',async({page})=>{
 await page.goto('about:blank');
 const answer=k=>holes.find(h=>h.id==='CHEAT-2.5.4-'+k).answer;
 for(const [k,v] of Object.entries(await page.evaluate(verifyValues)))expect(v,k).toEqual(answer(k));
 const blob=await page.evaluate(verifyBlob);
 expect(blob).toEqual({h28:answer('h28'),h29:answer('h29'),fetched:'BC',revoked:true,prefix:true,array:[66,67]});
});
