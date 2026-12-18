import {test,expect} from '@playwright/test';
const root='http://127.0.0.1:4175/html5_lv2/',normal='http://127.0.0.1:4174/html5_lv2/';
test('native highlighted editor preserves exact source, scrolling, selection, copy, run and reset',async({page,context},testInfo)=>{
 await page.goto(root+'#lab-02');
 const s=page.locator('#LAB-02-types'),area=s.getByRole('textbox'),box=s.locator('.lab-editor-box'),mirror=s.locator('.lab-editor-mirror'),code=mirror.locator('code');
 await expect(area).toBeEditable();await expect(mirror).toHaveAttribute('aria-hidden','true');await expect(box).toHaveClass(/lab-color-active/);
 const original=await area.inputValue();await expect(code).toHaveText(original,{useInnerText:false});
 const edited='const value = 42;\nconsole.log("edited", value);\n'+Array.from({length:28},(_,i)=>'// '+i+' '+ '長い行'.repeat(40)).join('\n')+'\n';
 await area.fill(edited);expect(await code.textContent()).toBe(edited);await expect(code.locator('.tok-keyword').first()).toBeVisible();
 for(const theme of ['light','dark']){
  await page.evaluate(t=>document.documentElement.dataset.theme=t,theme);
  for(const width of [360,1280]){
   await page.setViewportSize({width,height:900});
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
   await expect.poll(()=>area.evaluate(a=>{const m=a.previousElementSibling;return [m.clientWidth,m.clientHeight,a.clientWidth,a.clientHeight];})).toEqual(await area.evaluate(a=>[a.clientWidth,a.clientHeight,a.clientWidth,a.clientHeight]));
   await area.evaluate(a=>{a.scrollTop=100;a.scrollLeft=100;a.dispatchEvent(new Event('scroll'));});
   await expect.poll(()=>area.evaluate(a=>{const m=a.previousElementSibling;return Math.abs(a.scrollTop-m.scrollTop)+Math.abs(a.scrollLeft-m.scrollLeft);})).toBeLessThanOrEqual(2);
   await s.scrollIntoViewIfNeeded();
   await s.screenshot({path:testInfo.outputPath('editor-'+theme+'-'+width+'.png')});
  }
 }
 await area.focus();await area.selectText();expect(await area.evaluate(a=>a.selectionEnd-a.selectionStart)).toBe(edited.length);
 await area.dispatchEvent('compositionstart',{data:'日'});await expect(box).not.toHaveClass(/lab-color-active/);
 await area.dispatchEvent('compositionend',{data:'日'});await expect(box).toHaveClass(/lab-color-active/);expect(await area.inputValue()).toBe(edited);
 await s.getByRole('button',{name:'構文色分け'}).click();await expect(box).not.toHaveClass(/lab-color-active/);
 await s.getByRole('button',{name:'構文色分け'}).click();await expect(box).toHaveClass(/lab-color-active/);
 await context.grantPermissions(['clipboard-read','clipboard-write'],{origin:new URL(root).origin});
 await s.getByRole('button',{name:'コピー'}).click();await expect(s.getByRole('status')).toHaveText('コピーしました');
 expect(await page.evaluate(()=>navigator.clipboard.readText())).toBe(edited);
 await area.focus();await page.keyboard.press('Tab');await expect(s.getByRole('button',{name:'実行',exact:true})).toBeFocused();
 await s.getByRole('button',{name:'実行',exact:true}).click();await expect(s.getByRole('log')).toContainText('"edited" 42');
 await s.getByRole('button',{name:'初期化'}).click();await expect(area).toHaveValue(original);expect(await code.textContent()).toBe(original);
 await expect(s.locator('iframe')).toHaveCount(0);
});
test('fixed source is labeled read-only, HTML remains inert and normal build is unchanged',async({page})=>{
 await page.goto(root+'#lab-11');
 const s=page.locator('#LAB-11-tree'),area=s.getByRole('textbox'),code=s.locator('.lab-editor-mirror code');
 await expect(area).not.toBeEditable();await expect(area).toHaveAccessibleName('HTML ソース（読み取り専用）');
 expect(await code.textContent()).toBe(await area.inputValue());await expect(code.locator('.tok-tag').first()).toBeVisible();
 await s.getByRole('button',{name:'JavaScript',exact:true}).click();expect(await code.textContent()).toBe(await area.inputValue());
 await expect(area).toHaveAccessibleName('JavaScript ソース（読み取り専用）');
 await page.goto(normal+'#lab-11');await expect(page.locator('main textarea, main iframe')).toHaveCount(0);
});
