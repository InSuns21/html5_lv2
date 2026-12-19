import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../../content/cheatsheets/2.4.1.json',import.meta.url),'utf8'));
const holes=doc.sections.flatMap(s=>s.blocks).filter(b=>b.type==='cloze');
test('CHEAT-2.4.1 actual sheet controls, weak filter, print, theme and links',async({page})=>{
 await page.goto('/#cheat-2.4.1');await expect(page.getByRole('heading',{level:1})).toContainText('CHEAT-2.4.1');
 const first=page.locator('[id="CHEAT-2.4.1-h01"]'),last=page.locator('[id="CHEAT-2.4.1-h43"]');
 await expect(page.locator('details.cloze')).toHaveCount(holes.length);await expect(first.locator('.cloze-answer')).toBeHidden();
 await page.getByRole('button',{name:'全解答を表示'}).click();
 for(const h of holes)await expect(page.locator('[id="'+h.id+'"] .cloze-answer')).toHaveText(h.answer);
 await page.locator('[id="CHEAT-2.4.1-s1"]').getByRole('button',{name:'この節の解答を隠す'}).click();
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
 await last.locator('summary').click();
 const link=last.locator('a[href="#lab-22"]');await expect(link).toBeVisible();await link.click();await expect(page.getByRole('heading',{level:1})).toContainText('LAB-22');
 await page.goto('http://127.0.0.1:4174/html5_lv2/#cheat-2.4.1');await expect(page.locator('details.cloze')).toHaveCount(holes.length);
});

test('CHEAT-2.4.1 actual media properties, constants and method contracts',async({page})=>{
 await page.goto('about:blank');const actual=await page.evaluate(()=>{
  const a=document.createElement('audio'),v=document.createElement('video');
  const network=['NETWORK_EMPTY','NETWORK_IDLE','NETWORK_LOADING','NETWORK_NO_SOURCE'].map(k=>a[k]);
  const ready=['HAVE_NOTHING','HAVE_METADATA','HAVE_CURRENT_DATA','HAVE_FUTURE_DATA','HAVE_ENOUGH_DATA'].map(k=>a[k]);
  const props=['controls','autoplay','loop','paused','ended','currentTime','played','preload','networkState','readyState','error'];
  const events=['onplay','onplaying','ontimeupdate','onpause','onwaiting','onstalled','onended','onerror','onabort'];
  const initial=[a.paused,a.ended,a.currentTime,a.played.length,a.error];
  const p=a.play();const promise=p instanceof Promise;p.catch(()=>{});const pause=a.pause();const load=a.load();
  return {shared:a instanceof HTMLMediaElement&&v instanceof HTMLMediaElement,network,ready,initial,props:props.filter(k=>k in a),events:events.filter(k=>k in a),promise,pause:typeof pause,load:typeof load,stop:typeof a.stop,draw:typeof document.createElement('canvas').getContext('2d').drawImage};
 });
 const answer=k=>holes.find(h=>h.id==='CHEAT-2.4.1-'+k).answer;
 expect(actual.shared).toBe(true);expect(actual.initial).toEqual([answer('h13')==='true',answer('h14')==='true',0,0,null]);
 expect(actual.network.join(', ')).toBe(answer('h18'));expect(actual.ready.join(', ')).toBe(answer('h20'));
 expect(actual.props).toEqual(['controls','autoplay','loop','paused','ended','currentTime','played','preload','networkState','readyState','error']);
 expect(actual.events).toEqual(holes.slice(26,35).map(h=>h.answer));
 expect(actual.promise).toBe(answer('h11')==='Promise');expect(actual.pause).toBe('undefined');expect(actual.load).toBe('undefined');expect(actual.stop).toBe('undefined');expect(actual.draw).toBe('function');
});
