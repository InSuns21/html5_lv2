import {test,expect} from '@playwright/test';
const source={id:'ecma',title:'仕様',url:'https://tc39.es/ecma262/',checked:'2026-12-16'};
function questions(id){return [
 {id:id+'-q1',kind:'multiple',stem:'正しい選択肢',scope:['2.1.1'],sourceIds:['ecma'],options:[{id:'a',text:'A'},{id:'b',text:'B'},{id:'c',text:'C'}],correct:['a','c'],rationales:{a:'Aの理由',b:'Bの理由',c:'Cの理由'}},
 {id:id+'-q2',kind:'short',stem:'型名',scope:['2.1.2'],sourceIds:['ecma'],acceptedAnswers:['number'],normalization:'trim',explanation:'数値型'},
 ];}
async function fixture(page,doc){
 const entry={id:doc.id,kind:doc.kind,title:doc.title,scope:doc.scope,ready:true,terms:[]};
 await page.route('**/data/catalog.json',r=>r.fulfill({json:{version:1,entries:[entry],scopes:[]}}));
 await page.route('**/data/content/'+doc.id+'.json',r=>r.fulfill({json:doc}));
 await page.goto('/#'+doc.id.toLowerCase());
 await expect(page.getByRole('heading',{level:1})).toContainText(doc.id);
}
const docFor=(id,kind)=>({id,kind,title:'テスト教材',scope:['2.1.1','2.1.2'],status:'verified',prerequisites:[],sources:[source],questions:questions(id),minutes:80});
test('quiz explanation before answering, exact set, short answer and saved score',async({page})=>{
 await fixture(page,docFor('QUIZ-03','quiz'));
 const q1=page.locator('#QUIZ-03-q1'),q2=page.locator('#QUIZ-03-q2');
 await q1.getByText('正答・解説',{exact:true}).click();await expect(q1.getByText('Aの理由')).toBeVisible();
 await q1.getByLabel('A',{exact:true}).check();await q1.getByRole('button',{name:'採点する'}).click();await expect(q1.getByText('不正解',{exact:true})).toBeVisible();
 await q1.getByLabel('C',{exact:true}).check();await q1.getByRole('button',{name:'採点する'}).click();await expect(q1.getByText('正解',{exact:true})).toBeVisible();
 await q2.getByLabel('解答',{exact:true}).fill(' number ');await q2.getByRole('button',{name:'採点する'}).click();
 await page.getByRole('button',{name:'今回の演習結果を保存'}).click();
 await expect(page.getByText('採点済 2 / 2 問 — 2 / 2 問正解（100%）')).toBeVisible();
 const data=await page.evaluate(()=>JSON.parse(localStorage.getItem('html5lv2.progress.v1')));expect(data.records.find(r=>r.kind==='quiz').history.at(-1).value).toEqual({correct:2,total:2});
});
test('mock hides explanations, keeps answers and flags, submits once',async({page})=>{
 await fixture(page,docFor('MOCK-A','mock'));await page.getByRole('button',{name:'模試を開始'}).click();
 await expect(page.getByRole('timer')).toContainText('80:00');await expect(page.getByText('正答・解説',{exact:true})).toHaveCount(0);
 await page.getByLabel('A',{exact:true}).check();await page.getByLabel('C',{exact:true}).check();await page.getByRole('button',{name:'保留にする'}).click();
 await page.getByRole('button',{name:'次の問題'}).click();await page.getByLabel('解答',{exact:true}).fill('number');await page.getByRole('button',{name:'前の問題'}).click();
 await expect(page.getByLabel('A',{exact:true})).toBeChecked();await expect(page.getByRole('button',{name:'保留を解除'})).toBeVisible();await expect(page.getByText('正答・解説',{exact:true})).toHaveCount(0);
 page.once('dialog',d=>d.accept());await page.getByRole('button',{name:'模試を提出'}).click();
 await expect(page.getByText('提出しました。 2 / 2 問正解（100%）')).toBeVisible();await expect(page.getByText('正答・解説',{exact:true})).toHaveCount(2);
 await expect(page.getByRole('heading',{name:'分類別の弱点'})).toBeVisible();
 const data=await page.evaluate(()=>JSON.parse(localStorage.getItem('html5lv2.progress.v1')));expect(data.records.find(r=>r.kind==='mock').count).toBe(1);
});
test('mock deadline automatically submits unanswered questions',async({page})=>{
 await page.clock.install();await fixture(page,docFor('MOCK-A','mock'));await page.getByRole('button',{name:'模試を開始'}).click();await page.clock.fastForward(80*60*1000+1000);
 await expect(page.getByText('制限時間になりました。 0 / 2 問正解（0%）')).toBeVisible();
});
test('cheat section controls, weak filter, print and responsive keyboard',async({page})=>{
 const id='CHEAT-2.1.1',block=(n)=>({type:'cloze',id:id+'-h'+n,prompt:'穴'+n,answer:'答'+n,reason:'根拠',relatedIds:[]});
 await fixture(page,{id,kind:'cheatsheet',title:'穴埋め',scope:['2.1.1'],status:'verified',prerequisites:[],sources:[source],sections:[{id:id+'-s1',title:'節1',blocks:[block(1)]},{id:id+'-s2',title:'節2',blocks:[block(2)]}]});
 await page.getByRole('button',{name:'全解答を表示'}).click();await expect(page.getByText('答2',{exact:true})).toBeVisible();
 await page.locator('#CHEAT-2\\.1\\.1-s1').getByRole('button',{name:'この節の解答を隠す'}).click();await expect(page.getByText('答1',{exact:true})).toBeHidden();
 await page.getByText('穴1',{exact:true}).focus();await page.keyboard.press('Enter');await expect(page.getByText('答1',{exact:true})).toBeVisible();
 await page.locator('[id="CHEAT-2.1.1-h1"]').getByRole('button',{name:'要復習',exact:true}).click();await page.getByLabel('要復習のみ').check();await expect(page.getByText('穴2',{exact:true})).toBeHidden();
 await page.getByLabel('印刷形式').selectOption('show');await page.evaluate(()=>window.dispatchEvent(new Event('beforeprint')));await expect(page.getByText('答2',{exact:true})).toBeVisible();
 await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')));await expect(page.getByText('穴2',{exact:true})).toBeHidden();
 await page.getByLabel('印刷形式').selectOption('hide');await page.evaluate(()=>window.dispatchEvent(new Event('beforeprint')));await expect(page.getByText('答1',{exact:true})).toBeHidden();await expect(page.getByText('穴2',{exact:true})).toBeVisible();await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')));
 for(const width of [360,1280]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}
});
